"""
SQLAlchemy 2.0 async database configuration.
"""
import ssl
from typing import AsyncGenerator
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from app.config import get_settings

settings = get_settings()

# SSL context for Aiven PostgreSQL (or other cloud providers)
ssl_context = ssl.create_default_context()
ssl_context.check_hostname = False
ssl_context.verify_mode = ssl.CERT_NONE

# Create async engine with SSL support
connect_args = {}
if "ssl=require" in settings.database_url or "sslmode=require" in settings.database_url:
    connect_args["ssl"] = ssl_context

# Remove ssl param from URL for asyncpg (it uses connect_args instead)
db_url = settings.database_url.replace("?ssl=require", "").replace("&ssl=require", "")

engine = create_async_engine(
    db_url,
    echo=settings.debug,
    future=True,
    connect_args=connect_args,
)

# Create async session factory
async_session_maker = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy models."""
    pass


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency to get database session."""
    async with async_session_maker() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
