"""Upload-related Pydantic schemas."""
from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class UploadBase(BaseModel):
    """Base upload schema."""
    client_id: int


class UploadCreate(UploadBase):
    """Schema for creating an upload (file will be provided separately)."""
    pass


class UploadResponse(BaseModel):
    """Schema for upload response."""
    id: int
    client_id: int
    client_name: str
    filename: str
    file_type: str
    status: str
    uploaded_at: datetime
    row_count: Optional[int] = None
    validation_summary: Optional[Dict[str, Any]] = None
    
    model_config = {"from_attributes": True}


class UploadListResponse(BaseModel):
    """Schema for paginated upload list."""
    items: List[UploadResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
