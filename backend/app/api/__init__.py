"""API package."""
from app.api.auth import router as auth_router
from app.api.clients import router as clients_router
from app.api.uploads import router as uploads_router

__all__ = ["auth_router", "clients_router", "uploads_router"]
