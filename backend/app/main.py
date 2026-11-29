from fastapi import FastAPI, Depends, HTTPException, Request, Response
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from .core import settings
from .db import get_db
from . import models, schemas
from .auth import current_admin, create_token, verify_admin
from .rate_limit import limiter

app = FastAPI(title="LV Portfolio API", version="1.0.0", description="API do portfólio pessoal.")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
origins = [x.strip() for x in settings.cors_origins.split(",") if x.strip()]
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_credentials=True, allow_methods=["GET","POST","PUT","PATCH","DELETE"], allow_headers=["Authorization","Content-Type"])

@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/ready")
def readiness(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Database unavailable")
    return {"status": "ready"}

@app.get("/api/v1/projects", response_model=list[schemas.ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    return db.query(models.Project).filter(models.Project.published.is_(True)).order_by(models.Project.id.desc()).all()

@app.get("/api/v1/projects/{slug}", response_model=schemas.ProjectOut)
def get_project(slug: str, db: Session = Depends(get_db)):
    project = db.query(models.Project).filter_by(slug=slug, published=True).first()
    if not project: raise HTTPException(404, "Projeto não encontrado")
    return project

@app.get("/api/v1/models", response_model=list[schemas.ModelAssetOut])
def list_models(db: Session = Depends(get_db)):
    return db.query(models.ModelAsset).filter(models.ModelAsset.published.is_(True)).all()

@app.get("/api/v1/models/{asset_id}", response_model=schemas.ModelAssetOut)
def get_model(asset_id: int, db: Session = Depends(get_db)):
    item = db.query(models.ModelAsset).filter_by(id=asset_id, published=True).first()
    if not item: raise HTTPException(404, "Modelo não encontrado")
    return item

@app.post("/api/v1/contact")
@limiter.limit("3/hour")
def submit_contact(request: Request, response: Response, payload: schemas.ContactIn, db: Session = Depends(get_db)):
    if payload.honeypot: return {"status": "received"}
    message = models.ContactMessage(name=payload.name, email=payload.email, subject=payload.subject, message=payload.message)
    db.add(message); db.commit()
    return {"status": "received"}

@app.post("/api/v1/admin/token")
@limiter.limit("5/minute")
def login(request: Request, response: Response, form: OAuth2PasswordRequestForm = Depends()):
    if not verify_admin(form.username, form.password):
        raise HTTPException(401, "Credenciais inválidas", headers={"WWW-Authenticate": "Bearer"})
    return {"access_token": create_token(form.username), "token_type": "bearer"}

@app.get("/api/v1/admin/projects", response_model=list[schemas.ProjectOut], dependencies=[Depends(current_admin)])
def admin_projects(db: Session = Depends(get_db)):
    return db.query(models.Project).order_by(models.Project.id.desc()).all()

@app.post("/api/v1/admin/projects", response_model=schemas.ProjectOut, dependencies=[Depends(current_admin)])
def create_project(payload: schemas.ProjectIn, db: Session = Depends(get_db)):
    if db.query(models.Project).filter_by(slug=payload.slug).first(): raise HTTPException(409, "Slug já existe")
    item=models.Project(**payload.model_dump()); db.add(item); db.commit(); db.refresh(item); return item

@app.put("/api/v1/admin/projects/{project_id}", response_model=schemas.ProjectOut, dependencies=[Depends(current_admin)])
def update_project(project_id: int, payload: schemas.ProjectIn, db: Session = Depends(get_db)):
    item=db.query(models.Project).filter_by(id=project_id).first()
    if not item: raise HTTPException(404, "Projeto não encontrado")
    for k,v in payload.model_dump().items(): setattr(item,k,v)
    db.commit(); db.refresh(item); return item

@app.delete("/api/v1/admin/projects/{project_id}", dependencies=[Depends(current_admin)])
def delete_project(project_id: int, db: Session = Depends(get_db)):
    item=db.query(models.Project).filter_by(id=project_id).first()
    if not item: raise HTTPException(404, "Projeto não encontrado")
    db.delete(item); db.commit(); return {"status":"deleted"}

@app.get("/api/v1/admin/models", response_model=list[schemas.ModelAssetOut], dependencies=[Depends(current_admin)])
def admin_models(db: Session = Depends(get_db)):
    return db.query(models.ModelAsset).order_by(models.ModelAsset.id.desc()).all()

@app.post("/api/v1/admin/models", response_model=schemas.ModelAssetOut, dependencies=[Depends(current_admin)])
def create_model(payload: schemas.ModelAssetIn, db: Session = Depends(get_db)):
    item=models.ModelAsset(**payload.model_dump()); db.add(item); db.commit(); db.refresh(item); return item

@app.put("/api/v1/admin/models/{asset_id}", response_model=schemas.ModelAssetOut, dependencies=[Depends(current_admin)])
def update_model(asset_id: int, payload: schemas.ModelAssetIn, db: Session = Depends(get_db)):
    item=db.query(models.ModelAsset).filter_by(id=asset_id).first()
    if not item: raise HTTPException(404, "Modelo não encontrado")
    for k,v in payload.model_dump().items(): setattr(item,k,v)
    db.commit(); db.refresh(item); return item

@app.delete("/api/v1/admin/models/{asset_id}", dependencies=[Depends(current_admin)])
def delete_model(asset_id: int, db: Session = Depends(get_db)):
    item=db.query(models.ModelAsset).filter_by(id=asset_id).first()
    if not item: raise HTTPException(404, "Modelo não encontrado")
    db.delete(item); db.commit(); return {"status":"deleted"}

@app.get("/api/v1/admin/messages", response_model=list[schemas.ContactOut], dependencies=[Depends(current_admin)])
def admin_messages(
    status: str | None = None,
    search: str | None = None,
    limit: int = 25,
    offset: int = 0,
    db: Session = Depends(get_db),
):
    # Bounded pagination and allow-listed status filter.
    limit = min(max(limit, 1), 100)
    offset = max(offset, 0)
    query = db.query(models.ContactMessage)
    if status:
        if status not in {"new", "read", "replied", "archived"}:
            raise HTTPException(422, "Status inválido")
        query = query.filter(models.ContactMessage.status == status)
    if search:
        term = search.strip()[:120]
        if term:
            query = query.filter(
                models.ContactMessage.name.ilike(f"%{term}%")
                | models.ContactMessage.email.ilike(f"%{term}%")
                | models.ContactMessage.subject.ilike(f"%{term}%")
            )
    return query.order_by(models.ContactMessage.created_at.desc(), models.ContactMessage.id.desc()).offset(offset).limit(limit).all()

@app.patch("/api/v1/admin/messages/{message_id}/status", dependencies=[Depends(current_admin)])
def set_message_status(message_id: int, status: str, db: Session = Depends(get_db)):
    if status not in {"new","read","replied","archived"}: raise HTTPException(422, "Status inválido")
    item=db.query(models.ContactMessage).filter_by(id=message_id).first()
    if not item: raise HTTPException(404, "Mensagem não encontrada")
    item.status=status; db.commit(); return {"status":status}


@app.get("/api/v1/admin/messages/summary", dependencies=[Depends(current_admin)])
def admin_message_summary(db: Session = Depends(get_db)):
    from sqlalchemy import func
    counts = db.query(models.ContactMessage.status, func.count(models.ContactMessage.id)).group_by(models.ContactMessage.status).all()
    summary = {status: count for status, count in counts}
    for status in {"new", "read", "replied", "archived"}:
        summary.setdefault(status, 0)
    summary["total"] = db.query(models.ContactMessage).count()
    return summary
