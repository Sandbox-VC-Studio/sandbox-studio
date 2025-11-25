"""
Insights API endpoints with LLM integration
"""

from fastapi import APIRouter, HTTPException, Depends, status
from typing import List, Optional
from uuid import UUID

from models.schemas import (
    InsightCreate, InsightGenerate, InsightResponse,
    UserResponse
)
from api.auth import get_current_user, require_admin
from utils.database import get_db
from services.llm import generate_gtm_insights

router = APIRouter()

@router.get("/", response_model=List[InsightResponse])
async def list_insights(
    idea_id: Optional[UUID] = None,
    experiment_id: Optional[UUID] = None,
    limit: int = 50,
    user: UserResponse = Depends(get_current_user)
):
    """List insights with optional filtering."""
    try:
        db = get_db()
        query = db.table('insights').select('*')

        if idea_id:
            query = query.eq('idea_id', str(idea_id))
        if experiment_id:
            query = query.eq('experiment_id', str(experiment_id))

        query = query.order('created_at', desc=True).limit(limit)
        result = query.execute()

        return [InsightResponse(**insight) for insight in result.data]

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/{insight_id}", response_model=InsightResponse)
async def get_insight(
    insight_id: UUID,
    user: UserResponse = Depends(get_current_user)
):
    """Get a specific insight by ID."""
    try:
        db = get_db()
        result = db.table('insights').select('*').eq('id', str(insight_id)).single().execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Insight not found"
            )

        return InsightResponse(**result.data)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/generate", response_model=InsightResponse)
async def generate_insight(
    request: InsightGenerate,
    user: UserResponse = Depends(require_admin)
):
    """Generate AI-powered GTM insights for an idea or experiment."""
    try:
        db = get_db()

        # Validate that either idea_id or experiment_id is provided
        if not request.idea_id and not request.experiment_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Either idea_id or experiment_id must be provided"
            )

        # Gather context for LLM
        context_data = {}

        if request.experiment_id:
            # Get experiment details
            exp_result = db.table('experiments').select('*, ideas(*)').eq('id', str(request.experiment_id)).single().execute()
            if not exp_result.data:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Experiment not found"
                )
            context_data['experiment'] = exp_result.data

            # Get metrics if requested
            if request.include_metrics:
                metrics_result = db.table('experiment_metrics_summary').select('*').eq('experiment_id', str(request.experiment_id)).single().execute()
                if metrics_result.data:
                    context_data['metrics'] = metrics_result.data

            # Get campaign data if requested
            if request.include_campaigns:
                # Get outbound campaigns
                outbound_result = db.table('outbound_campaigns').select('*').eq('experiment_id', str(request.experiment_id)).execute()
                if outbound_result.data:
                    context_data['outbound_campaigns'] = outbound_result.data

                # Get ad campaigns
                ad_result = db.table('ad_campaigns').select('*').eq('experiment_id', str(request.experiment_id)).execute()
                if ad_result.data:
                    context_data['ad_campaigns'] = ad_result.data

        elif request.idea_id:
            # Get idea details
            idea_result = db.table('ideas').select('*').eq('id', str(request.idea_id)).single().execute()
            if not idea_result.data:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Idea not found"
                )
            context_data['idea'] = idea_result.data

            # Get all experiments for this idea
            exp_result = db.table('experiments').select('*').eq('idea_id', str(request.idea_id)).execute()
            if exp_result.data:
                context_data['experiments'] = exp_result.data

                # Get metrics for all experiments if requested
                if request.include_metrics:
                    experiment_ids = [exp['id'] for exp in exp_result.data]
                    metrics_result = db.table('experiment_metrics_summary').select('*').in_('experiment_id', experiment_ids).execute()
                    if metrics_result.data:
                        context_data['all_metrics'] = metrics_result.data

        # Generate insights using LLM
        insight_content, key_findings, recommendations = await generate_gtm_insights(context_data)

        # Save insight to database
        insight_data = {
            'content': insight_content,
            'key_findings': key_findings,
            'recommendations': recommendations,
            'generated_by': 'gpt-4-turbo'
        }

        if request.idea_id:
            insight_data['idea_id'] = str(request.idea_id)
        if request.experiment_id:
            insight_data['experiment_id'] = str(request.experiment_id)

        result = db.table('insights').insert(insight_data).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to save insight"
            )

        return InsightResponse(**result.data[0])

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/", response_model=InsightResponse)
async def create_manual_insight(
    insight_data: InsightCreate,
    user: UserResponse = Depends(require_admin)
):
    """Create a manual insight (admin only)."""
    try:
        db = get_db()

        # Validate that either idea_id or experiment_id is provided
        if not insight_data.idea_id and not insight_data.experiment_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Either idea_id or experiment_id must be provided"
            )

        insight_dict = insight_data.model_dump()

        # Convert UUIDs to strings
        if insight_dict.get('idea_id'):
            insight_dict['idea_id'] = str(insight_dict['idea_id'])
        if insight_dict.get('experiment_id'):
            insight_dict['experiment_id'] = str(insight_dict['experiment_id'])

        insight_dict['generated_by'] = 'manual'

        result = db.table('insights').insert(insight_dict).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create insight"
            )

        return InsightResponse(**result.data[0])

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.delete("/{insight_id}")
async def delete_insight(
    insight_id: UUID,
    user: UserResponse = Depends(require_admin)
):
    """Delete an insight (admin only)."""
    try:
        db = get_db()

        # Check if insight exists
        existing = db.table('insights').select('*').eq('id', str(insight_id)).single().execute()
        if not existing.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Insight not found"
            )

        # Delete insight
        result = db.table('insights').delete().eq('id', str(insight_id)).execute()

        return {"message": "Insight deleted successfully", "id": str(insight_id)}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )