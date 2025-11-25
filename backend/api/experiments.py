"""
Experiments API endpoints
"""

from fastapi import APIRouter, HTTPException, Depends, status, Query
from typing import List, Optional
from uuid import UUID

from models.schemas import (
    ExperimentCreate, ExperimentUpdate, ExperimentResponse,
    UserResponse, ExperimentStatus, ExperimentChannel,
    LandingPageContent, LeadCreate, LeadResponse
)
from api.auth import get_current_user, require_admin
from utils.database import get_db
from services.scoring import calculate_validation_score

router = APIRouter()

@router.get("/", response_model=List[ExperimentResponse])
async def list_experiments(
    idea_id: Optional[UUID] = None,
    status: Optional[ExperimentStatus] = None,
    channel: Optional[ExperimentChannel] = None,
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0),
    user: UserResponse = Depends(get_current_user)
):
    """List all experiments with optional filtering."""
    try:
        db = get_db()
        query = db.table('experiments').select('*')

        if idea_id:
            query = query.eq('idea_id', str(idea_id))
        if status:
            query = query.eq('status', status)
        if channel:
            query = query.eq('channel', channel)

        query = query.range(offset, offset + limit - 1)
        result = query.execute()

        return [ExperimentResponse(**exp) for exp in result.data]

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/{experiment_id}", response_model=ExperimentResponse)
async def get_experiment(
    experiment_id: UUID,
    user: UserResponse = Depends(get_current_user)
):
    """Get a specific experiment by ID."""
    try:
        db = get_db()
        result = db.table('experiments').select('*').eq('id', str(experiment_id)).single().execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Experiment not found"
            )

        return ExperimentResponse(**result.data)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/{experiment_id}/landing-page", response_model=LandingPageContent)
async def get_landing_page_content(experiment_id: UUID):
    """Get landing page content for public display (no auth required)."""
    try:
        db = get_db()

        # Get experiment with idea details
        result = db.table('experiments').select('*, ideas(*)').eq('id', str(experiment_id)).single().execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Experiment not found"
            )

        exp = result.data
        idea = exp.get('ideas', {})

        return LandingPageContent(
            experiment_id=experiment_id,
            headline=exp.get('lp_headline', ''),
            subheadline=exp.get('lp_subheadline', ''),
            bullets=exp.get('lp_bullets', []),
            cta_text=exp.get('lp_cta_text', 'Get Early Access'),
            idea_title=idea.get('title', ''),
            idea_description=idea.get('description', '')
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/", response_model=ExperimentResponse)
async def create_experiment(
    experiment_data: ExperimentCreate,
    user: UserResponse = Depends(require_admin)
):
    """Create a new experiment (admin only)."""
    try:
        db = get_db()

        # Verify idea exists
        idea_result = db.table('ideas').select('*').eq('id', str(experiment_data.idea_id)).single().execute()
        if not idea_result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Idea not found"
            )

        exp_dict = experiment_data.model_dump()
        exp_dict['idea_id'] = str(exp_dict['idea_id'])
        exp_dict['created_by'] = str(user.id)

        # Convert bullets list to JSONB
        if exp_dict.get('lp_bullets'):
            exp_dict['lp_bullets'] = exp_dict['lp_bullets']

        result = db.table('experiments').insert(exp_dict).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create experiment"
            )

        return ExperimentResponse(**result.data[0])

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.put("/{experiment_id}", response_model=ExperimentResponse)
async def update_experiment(
    experiment_id: UUID,
    experiment_update: ExperimentUpdate,
    user: UserResponse = Depends(require_admin)
):
    """Update an existing experiment (admin only)."""
    try:
        db = get_db()

        # Check if experiment exists
        existing = db.table('experiments').select('*').eq('id', str(experiment_id)).single().execute()
        if not existing.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Experiment not found"
            )

        # Update only provided fields
        update_dict = experiment_update.model_dump(exclude_unset=True)
        if not update_dict:
            return ExperimentResponse(**existing.data)

        result = db.table('experiments').update(update_dict).eq('id', str(experiment_id)).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update experiment"
            )

        # Recalculate validation score if status changed to completed
        if update_dict.get('status') == 'completed':
            await update_validation_score(experiment_id)

        return ExperimentResponse(**result.data[0])

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.delete("/{experiment_id}")
async def delete_experiment(
    experiment_id: UUID,
    user: UserResponse = Depends(require_admin)
):
    """Delete an experiment (admin only)."""
    try:
        db = get_db()

        # Check if experiment exists
        existing = db.table('experiments').select('*').eq('id', str(experiment_id)).single().execute()
        if not existing.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Experiment not found"
            )

        # Delete experiment (metrics, leads will cascade delete)
        result = db.table('experiments').delete().eq('id', str(experiment_id)).execute()

        return {"message": "Experiment deleted successfully", "id": str(experiment_id)}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/{experiment_id}/leads", response_model=LeadResponse)
async def capture_lead(
    experiment_id: UUID,
    lead_data: LeadCreate
):
    """Capture a lead from landing page (no auth required)."""
    try:
        db = get_db()

        # Verify experiment exists and is running
        exp_result = db.table('experiments').select('*').eq('id', str(experiment_id)).eq('status', 'running').single().execute()
        if not exp_result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Experiment not found or not active"
            )

        lead_dict = lead_data.model_dump()
        lead_dict['experiment_id'] = str(experiment_id)

        result = db.table('leads').insert(lead_dict).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to capture lead"
            )

        # Update signup metric
        metric_data = {
            'experiment_id': str(experiment_id),
            'metric_type': 'signups',
            'value': 1
        }
        db.table('metrics').insert(metric_data).execute()

        return LeadResponse(**result.data[0])

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

async def update_validation_score(experiment_id: UUID):
    """Update validation score for an experiment."""
    try:
        db = get_db()

        # Get metrics summary
        metrics_result = db.table('experiment_metrics_summary').select('*').eq('experiment_id', str(experiment_id)).single().execute()

        if metrics_result.data:
            score = calculate_validation_score(metrics_result.data)
            db.table('experiments').update({'validation_score': score}).eq('id', str(experiment_id)).execute()

    except Exception as e:
        # Log error but don't fail the request
        print(f"Error updating validation score: {e}")