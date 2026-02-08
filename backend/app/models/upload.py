"""Upload model for tracking file uploads."""
from datetime import datetime
from typing import TYPE_CHECKING, Any, Dict, List, Optional

from sqlalchemy import DateTime, ForeignKey, Integer, JSON, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.client import Client
    from app.models.validation_result import ValidationResult


class Upload(Base):
    """Upload record for tracking inventory file uploads."""
    
    __tablename__ = "uploads"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    client_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("clients.id"), nullable=False, index=True
    )
    filename: Mapped[str] = mapped_column(String(255), nullable=False)
    file_type: Mapped[str] = mapped_column(String(50), nullable=False)  # csv, xlsx
    status: Mapped[str] = mapped_column(
        String(50), nullable=False, default="pending"
    )  # pending, passed, failed
    uploaded_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    row_count: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    validation_summary: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)
    
    # Relationships
    client: Mapped["Client"] = relationship("Client", back_populates="uploads")
    validation_results: Mapped[List["ValidationResult"]] = relationship(
        "ValidationResult", back_populates="upload", cascade="all, delete-orphan"
    )
    
    def __repr__(self) -> str:
        return f"<Upload(id={self.id}, filename={self.filename}, status={self.status})>"
