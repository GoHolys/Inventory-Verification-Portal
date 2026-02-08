"""Validation result model for storing validation outcomes."""
from datetime import datetime
from typing import TYPE_CHECKING, Any, Dict, Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, JSON, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

if TYPE_CHECKING:
    from app.models.upload import Upload


class ValidationResult(Base):
    """Validation result for each rule applied to an upload."""
    
    __tablename__ = "validation_results"
    
    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    upload_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("uploads.id", ondelete="CASCADE"), nullable=False, index=True
    )
    rule_name: Mapped[str] = mapped_column(String(100), nullable=False)
    passed: Mapped[bool] = mapped_column(Boolean, nullable=False)
    details: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    
    # Relationships
    upload: Mapped["Upload"] = relationship("Upload", back_populates="validation_results")
    
    def __repr__(self) -> str:
        return f"<ValidationResult(id={self.id}, rule={self.rule_name}, passed={self.passed})>"
