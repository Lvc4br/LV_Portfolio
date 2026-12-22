import pytest
from fastapi import HTTPException

from app.admin_main import _detect_project_image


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
    with pytest.raises(HTTPException) as error:
        _detect_project_image(header)
    assert error.value.status_code == 415
