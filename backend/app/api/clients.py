"""Client API endpoints."""
from typing import List

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import func, select

from app.api.deps import CurrentUser, DbSession
from app.models.client import Client
from app.models.upload import Upload
from app.schemas.client import ClientCreate, ClientResponse, ClientUpdate

router = APIRouter(prefix="/api/clients", tags=["Clients"])


@router.get("", response_model=List[ClientResponse])
async def list_clients(
    db: DbSession,
    current_user: CurrentUser,
) -> List[ClientResponse]:
    """
    List all clients with their upload counts.
    
    Requires authentication.
    """
    # Query clients with upload count
    stmt = (
        select(
            Client,
            func.count(Upload.id).label("upload_count"),
        )
        .outerjoin(Upload, Client.id == Upload.client_id)
        .group_by(Client.id)
        .order_by(Client.name)
    )
    
    result = await db.execute(stmt)
    rows = result.all()
    
    clients = []
    for row in rows:
        client = row[0]
        upload_count = row[1]
        client_response = ClientResponse(
            id=client.id,
            name=client.name,
            created_at=client.created_at,
            updated_at=client.updated_at,
            upload_count=upload_count,
        )
        clients.append(client_response)
    
    return clients


@router.post("", response_model=ClientResponse, status_code=status.HTTP_201_CREATED)
async def create_client(
    client_data: ClientCreate,
    db: DbSession,
    current_user: CurrentUser,
) -> ClientResponse:
    """
    Create a new client.
    
    Requires authentication.
    """
    # Check if client name already exists
    existing = await db.execute(
        select(Client).where(Client.name == client_data.name)
    )
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Client with this name already exists",
        )
    
    client = Client(name=client_data.name)
    db.add(client)
    await db.flush()
    await db.refresh(client)
    
    return ClientResponse(
        id=client.id,
        name=client.name,
        created_at=client.created_at,
        updated_at=client.updated_at,
        upload_count=0,
    )


@router.get("/{client_id}", response_model=ClientResponse)
async def get_client(
    client_id: int,
    db: DbSession,
    current_user: CurrentUser,
) -> ClientResponse:
    """
    Get a specific client by ID.
    
    Requires authentication.
    """
    stmt = (
        select(
            Client,
            func.count(Upload.id).label("upload_count"),
        )
        .outerjoin(Upload, Client.id == Upload.client_id)
        .where(Client.id == client_id)
        .group_by(Client.id)
    )
    
    result = await db.execute(stmt)
    row = result.first()
    
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found",
        )
    
    client = row[0]
    upload_count = row[1]
    
    return ClientResponse(
        id=client.id,
        name=client.name,
        created_at=client.created_at,
        updated_at=client.updated_at,
        upload_count=upload_count,
    )


@router.patch("/{client_id}", response_model=ClientResponse)
async def update_client(
    client_id: int,
    client_data: ClientUpdate,
    db: DbSession,
    current_user: CurrentUser,
) -> ClientResponse:
    """
    Update a client.
    
    Requires authentication.
    """
    result = await db.execute(select(Client).where(Client.id == client_id))
    client = result.scalar_one_or_none()
    
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found",
        )
    
    if client_data.name is not None:
        # Check if new name is unique
        existing = await db.execute(
            select(Client).where(Client.name == client_data.name, Client.id != client_id)
        )
        if existing.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Client with this name already exists",
            )
        client.name = client_data.name
    
    await db.flush()
    await db.refresh(client)
    
    # Get upload count
    count_result = await db.execute(
        select(func.count(Upload.id)).where(Upload.client_id == client_id)
    )
    upload_count = count_result.scalar()
    
    return ClientResponse(
        id=client.id,
        name=client.name,
        created_at=client.created_at,
        updated_at=client.updated_at,
        upload_count=upload_count,
    )


@router.delete("/{client_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_client(
    client_id: int,
    db: DbSession,
    current_user: CurrentUser,
) -> None:
    """
    Delete a client and all associated uploads.
    
    Requires authentication.
    """
    result = await db.execute(select(Client).where(Client.id == client_id))
    client = result.scalar_one_or_none()
    
    if not client:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Client not found",
        )
    
    await db.delete(client)
