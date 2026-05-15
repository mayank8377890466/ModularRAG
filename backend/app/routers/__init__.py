from .ingest import router as ingest_router
from .query import router as query_router
from .manage import router as manage_router

# Alias for easier imports in main.py
from . import ingest, query, manage
