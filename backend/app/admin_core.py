"""Private administrator runtime settings.

Import this module only from the private Admin API and its local provisioning CLI.
The public API and Alembic migration process must not instantiate admin secrets.
"""
from .core import AdminSettings

admin_settings = AdminSettings()
