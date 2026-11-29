from slowapi import Limiter
from slowapi.util import get_remote_address

from .core import settings

# Local development can use in-memory storage. Production must use shared Redis.
limiter = Limiter(
    key_func=get_remote_address,
    storage_uri=settings.rate_limit_storage_uri,
    headers_enabled=True,
)
