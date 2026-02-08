"""Upload API endpoints."""
import math
from typing import List, Optional

from fastapi import APIRouter, File, HTTPException, Query, UploadFile, status
from sqlalchemy import func, select

from app.api.deps import CurrentUser, DbSession
from app.models.client import Client
from app.models.upload import Upload
from app.models.validation_result import ValidationResult
from app.schemas.upload import UploadListResponse, UploadResponse
from app.schemas.validation import ValidationReportResponse, ValidationResultResponse
from app.services.file_validator import FileValidator

router = APIRouter(prefix="/api/uploads", tags=["Uploads"])

ALLOWED_EXTENSIONS = {"csv", "xlsx", "xls"}


def get_file_extension(filename: str) -> str:
    """Extract file extension from filename."""
    if "." not in filename:
        return ""
    return filename.rsplit(".", 1)[1].lower()


@router.post("", response_model=UploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_file(
    client_id: int,
    db: DbSession,
    current_user: CurrentUser,
    file: UploadFile = File(...),
) -> UploadResponse:
    """
    Upload an inventory file for validation.
    
    The file will be validated against business rules:
    - Required columns check
    - Police hold items detection
    - Missing items detection
    - Cost vs price validation
    
    Requires authentication.
    """
    # Validate client exists
    client_result = await db.execute(select(Client).where(Client.id == client_id))
    client = client_result.scalar_one_or_none()
    
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found",
        )
    
    # Validate file extension
    file_ext = get_file_extension(file.filename)
    if file_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type. Allowed types: {', '.join(ALLOWED_EXTENSIONS)}",
        )
    
    # Read file content
    file_content = await file.read()
    
    # Create upload record
    upload = Upload(
        client_id=client_id,
        filename=file.filename,
        file_type=file_ext,
        status="pending",
    )
    db.add(upload)
    await db.flush()
    
    # Run validations
    validator = FileValidator(file_content, file_ext)
    validation_results = validator.run_all_validations()
    
    # Store validation results
    all_passed = True
    passed_count = 0
    failed_count = 0
    
    for rule_name, passed, details in validation_results:
        result = ValidationResult(
            upload_id=upload.id,
            rule_name=rule_name,
            passed=passed,
            details=details,
        )
        db.add(result)
        
        if passed:
            passed_count += 1
        else:
            failed_count += 1
            all_passed = False
    
    # Update upload with results
    upload.status = "passed" if all_passed else "failed"
    upload.row_count = validator.get_row_count()
    upload.validation_summary = {
        "total_rules": len(validation_results),
        "passed": passed_count,
        "failed": failed_count,
        "overall_passed": all_passed,
    }
    
    await db.flush()
    await db.refresh(upload)
    
    return UploadResponse(
        id=upload.id,
        client_id=upload.client_id,
        client_name=client.name,
        filename=upload.filename,
        file_type=upload.file_type,
        status=upload.status,
        uploaded_at=upload.uploaded_at,
        row_count=upload.row_count,
        validation_summary=upload.validation_summary,
    )


@router.get("", response_model=UploadListResponse)
async def list_uploads(
    db: DbSession,
    current_user: CurrentUser,
    client_id: Optional[int] = Query(None, description="Filter by client ID"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(10, ge=1, le=100, description="Items per page"),
) -> UploadListResponse:
    """
    List all uploads with optional client filtering.
    
    Supports pagination and filtering by client.
    Requires authentication.
    """
    # Build base query
    base_query = select(Upload, Client.name.label("client_name")).join(
        Client, Upload.client_id == Client.id
    )
    count_query = select(func.count(Upload.id))
    
    # Apply client filter
    if client_id is not None:
        base_query = base_query.where(Upload.client_id == client_id)
        count_query = count_query.where(Upload.client_id == client_id)
    
    # Get total count
    total_result = await db.execute(count_query)
    total = total_result.scalar()
    
    # Apply pagination
    offset = (page - 1) * page_size
    query = base_query.order_by(Upload.uploaded_at.desc()).offset(offset).limit(page_size)
    
    result = await db.execute(query)
    rows = result.all()
    
    items = []
    for row in rows:
        upload = row[0]
        client_name = row[1]
        items.append(
            UploadResponse(
                id=upload.id,
                client_id=upload.client_id,
                client_name=client_name,
                filename=upload.filename,
                file_type=upload.file_type,
                status=upload.status,
                uploaded_at=upload.uploaded_at,
                row_count=upload.row_count,
                validation_summary=upload.validation_summary,
            )
        )
    
    total_pages = math.ceil(total / page_size) if total > 0 else 1
    
    return UploadListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/{upload_id}", response_model=ValidationReportResponse)
async def get_upload_report(
    upload_id: int,
    db: DbSession,
    current_user: CurrentUser,
) -> ValidationReportResponse:
    """
    Get detailed validation report for a specific upload.
    
    Returns all validation results with their details.
    Requires authentication.
    """
    # Get upload with client
    result = await db.execute(
        select(Upload, Client.name.label("client_name"))
        .join(Client, Upload.client_id == Client.id)
        .where(Upload.id == upload_id)
    )
    row = result.first()
    
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Upload not found",
        )
    
    upload = row[0]
    client_name = row[1]
    
    # Get validation results
    results_query = await db.execute(
        select(ValidationResult)
        .where(ValidationResult.upload_id == upload_id)
        .order_by(ValidationResult.id)
    )
    validation_results = results_query.scalars().all()
    
    passed_count = sum(1 for r in validation_results if r.passed)
    failed_count = len(validation_results) - passed_count
    
    return ValidationReportResponse(
        upload_id=upload.id,
        filename=upload.filename,
        client_name=client_name,
        uploaded_at=upload.uploaded_at,
        status=upload.status,
        row_count=upload.row_count,
        overall_passed=upload.status == "passed",
        total_rules=len(validation_results),
        passed_rules=passed_count,
        failed_rules=failed_count,
        results=[
            ValidationResultResponse(
                id=r.id,
                rule_name=r.rule_name,
                passed=r.passed,
                details=r.details,
                created_at=r.created_at,
            )
            for r in validation_results
        ],
    )


@router.delete("/{upload_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_upload(
    upload_id: int,
    db: DbSession,
    current_user: CurrentUser,
) -> None:
    """
    Delete an upload and its validation results.
    
    Requires authentication.
    """
    result = await db.execute(select(Upload).where(Upload.id == upload_id))
    upload = result.scalar_one_or_none()
    
    if not upload:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Upload not found",
        )
    
    await db.delete(upload)
