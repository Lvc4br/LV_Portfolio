from datetime import datetime, timezone
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy import inspect, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session
from urllib.parse import quote, unquote, urlparse
from fastapi.middleware.cors import CORSMiddleware
from .core import settings
from .db import get_db
from . import models, schemas
from .rate_limit import rate_limit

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


PUBLIC_BLOB_HOST = "ppwhks2jzvu5aiuf.public.blob.vercel-storage.com"


def _public_media_delivery_url(value: str | None) -> str | None:
    if not value:
        return value
    try:
        parsed = urlparse(value)
        if parsed.scheme != "https" or (parsed.hostname or "").lower() != PUBLIC_BLOB_HOST:
            return value
        pathname = unquote(parsed.path).lstrip("/")
        if not pathname or ".." in pathname.split("/"):
            return value
        return f"/media/{quote(pathname, safe='/')}"
    except (TypeError, ValueError):
        return value


def _public_project_response(project) -> schemas.ProjectOut:
    result = schemas.ProjectOut.model_validate(project)
    gallery = [
        item.model_copy(update={"src": _public_media_delivery_url(item.src)})
        for item in (result.gallery or [])
    ]
    video = result.video
    if video:
        video = video.model_copy(update={
            "src": _public_media_delivery_url(video.src),
            "poster": _public_media_delivery_url(video.poster) or "",
        })
    return result.model_copy(update={
        "image_url": _public_media_delivery_url(result.image_url) or "",
        "gallery": gallery,
        "video": video,
        "model_url": _public_media_delivery_url(result.model_url) or "",
    })


@app.get("/api/v1/projects", response_model=list[schemas.ProjectOut])
def list_projects(db: Session = Depends(get_db)):
    projects = (
        db.query(models.Project)
        .filter(models.Project.published.is_(True))
        .order_by(models.Project.created_at.desc())
        .all()
    )
    return [_public_project_response(project) for project in projects]


@app.get("/api/v1/projects/catalog-visibility")
def get_project_catalog_visibility(db: Session = Depends(get_db)):
    """Expose only slug visibility so the static fallback cannot resurrect unpublished managed projects."""
    rows = db.query(models.Project.slug, models.Project.published).order_by(models.Project.slug.asc()).all()
    return {"managed_slugs": [slug for slug, _published in rows], "published_slugs": [slug for slug, published in rows if published]}


@app.get("/api/v1/projects/{slug}", response_model=schemas.ProjectOut)
def get_project(slug: str, db: Session = Depends(get_db)):
    project = db.query(models.Project).filter_by(slug=slug, published=True).first()
    if not project:
        raise HTTPException(404, "Projeto não encontrado")
    return _public_project_response(project)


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
    message = models.ContactMessage(
        name=payload.name,
        email=payload.email,
        subject=payload.subject,
        message=payload.message,
        privacy_consent_at=datetime.now(timezone.utc),
        privacy_notice_version=payload.privacy_notice_version,
    )
    db.add(message)
    db.commit()
    return {"status": "received"}


@app.get("/api/v1/projects/{slug}/media", response_model=list[schemas.ProjectMediaPublicOut])
def get_project_media(slug: str, db: Session = Depends(get_db)):
    project = db.query(models.Project.id).filter_by(slug=slug, published=True).first()
    if not project:
        raise HTTPException(404, "Projeto não encontrado")
    try:
        rows = db.execute(
            text("SELECT id, media_type, role, title, alt, description, public_url, thumbnail_url, content_type, size_bytes, checksum_sha256, created_at FROM public_project_media WHERE project_slug = :slug ORDER BY created_at ASC, id ASC"),
            {"slug": slug},
        ).mappings().all()
    except SQLAlchemyError as exc:
        db.rollback()
        original = getattr(exc, "orig", None)
        sqlstate = getattr(original, "sqlstate", None) or getattr(original, "pgcode", None)
        if sqlstate == "42P01" or "no such table" in str(exc).lower():
            return []
        raise HTTPException(503, "Não foi possível consultar a biblioteca de mídia.") from exc
    return [
        {
            **dict(row),
            "public_url": _public_media_delivery_url(row["public_url"]),
            "thumbnail_url": _public_media_delivery_url(row["thumbnail_url"]),
        }
        for row in rows
    ]
