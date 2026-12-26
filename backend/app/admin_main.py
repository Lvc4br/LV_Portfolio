import hashlib
import hmac
import json
import logging
import os
import re
import tempfile
import unicodedata
import uuid
from typing import Any
from urllib.parse import quote, unquote
from fastapi import FastAPI, Depends, HTTPException, Request, Response, UploadFile, File, Form
from fastapi.responses import RedirectResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from fastapi.middleware.cors import CORSMiddleware
from starlette.concurrency import run_in_threadpool
from sqlalchemy import func, text, update
from sqlalchemy.exc import SQLAlchemyError, IntegrityError
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from .db import get_db
from . import models, schemas
from .auth import current_admin, create_token, verify_admin, token_payload, oauth2
from .rate_limit import rate_limit
from .admin_core import admin_settings
from .mfa import (decrypt_totp_secret, verify_totp, recovery_code_digest, encrypt_totp_secret, generate_totp_secret, generate_recovery_codes, provisioning_uri)
from .passkeys import router as passkeys_router


def make_slug(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii").lower()
    slug = re.sub(r"[^a-z0-9]+", "-", normalized).strip("-")
    return (slug[:170].rstrip("-") or "modelo")


logger = logging.getLogger(__name__)


def _audit_mutation(db: Session, request: Request, event_type: str, entity_type: str, entity_id: int) -> None:
    """Add a minimal audit record to the caller's transaction; never store user payloads."""
    subject = getattr(request.state, "admin_subject", None)
    session_id = getattr(request.state, "admin_session_id", None)
    if not subject or not session_id:
        raise HTTPException(401, "Sessão administrativa não identificada")
    db.add(models.AdminAuditEvent(
        event_type=event_type,
        entity_type=entity_type,
        entity_id=entity_id,
        admin_subject=subject,
        session_id=session_id,
        outcome="success",
        created_at=__import__("datetime").datetime.now(__import__("datetime").timezone.utc),
    ))


app = FastAPI(
    title="LV Portfolio Private Admin API",
    version="1.0.0",
    description="API administrativa isolada, protegida por senha, MFA e sessões revogáveis.",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)
app.include_router(passkeys_router)

@app.middleware("http")
async def add_admin_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Robots-Tag", "noindex, nofollow, noarchive")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "no-referrer")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    response.headers.setdefault("Cross-Origin-Resource-Policy", "same-origin")
    response.headers.setdefault(
        "Content-Security-Policy",
        "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; "
        "form-action 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https:; "
        "connect-src 'self'; font-src 'self'",
    )
    if admin_settings.app_env.lower() in {"production", "prod"}:
        response.headers.setdefault("Strict-Transport-Security", "max-age=31536000")
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in admin_settings.cors_origins.split(",") if origin.strip()],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
    max_age=600,
)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/ready")
def readiness(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError:
        raise HTTPException(status_code=503, detail="Database schema is not ready")
    return {"status": "ready"}


@app.post("/api/v1/admin/mfa/enroll")
def enroll_admin_mfa(
    username: str = Form(...),
    password: str = Form(...),
    db: Session = Depends(get_db),
    _rate_limit: None = Depends(rate_limit("admin-mfa-enroll", 3, 3600)),
):
    """Create one pending TOTP enrollment, only after password proof and only once."""
    if not verify_admin(username, password):
        raise HTTPException(401, "Credenciais inválidas")
    if username != admin_settings.admin_username:
        raise HTTPException(403, "Administrador não autorizado")
    existing = db.query(models.AdminMfaCredential).filter_by(admin_subject=username).first()
    if existing:
        raise HTTPException(409, "Já existe um cadastro MFA. Use o procedimento de recuperação.")
    now = __import__("datetime").datetime.now(__import__("datetime").timezone.utc)
    secret = generate_totp_secret()
    recovery_codes = generate_recovery_codes()
    credential = models.AdminMfaCredential(
        admin_subject=username,
        encrypted_secret=encrypt_totp_secret(secret, admin_settings.admin_mfa_encryption_key),
        enabled=False,
        last_totp_step=None,
        created_at=now,
        enabled_at=None,
        updated_at=now,
    )
    db.add(credential)
    try:
        db.flush()
        for code in recovery_codes:
            db.add(models.AdminMfaRecoveryCode(
                credential_id=credential.id,
                code_digest=recovery_code_digest(code, admin_settings.admin_mfa_recovery_pepper),
                created_at=now,
                consumed_at=None,
            ))
        db.add(models.AdminAuditEvent(
            event_type="admin.mfa.enroll.start",
            admin_subject=username,
            session_id=None,
            outcome="success",
            created_at=now,
        ))
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "O cadastro MFA já foi iniciado. Não é possível gerar outro automaticamente.")
    return {
        "administrator": username,
        "secret": secret,
        "provisioning_uri": provisioning_uri(secret, username),
        "recovery_codes": recovery_codes,
        "message": "Adicione a chave no Google Authenticator e confirme com o código atual. Guarde os códigos de recuperação offline.",
    }


@app.post("/api/v1/admin/mfa/activate")
def activate_admin_mfa(
    username: str = Form(...),
    password: str = Form(...),
    totp_code: str = Form(...),
    db: Session = Depends(get_db),
    _rate_limit: None = Depends(rate_limit("admin-mfa-activate", 5, 300)),
):
    """Activate pending MFA only after fresh proof from the authenticator app."""
    if not verify_admin(username, password) or username != admin_settings.admin_username:
        raise HTTPException(401, "Credenciais inválidas")
    credential = db.query(models.AdminMfaCredential).filter_by(admin_subject=username).first()
    if credential is None or credential.enabled:
        raise HTTPException(409, "Não existe cadastro MFA pendente para ativar.")
    secret = decrypt_totp_secret(credential.encrypted_secret, admin_settings.admin_mfa_encryption_key)
    now = __import__("datetime").datetime.now(__import__("datetime").timezone.utc)
    accepted_step = verify_totp(secret, totp_code, now=int(now.timestamp()))
    if accepted_step is None:
        raise HTTPException(401, "Código autenticador inválido.")
    result = db.execute(
        update(models.AdminMfaCredential)
        .where(models.AdminMfaCredential.id == credential.id, models.AdminMfaCredential.enabled.is_(False))
        .values(enabled=True, enabled_at=now, last_totp_step=accepted_step, updated_at=now)
    )
    if result.rowcount != 1:
        db.rollback()
        raise HTTPException(409, "O cadastro MFA já foi ativado.")
    db.add(models.AdminAuditEvent(
        event_type="admin.mfa.activate",
        admin_subject=username,
        session_id=None,
        outcome="success",
        created_at=now,
    ))
    db.commit()
    return {"status": "enabled", "message": "Google Authenticator ativado. O login agora exige senha e código MFA."}


@app.post("/api/v1/admin/token")
def login(
    request: Request,
    form: OAuth2PasswordRequestForm = Depends(),
    totp_code: str | None = Form(default=None),
    recovery_code: str | None = Form(default=None),
    db: Session = Depends(get_db),
    _rate_limit: None = Depends(rate_limit("admin-login", 5, 60)),
):
    now = __import__("datetime").datetime.now(__import__("datetime").timezone.utc)

    def reject_login():
        db.rollback()
        db.add(models.AdminAuditEvent(
            event_type="admin.login",
            admin_subject=None,
            session_id=None,
            outcome="failure",
            created_at=now,
        ))
        db.commit()
        raise HTTPException(401, "Credenciais inválidas", headers={"WWW-Authenticate": "Bearer"})

    if not verify_admin(form.username, form.password):
        reject_login()

    credential = db.query(models.AdminMfaCredential).filter_by(
        admin_subject=form.username
    ).first()
    mfa_enabled = bool(credential and credential.enabled)
    if admin_settings.admin_mfa_required and not mfa_enabled:
        reject_login()
    if mfa_enabled:
        # Exactly one second factor is accepted. A password alone never creates a session.
        if bool(totp_code) == bool(recovery_code):
            reject_login()
        if totp_code:
            try:
                secret = decrypt_totp_secret(
                    credential.encrypted_secret,
                    admin_settings.admin_mfa_encryption_key,
                )
            except RuntimeError:
                logger.exception("Administrator MFA credential could not be decrypted")
                reject_login()
            accepted_step = verify_totp(secret, totp_code, now=int(now.timestamp()))
            if accepted_step is None:
                reject_login()
            consumed = db.execute(
                update(models.AdminMfaCredential)
                .where(
                    models.AdminMfaCredential.id == credential.id,
                    models.AdminMfaCredential.enabled.is_(True),
                    (models.AdminMfaCredential.last_totp_step.is_(None))
                    | (models.AdminMfaCredential.last_totp_step < accepted_step),
                )
                .values(last_totp_step=accepted_step, updated_at=now)
            )
            if consumed.rowcount != 1:
                reject_login()
        else:
            digest = recovery_code_digest(
                recovery_code or "",
                admin_settings.admin_mfa_recovery_pepper,
            )
            consumed = db.execute(
                update(models.AdminMfaRecoveryCode)
                .where(
                    models.AdminMfaRecoveryCode.credential_id == credential.id,
                    models.AdminMfaRecoveryCode.code_digest == digest,
                    models.AdminMfaRecoveryCode.consumed_at.is_(None),
                )
                .values(consumed_at=now)
            )
            if consumed.rowcount != 1:
                reject_login()
    elif totp_code or recovery_code:
        reject_login()

    # create_token persists the session and successful audit in this transaction.
    return {"access_token": create_token(form.username, db, auth_method="password_totp", user_agent=request.headers.get("user-agent", "")), "token_type": "bearer"}


@app.post("/api/v1/admin/logout")
def logout(token: str = Depends(oauth2), subject: str = Depends(current_admin), db: Session = Depends(get_db)):
    payload = token_payload(token)
    digest = hashlib.sha256(payload["jti"].encode("utf-8")).hexdigest()
    session = db.query(models.AdminSession).filter_by(jti_digest=digest, admin_subject=subject, revoked_at=None).first()
    if session:
        now = __import__("datetime").datetime.now(__import__("datetime").timezone.utc)
        session.revoked_at = now
        db.add(models.AdminAuditEvent(event_type="admin.logout", admin_subject=subject, session_id=session.id, outcome="success", created_at=now))
        db.commit()
    return {"status": "logged_out"}


@app.get("/api/v1/admin/projects", response_model=list[schemas.ProjectOut], dependencies=[Depends(current_admin)])
def admin_projects(db: Session = Depends(get_db)):
    return db.query(models.Project).order_by(models.Project.id.desc()).all()


@app.post("/api/v1/admin/projects", response_model=schemas.ProjectOut, dependencies=[Depends(current_admin)])
def create_project(payload: schemas.ProjectIn, request: Request, db: Session = Depends(get_db)):
    if db.query(models.Project).filter_by(slug=payload.slug).first():
        raise HTTPException(409, "Slug já existe")
    item = models.Project(**payload.model_dump())
    db.add(item)
    db.flush()
    _audit_mutation(db, request, "project.create", "project", item.id)
    db.commit()
    db.refresh(item)
    return item


@app.put("/api/v1/admin/projects/{project_id}", response_model=schemas.ProjectOut, dependencies=[Depends(current_admin)])
def update_project(project_id: int, payload: schemas.ProjectIn, request: Request, db: Session = Depends(get_db)):
    item = db.query(models.Project).filter_by(id=project_id).first()
    if not item:
        raise HTTPException(404, "Projeto não encontrado")
    for key, value in payload.model_dump().items():
        setattr(item, key, value)
    _audit_mutation(db, request, "project.update", "project", item.id)
    db.commit()
    db.refresh(item)
    return item


@app.delete("/api/v1/admin/projects/{project_id}", dependencies=[Depends(current_admin)])
def delete_project(project_id: int, request: Request, db: Session = Depends(get_db)):
    item = db.query(models.Project).filter_by(id=project_id).first()
    if not item:
        raise HTTPException(404, "Projeto não encontrado")
    if _project_media_schema_ready(db) and db.query(models.ProjectMedia.id).filter_by(project_id=project_id).first():
        raise HTTPException(409, "Remova os arquivos associados antes de excluir o projeto.")
    _audit_mutation(db, request, "project.delete", "project", item.id)
    db.delete(item)
    db.commit()
    return {"status": "deleted"}



_IMAGE_TYPES = {
    "jpeg": ("image/jpeg", ".jpg"),
    "png": ("image/png", ".png"),
    "webp": ("image/webp", ".webp"),
    "avif": ("image/avif", ".avif"),
}


def _detect_project_image(header: bytes) -> tuple[str, str]:
    """Identify supported raster image formats from their signatures, never filenames."""
    if header.startswith(b"\xff\xd8\xff"):
        return _IMAGE_TYPES["jpeg"]
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return _IMAGE_TYPES["png"]
    if len(header) >= 12 and header[:4] == b"RIFF" and header[8:12] == b"WEBP":
        return _IMAGE_TYPES["webp"]
    if len(header) >= 12 and header[4:8] == b"ftyp" and header[8:12] in {b"avif", b"avis"}:
        return _IMAGE_TYPES["avif"]
    raise HTTPException(415, "Formato não aceito. Envie JPG, PNG, WebP ou AVIF.")


@app.post(
    "/api/v1/admin/projects/{project_id}/media",
    dependencies=[Depends(current_admin)],
)
async def upload_project_media(
    project_id: int,
    request: Request,
    file: UploadFile = File(...),
    role: str = Form("cover"),
    alt: str = Form(...),
    kind: str = Form("render"),
    db: Session = Depends(get_db),
    _rate_limit: None = Depends(rate_limit("admin-project-media-upload", 20, 3600)),
):
    if os.getenv("VERCEL") == "1":
        raise HTTPException(409, "Use a biblioteca de arquivos do projeto para enviar imagens.")
    """Upload a project image directly from the admin device into OCI object storage."""
    project = db.query(models.Project).filter_by(id=project_id).with_for_update().first()
    if not project:
        raise HTTPException(404, "Projeto não encontrado")
    if not project.published:
        raise HTTPException(409, "Para projetos em rascunho, use a biblioteca privada de arquivos. Publique o projeto antes de expor imagens.")
    if role not in {"cover", "gallery"}:
        raise HTTPException(422, "Destino de imagem inválido")
    if not alt.strip() or len(alt.strip()) > 500:
        raise HTTPException(422, "Informe um texto alternativo de até 500 caracteres.")
    if kind not in {"render", "reference", "concept", "material", "wireframe", "screenshot", "interface"}:
        raise HTTPException(422, "Categoria de imagem inválida.")

    try:
        max_bytes = int(os.getenv("MAX_PROJECT_IMAGE_UPLOAD_BYTES", str(15 * 1024 * 1024)))
    except ValueError:
        raise HTTPException(500, "Limite de imagem inválido")
    if max_bytes < 1:
        raise HTTPException(500, "Limite de imagem inválido")

    total = 0
    digest = hashlib.sha256()
    header = b""
    temp_path = None
    storage = None
    private_uploaded = False
    public_uploaded = False
    commit_started = False
    object_key = None
    try:
        with tempfile.NamedTemporaryFile(prefix="portfolio-image-", delete=False) as temp:
            temp_path = temp.name
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                total += len(chunk)
                if total > max_bytes:
                    raise HTTPException(413, "Imagem excede o limite de 15 MB.")
                if len(header) < 32:
                    header += chunk[: 32 - len(header)]
                digest.update(chunk)
                temp.write(chunk)
        content_type, extension = _detect_project_image(header)
        if total == 0:
            raise HTTPException(422, "Arquivo vazio.")

        object_key = f"projects/{project.slug}/media/{uuid.uuid4().hex}{extension}"
        storage = _storage_for_request(request)
        from .storage import ObjectStorageError
        try:
            await run_in_threadpool(storage.upload_file, object_key, temp_path, content_type)
            private_uploaded = True
            metadata = await run_in_threadpool(storage.head_object, object_key)
            if metadata.get("content_length") != total:
                raise HTTPException(502, "Tamanho da imagem armazenada não confere.")
            published = await run_in_threadpool(storage.publish_object, object_key, object_key, content_type)
            public_uploaded = True
        except ObjectStorageError:
            raise HTTPException(502, "Falha ao armazenar a imagem no OCI.")

        expected_hash = digest.hexdigest()
        if published.get("content_length") != total or published.get("sha256") != expected_hash:
            raise HTTPException(502, "A verificação de integridade da imagem falhou.")

        public_url = _public_object_url(object_key)
        if role == "cover":
            project.image_url = public_url
            project.image_alt = alt.strip()
        else:
            gallery = list(project.gallery or [])
            gallery.append({"src": public_url, "alt": alt.strip(), "kind": kind})
            project.gallery = gallery

        _audit_mutation(db, request, "project.media.upload", "project", project.id)
        commit_started = True
        db.commit()
        db.refresh(project)
        # Published media is durable in the public bucket; remove the private staging
        # copy after the database references are committed.
        if private_uploaded:
            try:
                await run_in_threadpool(storage.delete_object, object_key)
                private_uploaded = False
            except Exception:
                logger.exception("Private staging copy cleanup failed for project media")
        return {
            "url": public_url,
            "role": role,
            "sha256": expected_hash,
            "size_bytes": total,
            "project": schemas.ProjectOut.model_validate(project).model_dump(mode="json"),
        }
    except HTTPException:
        db.rollback()
        if not commit_started and storage is not None and object_key:
            if public_uploaded:
                try:
                    await run_in_threadpool(storage.delete_published_object, object_key)
                except Exception:
                    logger.exception("Failed to clean up public project media object")
            if private_uploaded:
                try:
                    await run_in_threadpool(storage.delete_object, object_key)
                except Exception:
                    logger.exception("Failed to clean up private project media object")
        raise
    except Exception:
        logger.exception("Project media upload failed (project_id=%s)", project_id)
        db.rollback()
        if not commit_started and storage is not None and object_key:
            if public_uploaded:
                try:
                    await run_in_threadpool(storage.delete_published_object, object_key)
                except Exception:
                    logger.exception("Failed to clean up public project media object")
            if private_uploaded:
                try:
                    await run_in_threadpool(storage.delete_object, object_key)
                except Exception:
                    logger.exception("Failed to clean up private project media object")
        raise HTTPException(502, "Não foi possível concluir o upload da imagem.")
    finally:
        await file.close()
        if temp_path and os.path.exists(temp_path):
            os.unlink(temp_path)

# Keep fallback defaults aligned with backend/.env.example and the go-live checklist.
_MEDIA_POLICIES = {
    "image": {"limit_env": "MAX_PROJECT_IMAGE_UPLOAD_BYTES", "default_limit": 15 * 1024 * 1024, "hard_limit": 25 * 1024 * 1024},
    "video": {"limit_env": "MAX_PROJECT_VIDEO_UPLOAD_BYTES", "default_limit": 150 * 1024 * 1024, "hard_limit": 150 * 1024 * 1024},
    "model3d": {"limit_env": "MAX_PROJECT_GLB_UPLOAD_BYTES", "default_limit": 100 * 1024 * 1024, "hard_limit": 150 * 1024 * 1024},
    "document": {"limit_env": "MAX_PROJECT_DOCUMENT_UPLOAD_BYTES", "default_limit": 30 * 1024 * 1024, "hard_limit": 50 * 1024 * 1024},
    "archive": {"limit_env": "MAX_PROJECT_ARCHIVE_UPLOAD_BYTES", "default_limit": 100 * 1024 * 1024, "hard_limit": 150 * 1024 * 1024},
}


def _detect_project_asset(media_type: str, header: bytes, path: str, total: int) -> tuple[str, str]:
    suffix = Path(path).suffix.lower()
    if media_type == "image":
        content_type, extension = _detect_project_image(header)
        if suffix == ".jpeg" and extension == ".jpg": suffix = ".jpg"
        if extension != suffix: raise HTTPException(415, "A extensão não corresponde ao conteúdo real.")
        return content_type, extension
    if media_type == "video":
        if suffix == ".mp4" and len(header) >= 12 and header[4:8] == b"ftyp": return "video/mp4", suffix
        if suffix == ".webm" and header.startswith(b"\x1a\x45\xdf\xa3"): return "video/webm", suffix
    elif media_type == "model3d" and suffix == ".glb":
        _validate_glb_file(path, total, header)
        return "model/gltf-binary", suffix
    elif media_type == "document" and suffix == ".pdf" and header.startswith(b"%PDF-"):
        return "application/pdf", suffix
    elif media_type == "archive" and suffix == ".zip" and header.startswith((b"PK\x03\x04", b"PK\x05\x06", b"PK\x07\x08")):
        return "application/zip", suffix
    raise HTTPException(415, "Formato incompatível ou assinatura de arquivo inválida.")


_PROJECT_MEDIA_EXTENSIONS = {
    "image": {".jpg": ("image/jpeg", ".jpg"), ".jpeg": ("image/jpeg", ".jpg"), ".png": ("image/png", ".png"), ".webp": ("image/webp", ".webp"), ".avif": ("image/avif", ".avif")},
    "video": {".mp4": ("video/mp4", ".mp4"), ".webm": ("video/webm", ".webm")},
    "model3d": {".glb": ("model/gltf-binary", ".glb")},
    "document": {".pdf": ("application/pdf", ".pdf")},
    "archive": {".zip": ("application/zip", ".zip")},
}
_PROJECT_MEDIA_ROLES = {
    "image": {"cover", "gallery", "thumbnail"},
    "video": {"primary", "attachment"},
    "model3d": {"primary", "attachment"},
    "document": {"attachment"},
    "archive": {"attachment"},
}


def _project_media_upload_metadata(payload, project_id: int, db: Session):
    if payload.role not in _PROJECT_MEDIA_ROLES[payload.media_type]:
        raise HTTPException(422, "Função incompatível com o tipo de arquivo.")
    if payload.media_type == "image" and not payload.alt.strip():
        raise HTTPException(422, "Imagens precisam de texto alternativo.")
    if payload.role == "thumbnail":
        parent = db.query(models.ProjectMedia).filter_by(
            id=payload.parent_media_id, project_id=project_id, media_type="model3d"
        ).first()
        if not parent:
            raise HTTPException(422, "Miniatura deve pertencer a um modelo GLB deste projeto.")
    elif payload.parent_media_id is not None:
        raise HTTPException(422, "Associação pai só é aceita para miniaturas.")
    suffix = Path(payload.filename).suffix.lower()
    detected = _PROJECT_MEDIA_EXTENSIONS[payload.media_type].get(suffix)
    if not detected:
        raise HTTPException(415, "Extensão não permitida para este tipo de arquivo.")
    content_type, extension = detected
    policy = _MEDIA_POLICIES[payload.media_type]
    try:
        max_bytes = int(os.getenv(policy["limit_env"], str(policy["default_limit"])))
    except ValueError:
        raise HTTPException(500, "Limite de upload inválido.")
    if max_bytes < 1 or max_bytes > policy["hard_limit"]:
        raise HTTPException(500, "Limite de upload fora da faixa permitida.")
    if payload.size_bytes > max_bytes:
        raise HTTPException(413, f"Arquivo excede o limite configurado para {payload.media_type}.")
    return content_type, extension, max_bytes


def _project_media_blob_quota(db: Session, incoming_bytes: int = 0, storage=None) -> None:
    try:
        maximum = int(os.getenv("BLOB_MAX_TOTAL_BYTES", "850000000"))
    except ValueError:
        raise HTTPException(500, "Limite total do armazenamento Blob inválido.")
    if maximum < 1 or maximum > 1_000_000_000:
        raise HTTPException(500, "Limite total do armazenamento Blob fora da faixa permitida.")
    if storage is not None and callable(getattr(storage, "storage_usage", None)):
        usage = storage.storage_usage()
        used = int(usage.get("private_bytes", 0)) + int(usage.get("public_bytes", 0))
    else:
        used = _project_media_total_bytes(db)
    if used + incoming_bytes > maximum:
        raise HTTPException(
            413,
            f"Biblioteca atingiu o limite preventivo de armazenamento ({used} de {maximum} bytes). Remova arquivos antigos antes de continuar.",
        )


@app.post(
    "/api/v1/admin/projects/{project_id}/assets/upload-intent",
    dependencies=[Depends(current_admin)],
)
def create_project_asset_upload_intent(
    project_id: int,
    payload: schemas.ProjectMediaUploadIntentIn,
    request: Request,
    db: Session = Depends(get_db),
    _rate_limit: None = Depends(rate_limit("admin-project-assets", 30, 3600)),
):
    if not _project_media_schema_ready(db):
        raise HTTPException(503, "A migração da biblioteca de mídia ainda não foi aplicada ao banco.")
    project = db.query(models.Project).filter_by(id=project_id).first()
    if not project:
        raise HTTPException(404, "Projeto não encontrado.")
    if os.getenv("VERCEL") != "1":
        raise HTTPException(409, "Upload direto por Blob está habilitado somente no runtime Vercel.")
    content_type, extension, _ = _project_media_upload_metadata(payload, project_id, db)
    storage = _project_media_storage_for_request(request)
    _project_media_blob_quota(db, payload.size_bytes, storage)
    storage_key = f"projects/{project.slug}/assets/{payload.media_type}/{uuid.uuid4().hex}{extension}"
    try:
        intent = storage.create_upload_url(
            storage_key, content_type, payload.size_bytes, access="private"
        )
    except Exception:
        logger.exception("Could not create private Blob upload intent")
        raise HTTPException(502, "Não foi possível preparar o upload seguro.")
    return {
        **intent,
        "filename": payload.filename,
        "media_type": payload.media_type,
        "role": payload.role,
    }


@app.post(
    "/api/v1/admin/projects/{project_id}/assets/upload-complete",
    response_model=schemas.ProjectMediaOut,
    dependencies=[Depends(current_admin)],
)
async def complete_project_asset_upload(
    project_id: int,
    payload: schemas.ProjectMediaUploadCompleteIn,
    request: Request,
    db: Session = Depends(get_db),
    _rate_limit: None = Depends(rate_limit("admin-project-assets", 30, 3600)),
):
    if not _project_media_schema_ready(db):
        raise HTTPException(503, "A migração da biblioteca de mídia ainda não foi aplicada ao banco.")
    if os.getenv("VERCEL") != "1":
        raise HTTPException(409, "Este fluxo de Blob só está disponível no runtime Vercel.")
    project = db.query(models.Project).filter_by(id=project_id).with_for_update().first()
    if not project:
        raise HTTPException(404, "Projeto não encontrado.")
    existing = db.query(models.ProjectMedia).filter_by(storage_key=payload.storage_key).first()
    if existing:
        if existing.project_id != project_id:
            raise HTTPException(409, "O arquivo já está associado a outro projeto.")
        return existing
    content_type, extension, _ = _project_media_upload_metadata(payload, project_id, db)
    prefix = f"projects/{project.slug}/assets/{payload.media_type}/"
    key_suffix = payload.storage_key[len(prefix):-len(extension)] if (
        payload.storage_key.startswith(prefix)
        and payload.storage_key.endswith(extension)
        and len(payload.storage_key) > len(prefix) + len(extension)
    ) else ""
    if not re.fullmatch(r"[0-9a-f]{32}", key_suffix):
        raise HTTPException(422, "Referência de armazenamento inválida.")
    storage = _project_media_storage_for_request(request)
    uploaded = False
    temp_path = None
    try:
        uploaded = True
        metadata = await run_in_threadpool(storage.head_object, payload.storage_key, False)
        if int(metadata.get("content_length") or 0) != payload.size_bytes:
            raise HTTPException(422, "O tamanho recebido não corresponde ao arquivo enviado.")
        if metadata.get("content_type") != content_type:
            raise HTTPException(415, "O tipo MIME armazenado não corresponde ao arquivo.")
        verified = await run_in_threadpool(storage.download_to_temp, payload.storage_key, extension, False)
        temp_path = verified["path"]
        if verified["size_bytes"] != payload.size_bytes:
            raise HTTPException(422, "O tamanho do arquivo não passou pela verificação.")
        detected_type, detected_extension = _detect_project_asset(
            payload.media_type, verified["header"], temp_path, verified["size_bytes"]
        )
        if detected_type != content_type or detected_extension != extension:
            raise HTTPException(415, "A assinatura do arquivo não corresponde ao tipo declarado.")
        item = models.ProjectMedia(
            project_id=project_id,
            parent_media_id=payload.parent_media_id,
            media_type=payload.media_type,
            role=payload.role,
            title=payload.title.strip() or Path(payload.filename).stem[:200],
            alt=payload.alt.strip(),
            description=payload.description.strip(),
            storage_key=payload.storage_key,
            content_type=content_type,
            extension=extension,
            size_bytes=payload.size_bytes,
            checksum_sha256=verified["sha256"],
            status="ready",
            created_at=__import__("datetime").datetime.now(__import__("datetime").timezone.utc),
        )
        db.add(item)
        db.flush()
        _audit_mutation(db, request, "project.asset.upload", "project", project_id)
        db.commit()
        db.refresh(item)
        return item
    except HTTPException:
        db.rollback()
        if uploaded:
            try:
                await run_in_threadpool(storage.delete_object, payload.storage_key)
            except Exception:
                logger.exception("Private Blob upload cleanup failed")
        raise
    except Exception:
        db.rollback()
        if uploaded:
            try:
                await run_in_threadpool(storage.delete_object, payload.storage_key)
            except Exception:
                logger.exception("Private Blob upload cleanup failed")
        logger.exception("Project Blob upload completion failed (project_id=%s)", project_id)
        raise HTTPException(502, "Não foi possível validar e registrar o arquivo.")
    finally:
        if temp_path and os.path.exists(temp_path):
            os.unlink(temp_path)


@app.post(
    "/api/v1/admin/projects/{project_id}/assets/{media_id}/publish-intent",
    dependencies=[Depends(current_admin)],
)
def create_project_asset_publish_intent(
    project_id: int,
    media_id: int,
    request: Request,
    db: Session = Depends(get_db),
    _rate_limit: None = Depends(rate_limit("admin-project-assets-publish", 30, 3600)),
):
    if os.getenv("VERCEL") == "1":
        raise HTTPException(410, "Use o endpoint /publish para publicação atômica no Vercel.")
    if not _project_media_schema_ready(db):
        raise HTTPException(503, "A migração da biblioteca de mídia ainda não foi aplicada ao banco.")
    item = db.query(models.ProjectMedia).filter_by(id=media_id, project_id=project_id).first()
    if not item:
        raise HTTPException(404, "Arquivo não encontrado.")
    if item.status == "published":
        return {"already_published": True, "asset": schemas.ProjectMediaOut.model_validate(item).model_dump(mode="json")}
    if item.status != "ready":
        raise HTTPException(409, "Somente arquivos verificados podem ser publicados.")
    project = db.query(models.Project).filter_by(id=project_id).first()
    if not project or not project.published:
        raise HTTPException(409, "Publique o projeto antes de publicar seus arquivos.")
    if item.role == "thumbnail" and item.parent_media_id:
        parent = db.query(models.ProjectMedia).filter_by(
            id=item.parent_media_id, project_id=project_id, media_type="model3d"
        ).first()
        if not parent or parent.status != "published":
            raise HTTPException(409, "Publique o modelo GLB antes de sua miniatura.")
    if item.media_type == "image" and item.role == "gallery" and len(project.gallery or []) >= 40:
        raise HTTPException(409, "A galeria já atingiu o limite de 40 imagens.")
    if os.getenv("VERCEL") != "1":
        raise HTTPException(409, "Use o fluxo de publicação OCI neste runtime.")
    storage = _project_media_storage_for_request(request)
    _project_media_blob_quota(db, item.size_bytes, storage)
    try:
        source_url = storage.create_private_read_url(item.storage_key, ttl_seconds=1800)
        public_upload = storage.create_upload_url(
            item.storage_key, item.content_type, item.size_bytes, access="public", ttl_seconds=1800
        )
    except Exception:
        logger.exception("Could not create public Blob upload intent")
        raise HTTPException(502, "Não foi possível preparar a publicação segura.")
    return {
        "source_url": source_url,
        "public_upload": public_upload,
        "size_bytes": item.size_bytes,
        "checksum_sha256": item.checksum_sha256,
        "title": item.title,
    }


@app.post(
    "/api/v1/admin/projects/{project_id}/assets/{media_id}/publish-abort",
    dependencies=[Depends(current_admin)],
)
def abort_project_asset_publication(
    project_id: int,
    media_id: int,
    request: Request,
    db: Session = Depends(get_db),
):
    if os.getenv("VERCEL") == "1":
        raise HTTPException(410, "Use o endpoint /publish para publicação atômica no Vercel.")
    if os.getenv("VERCEL") != "1":
        raise HTTPException(409, "Este fluxo de Blob só está disponível no runtime Vercel.")
    item = db.query(models.ProjectMedia).filter_by(id=media_id, project_id=project_id).first()
    if not item:
        raise HTTPException(404, "Arquivo não encontrado.")
    if item.status == "published" or item.public_url:
        raise HTTPException(409, "Não é possível cancelar um arquivo já publicado.")
    storage = _project_media_storage_for_request(request)
    try:
        storage.delete_published_object(item.storage_key)
    except Exception:
        logger.exception("Could not clean up abandoned public Blob upload")
        raise HTTPException(502, "Não foi possível limpar a cópia pública incompleta.")
    return {"status": "aborted"}


@app.post(
    "/api/v1/admin/projects/{project_id}/assets/{media_id}/publish-complete",
    response_model=schemas.ProjectMediaOut,
    dependencies=[Depends(current_admin)],
)
async def complete_project_asset_publication(
    project_id: int,
    media_id: int,
    payload: schemas.ProjectMediaPublishCompleteIn,
    request: Request,
    db: Session = Depends(get_db),
    _rate_limit: None = Depends(rate_limit("admin-project-assets-publish", 30, 3600)),
):
    if os.getenv("VERCEL") == "1":
        raise HTTPException(410, "Use o endpoint /publish para publicação atômica no Vercel.")
    if not _project_media_schema_ready(db):
        raise HTTPException(503, "A migração da biblioteca de mídia ainda não foi aplicada ao banco.")
    if os.getenv("VERCEL") != "1":
        raise HTTPException(409, "Este fluxo de Blob só está disponível no runtime Vercel.")
    item = db.query(models.ProjectMedia).filter_by(
        id=media_id, project_id=project_id
    ).with_for_update().first()
    if not item:
        raise HTTPException(404, "Arquivo não encontrado.")
    if item.status == "published":
        return item
    if item.status != "ready":
        raise HTTPException(409, "Arquivo não está pronto para publicação.")
    if payload.size_bytes != item.size_bytes:
        raise HTTPException(422, "O tamanho publicado não corresponde ao arquivo privado.")
    project = db.query(models.Project).filter_by(id=project_id).with_for_update().first()
    if not project or not project.published:
        raise HTTPException(409, "Publique o projeto antes de publicar seus arquivos.")
    storage = _project_media_storage_for_request(request)
    parent = None
    if item.role == "thumbnail" and item.parent_media_id:
        parent = db.query(models.ProjectMedia).filter_by(
            id=item.parent_media_id, project_id=project_id, media_type="model3d"
        ).first()
        if not parent or parent.status != "published":
            raise HTTPException(409, "Publique o modelo GLB antes de sua miniatura.")
    if item.media_type == "image" and item.role == "gallery" and len(project.gallery or []) >= 40:
        raise HTTPException(409, "A galeria já atingiu o limite de 40 imagens.")
    _project_media_blob_quota(db, 0, storage)
    commit_started = False
    try:
        metadata = await run_in_threadpool(storage.head_object, item.storage_key, True)
        if int(metadata.get("content_length") or 0) != item.size_bytes:
            raise HTTPException(502, "O tamanho da cópia pública não corresponde ao original.")
        if metadata.get("content_type") != item.content_type:
            raise HTTPException(415, "O tipo MIME da cópia pública não corresponde ao original.")
        public_checksum, public_size = await run_in_threadpool(storage.sha256_object, item.storage_key, True)
        if public_size != item.size_bytes or public_checksum.lower() != item.checksum_sha256.lower():
            raise HTTPException(409, "A cópia pública não corresponde ao SHA-256 do arquivo privado.")
        item.public_url = storage.public_url(item.storage_key)
        item.status = "published"
        item.published_at = __import__("datetime").datetime.now(__import__("datetime").timezone.utc)
        if item.media_type == "image" and item.role == "cover":
            project.image_url = item.public_url
            project.image_alt = item.alt
        elif item.media_type == "image" and item.role == "gallery":
            gallery = list(project.gallery or [])
            if len(gallery) >= 40:
                raise HTTPException(409, "A galeria já atingiu o limite de 40 imagens.")
            gallery.append({"src": item.public_url, "alt": item.alt, "kind": "render"})
            project.gallery = gallery
        elif item.media_type == "video" and item.role == "primary":
            project.video = {"src": item.public_url, "title": item.title or project.title, "poster": ""}
        elif item.media_type == "model3d" and item.role == "primary":
            project.model_url = item.public_url
        if item.role == "thumbnail" and item.parent_media_id:
            parent = db.query(models.ProjectMedia).filter_by(
                id=item.parent_media_id, project_id=project_id
            ).first()
            if parent:
                parent.thumbnail_url = item.public_url
        _audit_mutation(db, request, "project.asset.publish", "project", project_id)
        db.commit()
        commit_started = True
        db.refresh(item)
        return item
    except HTTPException:
        db.rollback()
        if not commit_started:
            try:
                await run_in_threadpool(storage.delete_published_object, item.storage_key)
            except Exception:
                logger.exception("Failed to clean up uncommitted public Blob object")
        raise
    except Exception:
        db.rollback()
        logger.exception("Project Blob publication failed")
        if not commit_started:
            try:
                await run_in_threadpool(storage.delete_published_object, item.storage_key)
            except Exception:
                logger.exception("Failed to clean up uncommitted public Blob object")
        raise HTTPException(502, "Não foi possível confirmar a publicação do arquivo.")


@app.get("/api/v1/admin/projects/{project_id}/assets", response_model=list[schemas.ProjectMediaOut], dependencies=[Depends(current_admin)])
def admin_project_assets(project_id: int, db: Session = Depends(get_db)):
    if not db.query(models.Project.id).filter_by(id=project_id).first(): raise HTTPException(404, "Projeto não encontrado")
    if not _project_media_schema_ready(db):
        return []
    return db.query(models.ProjectMedia).filter_by(project_id=project_id).order_by(models.ProjectMedia.created_at.desc()).all()


@app.post("/api/v1/admin/projects/{project_id}/assets", response_model=schemas.ProjectMediaOut, dependencies=[Depends(current_admin)])
async def upload_project_asset(project_id: int, request: Request, file: UploadFile = File(...),
    media_type: str = Form(...), role: str = Form("attachment"), title: str = Form(""),
    alt: str = Form(""), description: str = Form(""), parent_media_id: int | None = Form(None),
    db: Session = Depends(get_db), _rate_limit: None = Depends(rate_limit("admin-project-assets", 30, 3600))):
    if os.getenv("VERCEL") == "1":
        raise HTTPException(409, "Use o upload direto para Vercel Blob; arquivos não devem passar pelo corpo da Function.")
    project = db.query(models.Project).filter_by(id=project_id).with_for_update().first()
    if not project: raise HTTPException(404, "Projeto não encontrado")
    if media_type not in _MEDIA_POLICIES: raise HTTPException(422, "Tipo de arquivo inválido.")
    roles = {"image": {"cover", "gallery", "thumbnail"}, "video": {"primary", "attachment"},
             "model3d": {"primary", "attachment"}, "document": {"attachment"}, "archive": {"attachment"}}
    if role not in roles[media_type]: raise HTTPException(422, "Função incompatível com o tipo de arquivo.")
    if len(title) > 200 or len(alt) > 500 or len(description) > 3000: raise HTTPException(422, "Metadados excedem o limite.")
    if media_type == "image" and not alt.strip(): raise HTTPException(422, "Imagens precisam de texto alternativo.")
    if role == "thumbnail":
        parent = db.query(models.ProjectMedia).filter_by(id=parent_media_id, project_id=project_id, media_type="model3d").first()
        if not parent: raise HTTPException(422, "Miniatura deve pertencer a um modelo GLB deste projeto.")
    elif parent_media_id is not None: raise HTTPException(422, "Associação pai só é aceita para miniaturas.")
    policy = _MEDIA_POLICIES[media_type]
    try: max_bytes = int(os.getenv(policy["limit_env"], str(policy["default_limit"])))
    except ValueError: raise HTTPException(500, "Limite de upload inválido.")
    if max_bytes < 1 or max_bytes > policy["hard_limit"]: raise HTTPException(500, "Limite de upload fora da faixa permitida.")
    total, header, digest, temp_path = 0, b"", hashlib.sha256(), None
    storage, uploaded, object_key = None, False, None
    try:
        suffix = Path(file.filename or "").suffix.lower()
        with tempfile.NamedTemporaryFile(prefix="portfolio-project-asset-", suffix=suffix, delete=False) as temp:
            temp_path = temp.name
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk: break
                total += len(chunk)
                if total > max_bytes: raise HTTPException(413, f"Arquivo excede o limite configurado para {media_type}.")
                if len(header) < 64: header += chunk[:64-len(header)]
                digest.update(chunk); temp.write(chunk)
        if total == 0: raise HTTPException(422, "Arquivo vazio.")
        content_type, extension = _detect_project_asset(media_type, header, temp_path, total)
        object_key = f"projects/{project.slug}/assets/{media_type}/{uuid.uuid4().hex}{extension}"
        storage = _storage_for_request(request)
        await run_in_threadpool(storage.upload_file, object_key, temp_path, content_type); uploaded = True
        metadata = await run_in_threadpool(storage.head_object, object_key)
        stored_hash, stored_size = await run_in_threadpool(storage.sha256_object, object_key, public=False)
        if metadata.get("content_length") != total or stored_size != total or stored_hash != digest.hexdigest():
            raise HTTPException(502, "A integridade do arquivo privado não foi confirmada.")
        item = models.ProjectMedia(project_id=project_id, parent_media_id=parent_media_id, media_type=media_type,
            role=role, title=title.strip() or (file.filename or "Arquivo")[:200], alt=alt.strip(),
            description=description.strip(), storage_key=object_key, content_type=content_type,
            extension=extension, size_bytes=total, checksum_sha256=digest.hexdigest(), status="ready",
            created_at=__import__("datetime").datetime.now(__import__("datetime").timezone.utc))
        db.add(item); _audit_mutation(db, request, "project.asset.upload", "project", project_id)
        db.commit(); db.refresh(item)
        return item
    except HTTPException:
        db.rollback()
        if uploaded and storage is not None and object_key:
            try: await run_in_threadpool(storage.delete_object, object_key)
            except Exception: logger.exception("Private project asset cleanup failed")
        raise
    except Exception:
        db.rollback()
        if uploaded and storage is not None and object_key:
            try: await run_in_threadpool(storage.delete_object, object_key)
            except Exception: logger.exception("Private project asset cleanup failed")
        logger.exception("Project asset upload failed (project_id=%s)", project_id)
        raise HTTPException(502, "Não foi possível concluir o upload.")
    finally:
        await file.close()
        if temp_path and os.path.exists(temp_path): os.unlink(temp_path)


@app.post("/api/v1/admin/projects/{project_id}/assets/{media_id}/publish", response_model=schemas.ProjectMediaOut, dependencies=[Depends(current_admin)])
async def publish_project_asset(
    project_id: int,
    media_id: int,
    request: Request,
    db: Session = Depends(get_db),
    _rate_limit: None = Depends(rate_limit("admin-project-assets-publish", 30, 3600)),
):
    if not _project_media_schema_ready(db):
        raise HTTPException(503, "A migração da biblioteca de mídia ainda não foi aplicada ao banco.")
    item = db.query(models.ProjectMedia).filter_by(id=media_id, project_id=project_id).with_for_update().first()
    if not item:
        raise HTTPException(404, "Arquivo não encontrado")
    if item.status == "published" and item.public_url:
        return item
    if item.status != "ready":
        raise HTTPException(409, "O arquivo precisa estar íntegro e pronto antes da publicação.")
    project = db.query(models.Project).filter_by(id=project_id).with_for_update().first()
    if not project or not project.published:
        raise HTTPException(409, "Publique o projeto antes de publicar seus arquivos.")
    parent = None
    if item.role == "thumbnail":
        parent = db.query(models.ProjectMedia).filter_by(id=item.parent_media_id, project_id=project_id).with_for_update().first()
        if not parent or parent.media_type != "model3d" or parent.status != "published":
            raise HTTPException(409, "A miniatura exige um modelo GLB já publicado.")
    if item.media_type == "image" and item.role == "gallery":
        gallery = list(project.gallery or [])
        if len(gallery) >= 30:
            raise HTTPException(409, "Limite de 30 imagens na galeria atingido.")
    storage = _project_media_storage_for_request(request)
    is_vercel = os.getenv("VERCEL") == "1"
    _project_media_blob_quota(db, item.size_bytes, storage)
    public_created = False
    committed = False
    try:
        if is_vercel:
            result = await run_in_threadpool(
                storage.copy_private_to_public,
                item.storage_key,
                item.content_type,
                item.checksum_sha256,
            )
            if (
                int(result["size_bytes"]) != int(item.size_bytes)
                or not hmac.compare_digest(str(result["sha256"]).lower(), item.checksum_sha256.lower())
            ):
                raise HTTPException(502, "A cópia pública não passou na verificação de integridade.")
            public_url = str(result["public_url"])
        else:
            result = await run_in_threadpool(
                storage.publish_object,
                item.storage_key,
                item.storage_key,
                item.content_type,
            )
            if (
                int(result.get("content_length", -1)) != int(item.size_bytes)
                or not hmac.compare_digest(str(result.get("sha256", "")).lower(), item.checksum_sha256.lower())
            ):
                raise HTTPException(502, "O objeto publicado não corresponde ao arquivo privado.")
            public_url = _public_object_url(item.storage_key)
        public_created = True
        if is_vercel:
            _project_media_blob_quota(db, 0, storage)

        item.public_url = public_url
        item.status = "published"
        item.published_at = __import__("datetime").datetime.now(__import__("datetime").timezone.utc)
        if item.role == "cover" and item.media_type == "image":
            project.image_url = public_url
            project.image_alt = item.alt
        elif item.role == "gallery" and item.media_type == "image":
            gallery = list(project.gallery or [])
            gallery.append({"src": public_url, "alt": item.alt, "kind": "render"})
            project.gallery = gallery
        elif item.role == "primary" and item.media_type == "video":
            project.video = {"src": public_url, "title": item.title}
        elif item.role == "primary" and item.media_type == "model3d":
            project.model_url = public_url
        elif item.role == "thumbnail" and parent:
            parent.thumbnail_url = public_url

        _audit_mutation(
            db,
            request,
            "project_media.published",
            "project_media",
            item.id,
        )
        db.commit()
        committed = True
        db.refresh(item)
        return item
    except HTTPException:
        db.rollback()
        if public_created and not committed:
            try:
                await run_in_threadpool(storage.delete_published_object, item.storage_key)
            except Exception:
                logger.exception("Failed to clean up public media after rejected publication")
        raise
    except Exception as exc:
        db.rollback()
        if public_created and not committed:
            try:
                await run_in_threadpool(storage.delete_published_object, item.storage_key)
            except Exception:
                logger.exception("Failed to clean up public media after publication failure")
        logger.exception("Project media publication failed")
        raise HTTPException(502, "Não foi possível publicar o arquivo. Tente novamente após verificar a reconciliação.") from exc


@app.delete("/api/v1/admin/projects/{project_id}/assets/{media_id}", dependencies=[Depends(current_admin)])
async def delete_project_asset(project_id: int, media_id: int, request: Request, db: Session = Depends(get_db)):
    if not _project_media_schema_ready(db):
        raise HTTPException(503, "A migração da biblioteca de mídia ainda não foi aplicada ao banco.")
    item = db.query(models.ProjectMedia).filter_by(id=media_id, project_id=project_id).with_for_update().first()
    if not item:
        raise HTTPException(404, "Arquivo não encontrado.")
    if db.query(models.ProjectMedia.id).filter_by(parent_media_id=media_id).first():
        raise HTTPException(409, "Remova primeiro a miniatura associada a este modelo.")

    project = db.query(models.Project).filter_by(id=project_id).with_for_update().first()
    storage = _project_media_storage_for_request(request)
    storage_key = item.storage_key
    was_public = bool(item.public_url)

    # Hide the asset from the public view and clear project references before
    # deleting objects. If storage or the final DB commit fails, retry remains safe.
    if item.media_type == "image" and item.role == "cover" and project and project.image_url == item.public_url:
        project.image_url = ""
        project.image_alt = ""
    if item.media_type == "image" and item.role == "gallery" and project:
        project.gallery = [
            entry for entry in (project.gallery or [])
            if not isinstance(entry, dict) or entry.get("src") != item.public_url
        ]
    if item.media_type == "video" and item.role == "primary" and project and isinstance(project.video, dict) and project.video.get("src") == item.public_url:
        project.video = None
    if item.media_type == "model3d" and item.role == "primary" and project and project.model_url == item.public_url:
        project.model_url = ""
    if item.role == "thumbnail" and item.parent_media_id:
        parent = db.query(models.ProjectMedia).filter_by(id=item.parent_media_id, project_id=project_id).first()
        if parent and parent.thumbnail_url == item.public_url:
            parent.thumbnail_url = None
    item.status = "failed"
    try:
        db.commit()
    except Exception as exc:
        db.rollback()
        raise HTTPException(503, "Não foi possível registrar a remoção antes de limpar o armazenamento.") from exc

    deletion_errors = []
    if was_public:
        try:
            await run_in_threadpool(storage.delete_published_object, storage_key)
        except Exception as exc:
            deletion_errors.append(exc)
            logger.exception("Published project asset deletion failed")
    try:
        await run_in_threadpool(storage.delete_object, storage_key)
    except Exception as exc:
        deletion_errors.append(exc)
        logger.exception("Private project asset deletion failed")
    if deletion_errors:
        raise HTTPException(502, "O arquivo foi ocultado do portfólio, mas a limpeza do armazenamento falhou. O registro foi preservado para nova tentativa.")

    try:
        _audit_mutation(db, request, "project.asset.delete", "project", project_id)
        db.delete(item)
        db.commit()
    except Exception as exc:
        db.rollback()
        raise HTTPException(503, "Os objetos foram removidos; o registro ficou preservado para reconciliação e nova tentativa.") from exc
    return {"status": "deleted"}


@app.get("/api/v1/admin/models", response_model=list[schemas.ModelAssetOut], dependencies=[Depends(current_admin)])
def admin_models(db: Session = Depends(get_db)):
    return db.query(models.ModelAsset).order_by(models.ModelAsset.id.desc()).all()


@app.get("/api/v1/admin/storage/reconciliation", dependencies=[Depends(current_admin)])
def admin_storage_reconciliation(request: Request, db: Session = Depends(get_db)):
    """Read-only inventory comparison. Never deletes or modifies stored objects."""
    storage = _project_media_storage_for_request(request)
    if not callable(getattr(storage, "list_bucket_objects", None)):
        raise HTTPException(503, "Inventário de objetos não suportado pelo storage configurado")
    try:
        private_inventory = storage.list_bucket_objects(public=False)
        public_inventory = storage.list_bucket_objects(public=True)
        versions = [] if os.getenv("VERCEL") == "1" else db.query(models.ModelAssetVersion).filter(
            models.ModelAssetVersion.processing_status == "ready"
        ).all()
        referenced_private = {version.storage_key for version in versions}
        media_assets = db.query(models.ProjectMedia).all() if _project_media_schema_ready(db) else []
        referenced_private.update(asset.storage_key for asset in media_assets)
        # Retain public copies only when the DB has a published reference.
        referenced_public = {
            version.storage_key
            for version in versions
            if bool(version.file_url)
        }
        referenced_public.update(asset.storage_key for asset in media_assets if asset.status == "published" and bool(asset.public_url))
        public_base = os.getenv("OCI_PUBLIC_BASE_URL", "").strip().rstrip("/") + "/"
        if public_base != "/":
            for project in db.query(models.Project).all():
                media_urls = [project.image_url or ""]
                media_urls.extend(
                    item.get("src", "")
                    for item in (project.gallery or [])
                    if isinstance(item, dict)
                )
                for media_url in media_urls:
                    if media_url.startswith(public_base):
                        referenced_public.add(unquote(media_url[len(public_base):]))
        from .storage import reconcile_object_inventory
        private_by_name = {item["name"]: item for item in private_inventory}
        public_by_name = {item["name"]: item for item in public_inventory}
        report = reconcile_object_inventory(
            private_objects=set(private_by_name),
            public_objects=set(public_by_name),
            referenced_private=referenced_private,
            referenced_public=referenced_public,
        )

        size_mismatch_private = []
        size_mismatch_public = []
        checksum_mismatch_private = []
        checksum_mismatch_public = []
        checksum_unavailable = []
        hash_cache = {}
        for asset in media_assets:
            key = asset.storage_key
            stores_to_check = [False, True] if asset.public_url else [False]
            for is_public in stores_to_check:
                inventory = public_by_name if is_public else private_by_name
                if key not in inventory:
                    continue
                actual_size = inventory[key].get("size")
                mismatch_sizes = size_mismatch_public if is_public else size_mismatch_private
                mismatch_hashes = checksum_mismatch_public if is_public else checksum_mismatch_private
                if actual_size is not None and int(actual_size) != asset.size_bytes:
                    mismatch_sizes.append(key)
                cache_key = (is_public, key)
                if cache_key not in hash_cache:
                    hash_cache[cache_key] = storage.sha256_object(key, public=is_public)
                actual_hash, actual_bytes = hash_cache[cache_key]
                if actual_bytes != asset.size_bytes and key not in mismatch_sizes:
                    mismatch_sizes.append(key)
                if actual_hash.lower() != asset.checksum_sha256.lower():
                    mismatch_hashes.append(key)

        for version in versions:
            expected_size = version.size_bytes
            expected_hash = version.checksum_sha256
            key = version.storage_key
            if key in private_by_name:
                actual_size = private_by_name[key].get("size")
                if expected_size is not None and actual_size is not None and int(actual_size) != expected_size:
                    size_mismatch_private.append(key)
                if expected_hash:
                    cache_key = (False, key)
                    if cache_key not in hash_cache:
                        hash_cache[cache_key] = storage.sha256_object(key, public=False)
                    actual_hash, actual_bytes = hash_cache[cache_key]
                    if expected_size is not None and actual_bytes != expected_size and key not in size_mismatch_private:
                        size_mismatch_private.append(key)
                    if actual_hash.lower() != expected_hash.lower():
                        checksum_mismatch_private.append(key)
                else:
                    checksum_unavailable.append(key)
            if version.file_url and key in public_by_name:
                actual_size = public_by_name[key].get("size")
                if expected_size is not None and actual_size is not None and int(actual_size) != expected_size:
                    size_mismatch_public.append(key)
                if expected_hash:
                    cache_key = (True, key)
                    if cache_key not in hash_cache:
                        hash_cache[cache_key] = storage.sha256_object(key, public=True)
                    actual_hash, actual_bytes = hash_cache[cache_key]
                    if expected_size is not None and actual_bytes != expected_size and key not in size_mismatch_public:
                        size_mismatch_public.append(key)
                    if actual_hash.lower() != expected_hash.lower():
                        checksum_mismatch_public.append(key)
                else:
                    checksum_unavailable.append(key)

        return {
            "mode": "read-only",
            "private_object_count": len(private_inventory),
            "public_object_count": len(public_inventory),
            "database_ready_version_count": len(versions),
            "size_mismatch_private": sorted(set(size_mismatch_private)),
            "size_mismatch_public": sorted(set(size_mismatch_public)),
            "checksum_mismatch_private": sorted(set(checksum_mismatch_private)),
            "checksum_mismatch_public": sorted(set(checksum_mismatch_public)),
            "checksum_unavailable": sorted(set(checksum_unavailable)),
            **report,
        }
    except HTTPException:
        raise
    except Exception:
        logger.exception("Storage reconciliation inventory failed")
        raise HTTPException(502, "Não foi possível concluir o inventário do armazenamento")


@app.post("/api/v1/admin/models", response_model=schemas.ModelAssetOut, dependencies=[Depends(current_admin)])
def create_model(payload: schemas.ModelAssetIn, request: Request, db: Session = Depends(get_db)):
    data = payload.model_dump()
    data["slug"] = make_slug(data["slug"] or data["name"])
    if db.query(models.ModelAsset).filter_by(slug=data["slug"]).first():
        raise HTTPException(409, "Slug de modelo já existe")
    data.update({"file_url": "", "processing_status": "pending", "size_bytes": None, "checksum_sha256": None})
    item = models.ModelAsset(**data)
    db.add(item)
    try:
        db.flush()
        _audit_mutation(db, request, "model.create", "model_asset", item.id)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Slug de modelo já existe")
    db.refresh(item)
    return item


@app.put("/api/v1/admin/models/{asset_id}", response_model=schemas.ModelAssetOut, dependencies=[Depends(current_admin)])
def update_model(asset_id: int, payload: schemas.ModelAssetIn, request: Request, db: Session = Depends(get_db)):
    item = db.query(models.ModelAsset).filter_by(id=asset_id).first()
    if not item:
        raise HTTPException(404, "Modelo não encontrado")
    data = payload.model_dump()
    data["slug"] = make_slug(data["slug"] or data["name"])
    duplicate = db.query(models.ModelAsset).filter(
        models.ModelAsset.slug == data["slug"],
        models.ModelAsset.id != asset_id,
    ).first()
    if duplicate:
        raise HTTPException(409, "Slug de modelo já existe")
    for key, value in data.items():
        setattr(item, key, value)
    try:
        _audit_mutation(db, request, "model.update", "model_asset", item.id)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Slug de modelo já existe")
    db.refresh(item)
    return item


@app.delete("/api/v1/admin/models/{asset_id}", dependencies=[Depends(current_admin)])
def delete_model(asset_id: int, request: Request, db: Session = Depends(get_db)):
    item = db.query(models.ModelAsset).filter_by(id=asset_id).first()
    if not item:
        raise HTTPException(404, "Modelo não encontrado")
    versions_count = db.query(func.count(models.ModelAssetVersion.id)).filter_by(
        model_asset_id=asset_id
    ).scalar()
    if versions_count or item.file_url:
        raise HTTPException(
            409,
            "Modelo com arquivos associados não pode ser removido por este endpoint; arquive-o e use uma rotina de limpeza auditada",
        )
    _audit_mutation(db, request, "model.delete", "model_asset", item.id)
    db.delete(item)
    db.commit()
    return {"status": "deleted"}


@app.get("/api/v1/admin/messages", response_model=list[schemas.ContactOut], dependencies=[Depends(current_admin)])
def admin_messages(
    status: str | None = None,
    search: str | None = None,
    limit: int = 25,
    offset: int = 0,
    db: Session = Depends(get_db),
):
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
    return query.order_by(
        models.ContactMessage.created_at.desc(),
        models.ContactMessage.id.desc(),
    ).offset(offset).limit(limit).all()


@app.patch("/api/v1/admin/messages/{message_id}/status", dependencies=[Depends(current_admin)])
def update_message_status(
    message_id: int,
    status: str,
    request: Request,
    db: Session = Depends(get_db),
):
    if status not in {"new", "read", "replied", "archived"}:
        raise HTTPException(422, "Status inválido")
    item = db.query(models.ContactMessage).filter_by(id=message_id).first()
    if not item:
        raise HTTPException(404, "Mensagem não encontrada")
    item.status = status
    _audit_mutation(db, request, "contact.status.update", "contact_message", item.id)
    db.commit()
    return {"status": status}


@app.delete("/api/v1/admin/messages/{message_id}", dependencies=[Depends(current_admin)])
def erase_contact_message(
    message_id: int,
    payload: schemas.ContactEraseRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    """Erase one contact message after explicit confirmation; audit only its ID."""
    item = db.query(models.ContactMessage).filter_by(id=message_id).first()
    if not item:
        raise HTTPException(404, "Mensagem não encontrada")
    _audit_mutation(db, request, "contact.erase", "contact_message", item.id)
    db.delete(item)
    db.commit()
    return {"status": "erased"}


@app.get(
    "/api/v1/admin/audit",
    response_model=list[schemas.AdminAuditEventOut],
    dependencies=[Depends(current_admin)],
)
def admin_audit_events(
    event_type: str | None = None,
    entity_type: str | None = None,
    entity_id: int | None = None,
    limit: int = 50,
    offset: int = 0,
    db: Session = Depends(get_db),
):
    """Read-only, paginated audit feed; never returns contact-message contents."""
    limit = min(max(limit, 1), 100)
    offset = max(offset, 0)
    query = db.query(models.AdminAuditEvent)
    if event_type and event_type.strip():
        query = query.filter(models.AdminAuditEvent.event_type == event_type.strip()[:80])
    if entity_type and entity_type.strip():
        query = query.filter(models.AdminAuditEvent.entity_type == entity_type.strip()[:40])
    if entity_id is not None:
        query = query.filter(models.AdminAuditEvent.entity_id == entity_id)
    return query.order_by(
        models.AdminAuditEvent.created_at.desc(),
        models.AdminAuditEvent.id.desc(),
    ).offset(offset).limit(limit).all()


@app.get("/api/v1/admin/messages/summary", dependencies=[Depends(current_admin)])
def admin_message_summary(db: Session = Depends(get_db)):
    from sqlalchemy import func
    rows = db.query(models.ContactMessage.status, func.count(models.ContactMessage.id)).group_by(models.ContactMessage.status).all()
    summary = {status: count for status, count in rows}
    for status in ("new", "read", "replied", "archived"):
        summary.setdefault(status, 0)
    summary["total"] = sum(summary.values())
    return summary



@app.get(
    "/api/v1/admin/models/{asset_id}/versions",
    response_model=list[schemas.ModelAssetVersionOut],
    dependencies=[Depends(current_admin)],
)
def admin_model_versions(asset_id: int, db: Session = Depends(get_db)):
    asset = db.query(models.ModelAsset).filter_by(id=asset_id).first()
    if not asset:
        raise HTTPException(404, "Modelo não encontrado")
    return (
        db.query(models.ModelAssetVersion)
        .filter_by(model_asset_id=asset_id)
        .order_by(models.ModelAssetVersion.version_number.desc())
        .all()
    )



def _validate_glb_complexity(document: dict[str, Any]) -> None:
    """Apply configurable structural budgets before accepting an uploaded glTF document."""
    limits = {
        "nodes": ("MAX_MODEL_NODES", 5000),
        "meshes": ("MAX_MODEL_MESHES", 500),
        "primitives": ("MAX_MODEL_PRIMITIVES", 2000),
        "accessors": ("MAX_MODEL_ACCESSORS", 5000),
        "accessor_elements": ("MAX_MODEL_ACCESSOR_ELEMENTS", 50_000_000),
        "materials": ("MAX_MODEL_MATERIALS", 1000),
        "textures": ("MAX_MODEL_TEXTURES", 512),
        "images": ("MAX_MODEL_IMAGES", 512),
        "buffer_views": ("MAX_MODEL_BUFFER_VIEWS", 10_000),
        "animations": ("MAX_MODEL_ANIMATIONS", 250),
    }

    def collection(key: str) -> list:
        value = document.get(key, [])
        if not isinstance(value, list):
            raise ValueError(f"Invalid {key} collection")
        return value

    counts = {
        "nodes": len(collection("nodes")),
        "meshes": len(collection("meshes")),
        "accessors": len(collection("accessors")),
        "materials": len(collection("materials")),
        "textures": len(collection("textures")),
        "images": len(collection("images")),
        "buffer_views": len(collection("bufferViews")),
        "animations": len(collection("animations")),
    }
    primitives = 0
    for mesh in collection("meshes"):
        if not isinstance(mesh, dict):
            raise ValueError("Invalid mesh entry")
        mesh_primitives = mesh.get("primitives", [])
        if not isinstance(mesh_primitives, list):
            raise ValueError("Invalid mesh primitives")
        primitives += len(mesh_primitives)
        for primitive in mesh_primitives:
            if not isinstance(primitive, dict):
                raise ValueError("Invalid mesh primitive")
    counts["primitives"] = primitives

    accessor_elements = 0
    for accessor in collection("accessors"):
        if not isinstance(accessor, dict):
            raise ValueError("Invalid accessor entry")
        count = accessor.get("count")
        if type(count) is not int or count < 0:
            raise ValueError("Invalid accessor count")
        accessor_elements += count
    counts["accessor_elements"] = accessor_elements

    for budget, (environment_name, default) in limits.items():
        try:
            maximum = int(os.getenv(environment_name, str(default)))
        except ValueError:
            raise HTTPException(500, f"Configuração inválida: {environment_name}")
        if maximum < 1:
            raise HTTPException(500, f"Configuração inválida: {environment_name}")
        if counts[budget] > maximum:
            raise HTTPException(413, f"Modelo excede o limite estrutural: {budget}")


def _validate_glb_file(path: str, total: int, header: bytes) -> None:
    """Validate GLB v2 container structure and reject external resource URIs."""
    if total < 20 or header[:4] != b"glTF":
        raise HTTPException(422, "Arquivo não possui assinatura GLB válida")
    version = int.from_bytes(header[4:8], "little")
    declared_length = int.from_bytes(header[8:12], "little")
    json_length = int.from_bytes(header[12:16], "little")
    if version != 2 or declared_length != total:
        raise HTTPException(422, "Cabeçalho GLB inválido")

    try:
        with open(path, "rb") as glb_file:
            glb_file.seek(12)
            chunk_header = glb_file.read(8)
            if len(chunk_header) != 8:
                raise ValueError("Missing JSON chunk header")
            json_length = int.from_bytes(chunk_header[:4], "little")
            if (
                chunk_header[4:8] != b"JSON"
                or json_length < 2
                or json_length % 4 != 0
                or json_length > min(total - 20, 8 * 1024 * 1024)
            ):
                raise ValueError("Invalid JSON chunk")
            document = json.loads(glb_file.read(json_length).decode("utf-8"))
            if not isinstance(document, dict) or not isinstance(document.get("asset"), dict):
                raise ValueError("Invalid glTF root")
            if document["asset"].get("version") != "2.0":
                raise ValueError("Unsupported glTF asset version")

            def contains_uri(value: Any) -> bool:
                if isinstance(value, dict):
                    return "uri" in value or any(contains_uri(item) for item in value.values())
                if isinstance(value, list):
                    return any(contains_uri(item) for item in value)
                return False

            if contains_uri(document):
                raise ValueError("External resource URIs are not allowed")
            _validate_glb_complexity(document)

            offset = 20 + json_length
            binary_length = None
            while offset < total:
                glb_file.seek(offset)
                chunk = glb_file.read(8)
                if len(chunk) != 8:
                    raise ValueError("Incomplete GLB chunk header")
                chunk_length = int.from_bytes(chunk[:4], "little")
                chunk_type = chunk[4:8]
                if chunk_length % 4 != 0 or offset + 8 + chunk_length > total:
                    raise ValueError("Invalid GLB chunk length")
                if chunk_type == b"BIN\x00":
                    if binary_length is not None:
                        raise ValueError("Multiple GLB binary chunks")
                    binary_length = chunk_length
                offset += 8 + chunk_length
            if offset != total:
                raise ValueError("Invalid GLB chunk boundaries")

            buffers = document.get("buffers", [])
            if not isinstance(buffers, list):
                raise ValueError("Invalid buffers collection")
            if buffers:
                if len(buffers) != 1 or binary_length is None:
                    raise ValueError("GLB must contain one embedded buffer")
                byte_length = buffers[0].get("byteLength") if isinstance(buffers[0], dict) else None
                if (
                    type(byte_length) is not int
                    or byte_length <= 0
                    or byte_length > binary_length
                    or binary_length - byte_length > 3
                ):
                    raise ValueError("Invalid embedded buffer length")
            elif binary_length is not None:
                raise ValueError("Unexpected GLB binary chunk")

            logical_buffer_length = buffers[0]["byteLength"] if buffers else 0
            buffer_views = document.get("bufferViews", [])
            if not isinstance(buffer_views, list):
                raise ValueError("Invalid bufferViews collection")
            for buffer_view in buffer_views:
                if not isinstance(buffer_view, dict):
                    raise ValueError("Invalid bufferView entry")
                buffer_index = buffer_view.get("buffer", 0)
                byte_offset = buffer_view.get("byteOffset", 0)
                byte_length = buffer_view.get("byteLength")
                if (
                    type(buffer_index) is not int
                    or buffer_index != 0
                    or type(byte_offset) is not int
                    or byte_offset < 0
                    or type(byte_length) is not int
                    or byte_length <= 0
                    or byte_offset + byte_length > logical_buffer_length
                ):
                    raise ValueError("Invalid bufferView range")
                byte_stride = buffer_view.get("byteStride")
                if byte_stride is not None and (
                    type(byte_stride) is not int
                    or byte_stride < 4
                    or byte_stride > 252
                    or byte_stride % 4 != 0
                ):
                    raise ValueError("Invalid bufferView byteStride")

            accessors = document.get("accessors", [])
            if not isinstance(accessors, list):
                raise ValueError("Invalid accessors collection")
            for accessor in accessors:
                if not isinstance(accessor, dict):
                    raise ValueError("Invalid accessor entry")
                buffer_view_index = accessor.get("bufferView")
                accessor_offset = accessor.get("byteOffset", 0)
                accessor_count = accessor.get("count")
                component_type = accessor.get("componentType")
                accessor_type = accessor.get("type")
                if (
                    buffer_view_index is not None
                    and (
                        type(buffer_view_index) is not int
                        or buffer_view_index < 0
                        or buffer_view_index >= len(buffer_views)
                    )
                ):
                    raise ValueError("Invalid accessor bufferView reference")
                if type(accessor_offset) is not int or accessor_offset < 0:
                    raise ValueError("Invalid accessor byteOffset")
                if type(accessor_count) is not int or accessor_count < 1:
                    raise ValueError("Invalid accessor count")
                if component_type not in {5120, 5121, 5122, 5123, 5125, 5126}:
                    raise ValueError("Invalid accessor componentType")
                if accessor_type not in {"SCALAR", "VEC2", "VEC3", "VEC4", "MAT2", "MAT3", "MAT4"}:
                    raise ValueError("Invalid accessor type")

                # Verify the accessor's complete byte range inside its bufferView.
                # Matrix columns with 1- or 2-byte components are padded to 4-byte boundaries.
                if buffer_view_index is not None:
                    component_sizes = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
                    component_size = component_sizes[component_type]
                    if accessor_type == "SCALAR":
                        element_size = component_size
                    elif accessor_type.startswith("VEC"):
                        element_size = component_size * int(accessor_type[-1])
                    else:
                        dimension = int(accessor_type[-1])
                        column_size = component_size * dimension
                        if component_size < 4:
                            column_size = (column_size + 3) // 4 * 4
                        element_size = column_size * dimension

                    buffer_view = buffer_views[buffer_view_index]
                    view_offset = buffer_view.get("byteOffset", 0)
                    view_length = buffer_view["byteLength"]
                    stride = buffer_view.get("byteStride", element_size)
                    matrix_alignment_invalid = (
                        accessor_type.startswith("MAT")
                        and component_size < 4
                        and (view_offset + accessor_offset) % 4 != 0
                    )
                    if (
                        (view_offset + accessor_offset) % component_size != 0
                        or accessor_offset % component_size != 0
                        or matrix_alignment_invalid
                        or stride < element_size
                        or stride % component_size != 0
                    ):
                        raise ValueError("Invalid accessor alignment or stride")
                    required_length = (accessor_count - 1) * stride + element_size
                    if accessor_offset + required_length > view_length:
                        raise ValueError("Accessor data exceeds bufferView range")
    except (OSError, UnicodeDecodeError, json.JSONDecodeError, AttributeError, TypeError, ValueError):
        raise HTTPException(422, "Estrutura interna do GLB inválida")

def _storage_for_request(request: Request):
    configured = getattr(request.app.state, "object_storage", None)
    if configured is not None:
        return configured
    namespace = os.getenv("OCI_STORAGE_NAMESPACE", "").strip()
    ingest_bucket = os.getenv("OCI_INGEST_BUCKET", "").strip()
    public_bucket = os.getenv("OCI_PUBLIC_BUCKET", "").strip()
    region = os.getenv("OCI_REGION", "").strip()
    if not all((namespace, ingest_bucket, public_bucket, region)) or ingest_bucket == public_bucket:
        raise HTTPException(503, "Buckets OCI privados e públicos ainda não configurados")
    from .storage import OciObjectStorage
    try:
        return OciObjectStorage.from_instance_principal(
            namespace=namespace,
            ingest_bucket=ingest_bucket,
            public_bucket=public_bucket,
            region=region,
        )
    except Exception:
        logger.exception("Could not initialize OCI object storage")
        raise HTTPException(503, "Não foi possível inicializar o armazenamento")


def _project_media_schema_ready(db: Session) -> bool:
    try:
        db.query(models.ProjectMedia.id).limit(0).all()
        return True
    except SQLAlchemyError as exc:
        db.rollback()
        original = getattr(exc, "orig", None)
        sqlstate = getattr(original, "sqlstate", None) or getattr(original, "pgcode", None)
        if sqlstate == "42P01" or "no such table" in str(exc).lower():
            return False
        raise HTTPException(503, "Não foi possível verificar o schema da biblioteca de mídia.") from exc


def _project_media_storage_for_request(request: Request):
    configured = getattr(request.app.state, "project_media_storage", None)
    if configured is not None:
        return configured
    configured = getattr(request.app.state, "object_storage", None)
    if configured is not None:
        return configured
    if os.getenv("VERCEL") == "1":
        try:
            from .vercel_blob_storage import VercelBlobStorage
            return VercelBlobStorage()
        except Exception:
            logger.exception("Could not initialize Vercel Blob project-media storage")
            raise HTTPException(503, "Stores Vercel Blob privados e públicos não configurados")
    return _storage_for_request(request)


def _project_media_total_bytes(db: Session) -> int:
    private_bytes = db.query(func.coalesce(func.sum(models.ProjectMedia.size_bytes), 0)).scalar() or 0
    public_bytes = db.query(func.coalesce(func.sum(models.ProjectMedia.size_bytes), 0)).filter(
        models.ProjectMedia.status == "published"
    ).scalar() or 0
    return int(private_bytes) + int(public_bytes)


def _public_object_url(object_key: str) -> str:
    base = os.getenv("OCI_PUBLIC_BASE_URL", "").strip().rstrip("/")
    if not base.startswith("https://"):
        raise HTTPException(503, "URL pública do armazenamento não configurada")
    return f"{base}/{quote(object_key, safe='/')}"


@app.post(
    "/api/v1/admin/models/{asset_id}/versions",
    response_model=schemas.ModelAssetVersionOut,
    dependencies=[Depends(current_admin)],
)
def create_model_version(
    asset_id: int,
    payload: schemas.ModelAssetVersionCreate,
    request: Request,
    db: Session = Depends(get_db),
):
    if os.getenv("VERCEL") == "1":
        raise HTTPException(409, "Use a biblioteca de arquivos do projeto para cadastrar GLB.")
    asset = (
        db.query(models.ModelAsset)
        .filter_by(id=asset_id)
        .with_for_update()
        .first()
    )
    if not asset:
        raise HTTPException(404, "Modelo não encontrado")
    latest = db.query(func.max(models.ModelAssetVersion.version_number)).filter_by(
        model_asset_id=asset_id
    ).scalar() or 0
    item = models.ModelAssetVersion(
        model_asset_id=asset_id,
        version_number=latest + 1,
        storage_key=f"models/{asset.slug}/{uuid.uuid4().hex}.glb",
        file_url="",
        thumbnail_url=asset.thumbnail_url or "",
        format=payload.format,
        processing_status="pending",
        is_active=False,
    )
    db.add(item)
    try:
        db.flush()
        _audit_mutation(db, request, "model.version.create", "model_asset_version", item.id)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Conflito ao criar versão; tente novamente")
    db.refresh(item)
    return item


@app.put(
    "/api/v1/admin/models/{asset_id}/versions/{version_id}/upload",
    response_model=schemas.ModelAssetVersionOut,
    dependencies=[Depends(current_admin)],
)
async def upload_model_version(
    asset_id: int,
    version_id: int,
    request: Request,
    response: Response,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _rate_limit: None = Depends(rate_limit("admin-model-upload", 10, 3600)),
):
    if os.getenv("VERCEL") == "1":
        raise HTTPException(409, "O versionamento legado OCI está desabilitado na Vercel; use a biblioteca de arquivos do projeto.")
    version = (
        db.query(models.ModelAssetVersion)
        .filter_by(id=version_id, model_asset_id=asset_id)
        .with_for_update()
        .first()
    )
    if not version:
        raise HTTPException(404, "Versão não encontrada")
    # Keep the row locked until the object is verified and the DB commit finishes.
    # This prevents concurrent requests from overwriting the same immutable object key.
    if version.processing_status == "ready" or version.is_active:
        raise HTTPException(409, "Versões prontas são imutáveis; crie uma nova versão")
    if version.format != "glb":
        raise HTTPException(422, "Somente GLB é aceito neste fluxo inicial")

    try:
        max_bytes = int(os.getenv("MAX_MODEL_UPLOAD_BYTES", str(100 * 1024 * 1024)))
    except ValueError:
        raise HTTPException(500, "Limite de upload inválido")
    if max_bytes < 20:
        raise HTTPException(500, "Limite de upload inválido")
    digest = hashlib.sha256()
    total = 0
    temp_path = None
    storage = None
    object_uploaded = False
    database_commit_started = False
    try:
        with tempfile.NamedTemporaryFile(prefix="portfolio-model-", suffix=".glb", delete=False) as temp:
            temp_path = temp.name
            header = b""
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                total += len(chunk)
                if total > max_bytes:
                    raise HTTPException(413, "Modelo excede o limite de upload")
                if len(header) < 20:
                    header += chunk[: 20 - len(header)]
                digest.update(chunk)
                temp.write(chunk)
        _validate_glb_file(temp_path, total, header)

        storage = _storage_for_request(request)
        from .storage import ObjectStorageError
        try:
            await run_in_threadpool(
                storage.upload_file,
                version.storage_key,
                temp_path,
                "model/gltf-binary",
            )
            object_uploaded = True
            metadata = await run_in_threadpool(storage.head_object, version.storage_key)
        except ObjectStorageError:
            raise HTTPException(502, "Falha no armazenamento do modelo")
        if metadata.get("content_length") != total:
            # The outer exception handler performs the single best-effort cleanup.
            raise HTTPException(502, "Tamanho do objeto armazenado não confere")

        # The object remains private in the ingest bucket until explicit activation.
        version.file_url = ""
        version.size_bytes = total
        version.checksum_sha256 = digest.hexdigest()
        version.processing_status = "ready"
        _audit_mutation(db, request, "model.version.upload", "model_asset_version", version.id)
        # A dropped connection during/after COMMIT has an ambiguous outcome. Do not
        # delete the uploaded bytes once the database may have committed their reference.
        database_commit_started = True
        db.commit()
        db.refresh(version)
        return version
    except HTTPException:
        db.rollback()
        if object_uploaded and storage is not None and not database_commit_started:
            try:
                await run_in_threadpool(storage.delete_object, version.storage_key)
            except Exception:
                pass
        raise
    except Exception:
        logger.exception("Model version upload failed (asset_id=%s, version_id=%s)", asset_id, version_id)
        db.rollback()
        if object_uploaded and storage is not None and not database_commit_started:
            try:
                await run_in_threadpool(storage.delete_object, version.storage_key)
            except Exception:
                logger.exception("Failed to clean up uploaded object (asset_id=%s, version_id=%s)", asset_id, version_id)
        raise HTTPException(500, "Não foi possível processar o upload")
    finally:
        await file.close()
        if temp_path and os.path.exists(temp_path):
            os.unlink(temp_path)


@app.post(
    "/api/v1/admin/models/{asset_id}/versions/{version_id}/activate",
    response_model=schemas.ModelAssetVersionOut,
    dependencies=[Depends(current_admin)],
)
def activate_model_version(
    asset_id: int,
    version_id: int,
    request: Request,
    db: Session = Depends(get_db),
):
    if os.getenv("VERCEL") == "1":
        raise HTTPException(409, "O versionamento legado OCI está desabilitado na Vercel; publique o GLB pela biblioteca de arquivos do projeto.")
    asset = (
        db.query(models.ModelAsset)
        .filter_by(id=asset_id)
        .with_for_update()
        .first()
    )
    if not asset:
        raise HTTPException(404, "Modelo não encontrado")
    version = db.query(models.ModelAssetVersion).filter_by(
        id=version_id, model_asset_id=asset_id
    ).first()
    if not version:
        raise HTTPException(404, "Versão não encontrada")
    if version.processing_status != "ready":
        raise HTTPException(409, "Somente versões processadas e prontas podem ser ativadas")
    if version.size_bytes is None or not version.checksum_sha256:
        raise HTTPException(409, "Versão sem metadados íntegros de upload")

    storage = _storage_for_request(request)
    public_url = _public_object_url(version.storage_key)
    published = False
    database_commit_started = False
    try:
        metadata = storage.publish_object(version.storage_key, version.storage_key)
        published = True
        if (
            metadata.get("content_length") != version.size_bytes
            or metadata.get("sha256") != version.checksum_sha256
        ):
            raise HTTPException(502, "Integridade do objeto publicado não confere")

        db.query(models.ModelAssetVersion).filter_by(
            model_asset_id=asset_id, is_active=True
        ).update({"is_active": False}, synchronize_session=False)
        version.file_url = public_url
        version.is_active = True
        asset.file_url = public_url
        asset.thumbnail_url = version.thumbnail_url
        asset.format = version.format
        asset.size_bytes = version.size_bytes
        asset.checksum_sha256 = version.checksum_sha256
        asset.processing_status = "ready"
        _audit_mutation(db, request, "model.version.activate", "model_asset_version", version.id)
        # Once COMMIT begins, its outcome can be ambiguous if the connection drops.
        # Keep the public object rather than risk deleting bytes already referenced by DB.
        database_commit_started = True
        db.commit()
        db.refresh(version)
        return version
    except HTTPException:
        db.rollback()
        if published and not database_commit_started:
            try:
                storage.delete_published_object(version.storage_key)
            except Exception:
                logger.exception("Failed to remove uncommitted public model object (asset_id=%s, version_id=%s)", asset_id, version_id)
        raise
    except Exception:
        logger.exception("Model version publication failed (asset_id=%s, version_id=%s)", asset_id, version_id)
        db.rollback()
        if published and not database_commit_started:
            try:
                storage.delete_published_object(version.storage_key)
            except Exception:
                logger.exception("Failed to remove uncommitted public model object (asset_id=%s, version_id=%s)", asset_id, version_id)
        raise HTTPException(502, "Não foi possível publicar a versão do modelo")




@app.get("/", include_in_schema=False)
def admin_home():
    """Send the dashboard hostname root to the private admin interface."""
    return RedirectResponse(url="/admin/", status_code=307)

# The Vercel admin project is SSO-protected as a whole. Serving the dashboard
# from this same FastAPI origin keeps UI and authenticated API requests same-origin.
# Public portfolio deployments use a different project/root and never import this app.
# Prefer the canonical admin-ui directory at the backend root. Vercel's
# function bundle includes this directory via vercel.json; the in-package
# admin_ui directory is a legacy copy and may lag behind the current interface.
# Keep it only as a fallback for environments that do not provide admin-ui.
_admin_ui_candidates = (
    Path(__file__).resolve().parent.parent / "admin-ui",
    Path(__file__).resolve().parent / "admin_ui",
)
_admin_ui_dir = next((candidate for candidate in _admin_ui_candidates if candidate.is_dir()), None)
if _admin_ui_dir is None:
    logger.error("Private admin UI assets are missing from the deployment bundle")
else:
    def _admin_ui_upload_mode() -> str:
        if os.getenv("VERCEL") == "1":
            return "vercel-blob" if (
                os.getenv("BLOB_READ_WRITE_TOKEN", "").strip()
                and os.getenv("PUBLIC_BLOB_READ_WRITE_TOKEN", "").strip()
            ) else "disabled"
        namespace = os.getenv("OCI_STORAGE_NAMESPACE", "").strip()
        ingest_bucket = os.getenv("OCI_INGEST_BUCKET", "").strip()
        public_bucket = os.getenv("OCI_PUBLIC_BUCKET", "").strip()
        region = os.getenv("OCI_REGION", "").strip()
        public_base_url = os.getenv("OCI_PUBLIC_BASE_URL", "").strip()
        return "oci" if (
            namespace and ingest_bucket and public_bucket
            and ingest_bucket != public_bucket and region
            and public_base_url.startswith("https://")
        ) else "disabled"

    def _admin_ui_model_upload_enabled() -> bool:
        return os.getenv("VERCEL") != "1" and _admin_ui_upload_mode() == "oci"

    def _admin_ui_upload_enabled() -> bool:
        """Legacy OCI upload gate retained for compatibility with private deployments."""
        if os.getenv("VERCEL") == "1":
            return False
        return _admin_ui_upload_mode() == "oci"

    @app.get("/admin/config.js", include_in_schema=False)
    def admin_ui_config(db: Session = Depends(get_db)):
        upload_mode = _admin_ui_upload_mode()
        if upload_mode == "vercel-blob" and not _project_media_schema_ready(db):
            upload_mode = "disabled"
        upload_enabled = upload_mode in {"vercel-blob", "oci"}
        model_upload_enabled = _admin_ui_model_upload_enabled()
        config = (
            "window.LV_ADMIN_API_BASE_URL = window.location.origin;\n"
            f"window.LV_ADMIN_UPLOAD_MODE = {json.dumps(upload_mode)};\n"
            f"window.LV_ADMIN_UPLOAD_ENABLED = {str(upload_enabled).lower()};\n"
            f"window.LV_ADMIN_MODEL_UPLOAD_ENABLED = {str(model_upload_enabled).lower()};\n"
        )
        return Response(
            content=config,
            media_type="application/javascript",
            headers={"Cache-Control": "no-store"},
        )

    app.mount("/admin", StaticFiles(directory=str(_admin_ui_dir), html=True), name="private-admin-ui")
