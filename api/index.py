"""Vercel serverless entrypoint for the existing public FastAPI application.

The admin API is deliberately not imported or exposed by this entrypoint.
"""
from backend.app.main import app
