from datetime import datetime, timezone
import logging
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy import inspect, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
from .core import settings
from .db import get_db
from . import models, schemas
from .rate_limit import rate_limit
from .moderation import moderate_message, moderation_unavailable

logger = logging.getLogger(__name__)

app = FastAPI(title="LV Portfolio Public API", version="1.0.0", description="API pública da vitrine do portfólio.")
origins = [x.strip() for x in settings.cors_origins.split(",") if x.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/ready")
def readiness(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
        inspector = inspect(db.connection())
        required_models = (
            models.Project,
            models.ModelAsset,
            models.ContactMessage,
            models.RateLimitBucket,
        )
        for model in required_models:
            table = model.__table__
            if not inspector.has_table(table.name):
                raise HTTPException(status_code=503, detail="Database schema is not ready")
            available_columns = {
                column["name"] for column in inspector.get_columns(table.name)
            }
            required_columns = {column.name for column in table.columns}
            if not required_columns.issubset(available_columns):
                raise HTTPException(status_code=503, detail="Database schema is not ready")
    except HTTPException:
        raise
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Database unavailable")
    return {"status": "ready"}


@app.get("/api/v1/projects", response_model=list[schemas.ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    return (
        db.query(models.Project)
        .filter(models.Project.published.is_(True))
        .order_by(models.Project.id.desc())
        .all()
    )


@app.get("/api/v1/projects/{slug}", response_model=schemas.ProjectOut)
def get_project(slug: str, db: Session = Depends(get_db)):
    project = db.query(models.Project).filter_by(slug=slug, published=True).first()
    if not project:
        raise HTTPException(404, "Projeto não encontrado")
    return project


@app.get("/api/v1/models", response_model=list[schemas.ModelAssetOut])
def list_models(db: Session = Depends(get_db)):
    return (
        db.query(models.ModelAsset)
        .filter(
            models.ModelAsset.published.is_(True),
            models.ModelAsset.processing_status == "ready",
        )
        .order_by(models.ModelAsset.id.desc())
        .all()
    )


@app.get("/api/v1/models/slug/{slug}", response_model=schemas.ModelAssetOut)
def get_model_by_slug(slug: str, db: Session = Depends(get_db)):
    item = db.query(models.ModelAsset).filter_by(
        slug=slug, published=True, processing_status="ready"
    ).first()
    if not item:
        raise HTTPException(404, "Modelo não encontrado")
    return item


@app.get("/api/v1/models/{asset_id}", response_model=schemas.ModelAssetOut)
def get_model(asset_id: int, db: Session = Depends(get_db)):
    item = db.query(models.ModelAsset).filter_by(
        id=asset_id, published=True, processing_status="ready"
    ).first()
    if not item:
        raise HTTPException(404, "Modelo não encontrado")
    return item


@app.post("/api/v1/contact")
def submit_contact(
    payload: schemas.ContactIn,
    db: Session = Depends(get_db),
    _rate_limit: None = Depends(rate_limit("public-contact", 3, 3600)),
):
    if payload.honeypot:
        return {"status": "received"}
    try:
        moderation = moderate_message(payload.message)
    except Exception:
        # Keep contact submission available; the private inbox shows not_analyzed.
        logger.exception("Contact moderation analysis unavailable")
        moderation = moderation_unavailable()
    message = models.ContactMessage(
        name=payload.name,
        email=payload.email,
        subject=payload.subject,
        message=payload.message,
        privacy_consent_at=datetime.now(timezone.utc),
        privacy_notice_version=payload.privacy_notice_version,
        moderation_status=moderation["status"],
        moderation_scores=moderation["scores"],
        moderation_categories=moderation["categories"],
        moderation_reasons=moderation["reasons"],
        moderation_decision="pending",
    )
    db.add(message)
    db.commit()

    if moderation["status"] == "blocked":
        # Preserve the complete report in the restricted administrative quarantine.
        # It is excluded from the ordinary inbox by the admin API default filter.
        raise HTTPException(
            status_code=422,
            detail={
                "code": "message_blocked",
                "message": "Sua mensagem contém linguagem ofensiva ou ameaçadora e não foi enviada à caixa de entrada. O registro foi preservado em uma área restrita para análise de segurança e eventual apuração de incidente; ele não será publicado como menção. Reformule o texto com respeito se deseja entrar em contato.",
            },
        )
    return {"status": "received"}
