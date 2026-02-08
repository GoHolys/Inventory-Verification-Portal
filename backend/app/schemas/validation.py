"""Validation-related Pydantic schemas."""
from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel


class ValidationResultResponse(BaseModel):
    """Schema for individual validation result."""
    id: int
    rule_name: str
    passed: bool
    details: Optional[Dict[str, Any]] = None
    created_at: datetime
    
    model_config = {"from_attributes": True}


class ValidationReportResponse(BaseModel):
    """Schema for complete validation report."""
    upload_id: int
    filename: str
    client_name: str
    uploaded_at: datetime
    status: str
    row_count: Optional[int]
    overall_passed: bool
    total_rules: int
    passed_rules: int
    failed_rules: int
    results: List[ValidationResultResponse]
