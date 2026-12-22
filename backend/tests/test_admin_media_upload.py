import pytest
from fastapi import HTTPException



@pytest.mark.parametrize(
    ("header", "expected"),
    [
        (b"\xff\xd8\xff\xe0\x00\x10JFIF", ("image/jpeg", ".jpg")),
        (b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR", ("image/png", ".png")),
        (b"RIFF\x00\x00\x00\x00WEBPVP8 ", ("image/webp", ".webp")),
        (b"\x00\x00\x00\x18ftypavif", ("image/avif", ".avif")),
        (b"\x00\x00\x00\x18ftypavis", ("image/avif", ".avif")),
    ],
)
def test_detects_supported_image_formats_from_file_signatures(header, expected):
    from app.admin_main import _detect_project_image
    assert _detect_project_image(header) == expected


@pytest.mark.parametrize(
    "header",
    [
        b"",
        b"image/png",
        b"<svg xmlns='http://www.w3.org/2000/svg'></svg>",
        b"\x89PNGnot-a-valid-signature",
        b"RIFF1234WAVE",
        b"\x00\x00\x00\x18ftypmp42",
    ],
)
def test_rejects_unsupported_or_spoofed_image_signatures(header):
    from app.admin_main import _detect_project_image
    with pytest.raises(HTTPException) as error:
        _detect_project_image(header)
    assert error.value.status_code == 415


def test_upload_controls_stay_disabled_on_vercel(monkeypatch):
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("OCI_STORAGE_NAMESPACE", "namespace")
    monkeypatch.setenv("OCI_INGEST_BUCKET", "private")
    monkeypatch.setenv("OCI_PUBLIC_BUCKET", "public")
    monkeypatch.setenv("OCI_REGION", "sa-saopaulo-1")
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://cdn.example.test")
    from app.admin_main import _admin_ui_upload_enabled
    assert _admin_ui_upload_enabled() is False


def test_upload_controls_require_complete_durable_oci_configuration(monkeypatch):
    monkeypatch.delenv("VERCEL", raising=False)
    for name in (
        "OCI_STORAGE_NAMESPACE",
        "OCI_INGEST_BUCKET",
        "OCI_PUBLIC_BUCKET",
        "OCI_REGION",
        "OCI_PUBLIC_BASE_URL",
    ):
        monkeypatch.delenv(name, raising=False)
    from app.admin_main import _admin_ui_upload_enabled
    assert _admin_ui_upload_enabled() is False

    monkeypatch.setenv("OCI_STORAGE_NAMESPACE", "namespace")
    monkeypatch.setenv("OCI_INGEST_BUCKET", "private")
    monkeypatch.setenv("OCI_PUBLIC_BUCKET", "private")
    monkeypatch.setenv("OCI_REGION", "sa-saopaulo-1")
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://cdn.example.test")
    assert _admin_ui_upload_enabled() is False

    monkeypatch.setenv("OCI_PUBLIC_BUCKET", "public")
    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "http://cdn.example.test")
    assert _admin_ui_upload_enabled() is False

    monkeypatch.setenv("OCI_PUBLIC_BASE_URL", "https://cdn.example.test")
    from app.admin_main import _admin_ui_upload_enabled
    assert _admin_ui_upload_enabled() is True
