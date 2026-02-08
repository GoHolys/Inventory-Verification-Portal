"""Client model for organizing uploads."""
from datetime import datetime
from typing import TYPE_CHECKING, List

from sqlalchemy import DateTime, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.upload import Upload


class Client(Base):
    """Client entity for grouping uploads."""
    
    __tablename__ = "clients"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )
    
    # Relationships
    uploads: Mapped[List["Upload"]] = relationship(
        "Upload", back_populates="client", cascade="all, delete-orphan"
    )
    
    def __repr__(self) -> str:
        return f"<Client(id={self.id}, name={self.name})>"
