"""Dedicated Vercel entrypoint for the private administrative FastAPI app.

Deploy this directory as a separate Vercel project with Root Directory=backend.
Never import this module from the public portfolio project.
"""
from app.admin_main import app
