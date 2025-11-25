"""
Ideas API endpoints
"""

from fastapi import APIRouter, HTTPException, Depends, status, Query
from typing import List, Optional
from uuid import UUID

from models.schemas import (
    IdeaCreate, IdeaUpdate, IdeaResponse,
    UserResponse, IdeaStatus
)
from api.auth import get_current_user, require_admin
from utils.database import get_db

router = APIRouter()

@router.get("/", response_model=List[IdeaResponse])
async def list_ideas(
    status: Optional[IdeaStatus] = None,
    vertical: Optional[str] = None,
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0),
    user: UserResponse = Depends(get_current_user)
):
    """List all ideas with optional filtering."""
    try:
        db = get_db()
        query = db.table('ideas').select('*, experiments(count)')

        if status:
            query = query.eq('status', status)
        if vertical:
            query = query.eq('vertical', vertical)

        query = query.range(offset, offset + limit - 1)
        result = query.execute()

        # Enhance with performance metrics
        ideas = []
        for idea_data in result.data:
            # Get aggregated metrics from idea_performance view
            perf_result = db.table('idea_performance').select('*').eq('idea_id', idea_data['id']).single().execute()

            idea = IdeaResponse(**idea_data)
            if perf_result.data:
                idea.experiment_count = perf_result.data.get('experiment_count', 0)
                idea.avg_validation_score = perf_result.data.get('avg_validation_score')
                idea.best_score = perf_result.data.get('best_score')

            ideas.append(idea)

        return ideas

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/{idea_id}", response_model=IdeaResponse)
async def get_idea(
    idea_id: UUID,
    user: UserResponse = Depends(get_current_user)
):
    """Get a specific idea by ID."""
    try:
        db = get_db()
        result = db.table('ideas').select('*').eq('id', str(idea_id)).single().execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Idea not found"
            )

        # Get performance metrics
        perf_result = db.table('idea_performance').select('*').eq('idea_id', str(idea_id)).single().execute()

        idea = IdeaResponse(**result.data)
        if perf_result.data:
            idea.experiment_count = perf_result.data.get('experiment_count', 0)
            idea.avg_validation_score = perf_result.data.get('avg_validation_score')
            idea.best_score = perf_result.data.get('best_score')

        return idea

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/", response_model=IdeaResponse)
async def create_idea(
    idea_data: IdeaCreate,
    user: UserResponse = Depends(require_admin)
):
    """Create a new idea (admin only)."""
    try:
        db = get_db()

        idea_dict = idea_data.model_dump()
        idea_dict['created_by'] = str(user.id)

        result = db.table('ideas').insert(idea_dict).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create idea"
            )

        return IdeaResponse(**result.data[0])

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.put("/{idea_id}", response_model=IdeaResponse)
async def update_idea(
    idea_id: UUID,
    idea_update: IdeaUpdate,
    user: UserResponse = Depends(require_admin)
):
    """Update an existing idea (admin only)."""
    try:
        db = get_db()

        # Check if idea exists
        existing = db.table('ideas').select('*').eq('id', str(idea_id)).single().execute()
        if not existing.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Idea not found"
            )

        # Update only provided fields
        update_dict = idea_update.model_dump(exclude_unset=True)
        if not update_dict:
            return IdeaResponse(**existing.data)

        result = db.table('ideas').update(update_dict).eq('id', str(idea_id)).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update idea"
            )

        return IdeaResponse(**result.data[0])

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.delete("/{idea_id}")
async def delete_idea(
    idea_id: UUID,
    user: UserResponse = Depends(require_admin)
):
    """Delete an idea (admin only)."""
    try:
        db = get_db()

        # Check if idea exists
        existing = db.table('ideas').select('*').eq('id', str(idea_id)).single().execute()
        if not existing.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Idea not found"
            )

        # Delete idea (experiments will cascade delete)
        result = db.table('ideas').delete().eq('id', str(idea_id)).execute()

        return {"message": "Idea deleted successfully", "id": str(idea_id)}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )