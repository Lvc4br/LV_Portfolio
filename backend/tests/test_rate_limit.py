import pytest
from fastapi import HTTPException
from starlette.requests import Request

from app.db import SessionLocal
from app.rate_limit import rate_limit


def make_request(headers):
    return Request({
        "type": "http",
        "method": "POST",
        "path": "/test",
        "headers": [(key.lower().encode(), value.encode()) for key, value in headers.items()],
        "client": ("127.0.0.1", 12345),
        "server": ("testserver", 80),
        "scheme": "http",
        "query_string": b"",
    })


def test_rate_limit_blocks_after_configured_count():
    dependency = rate_limit("unit-test-limit", 2, 60)
    request = make_request({"x-real-ip": "198.51.100.10"})
    with SessionLocal() as db:
        dependency(request, db)
        dependency(request, db)
        with pytest.raises(HTTPException) as error:
            dependency(request, db)
    assert error.value.status_code == 429
    assert "Retry-After" in error.value.headers


def test_vercel_real_ip_takes_precedence_over_forwarded_chain():
    dependency = rate_limit("unit-test-trusted-ip", 1, 60)
    first = make_request({
        "x-real-ip": "198.51.100.20",
        "x-forwarded-for": "203.0.113.99",
    })
    second = make_request({
        "x-real-ip": "198.51.100.20",
        "x-forwarded-for": "203.0.113.100",
    })
    with SessionLocal() as db:
        dependency(first, db)
        with pytest.raises(HTTPException) as error:
            dependency(second, db)
    assert error.value.status_code == 429


def test_rate_limit_uses_vercel_forwarded_for_when_real_ip_is_absent():
    dependency = rate_limit("unit-test-forwarded-ip", 1, 60)
    first = make_request({"x-forwarded-for": "198.51.100.30"})
    second = make_request({"x-forwarded-for": "198.51.100.30"})
    with SessionLocal() as db:
        dependency(first, db)
        with pytest.raises(HTTPException) as error:
            dependency(second, db)
    assert error.value.status_code == 429


def test_rate_limit_falls_back_to_asgi_client_when_proxy_headers_are_absent():
    dependency = rate_limit("unit-test-asgi-client-ip", 1, 60)
    first = make_request({})
    second = make_request({})
    with SessionLocal() as db:
        dependency(first, db)
        with pytest.raises(HTTPException) as error:
            dependency(second, db)
    assert error.value.status_code == 429
