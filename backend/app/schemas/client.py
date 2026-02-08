"""Client-related Pydantic schemas."""
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class ClientBase(BaseModel):
    """Base client schema."""
    name: str = Field(..., min_length=1, max_length=255)


class ClientCreate(ClientBase):
    """Schema for creating a client."""
    pass


class ClientUpdate(BaseModel):
    """Schema for updating a client."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)


class ClientResponse(ClientBase):
    """Schema for client response."""
    id: int
    created_at: datetime
    updated_at: datetime
    upload_count: int = 0
    
    model_config = {"from_attributes": True}
