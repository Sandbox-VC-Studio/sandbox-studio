"""
Metrics API endpoints
"""

from fastapi import APIRouter, HTTPException, Depends, status, UploadFile, File
from typing import List, Optional
from uuid import UUID
import pandas as pd
import io
import json

from models.schemas import (
    MetricCreate, MetricBulkCreate, MetricResponse, MetricsSummary,
    CSVUpload, UserResponse
)
from api.auth import require_admin
from utils.database import get_db
from services.scoring import calculate_validation_score

router = APIRouter()

@router.get("/{experiment_id}", response_model=List[MetricResponse])
async def get_experiment_metrics(
    experiment_id: UUID,
    metric_type: Optional[str] = None,
    user: UserResponse = Depends(require_admin)
):
    """Get all metrics for an experiment."""
    try:
        db = get_db()
        query = db.table('metrics').select('*').eq('experiment_id', str(experiment_id))

        if metric_type:
            query = query.eq('metric_type', metric_type)

        query = query.order('recorded_at', desc=True)
        result = query.execute()

        return [MetricResponse(**metric) for metric in result.data]

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/{experiment_id}/summary", response_model=MetricsSummary)
async def get_metrics_summary(
    experiment_id: UUID,
    user: UserResponse = Depends(require_admin)
):
    """Get aggregated metrics summary for an experiment."""
    try:
        db = get_db()
        result = db.table('experiment_metrics_summary').select('*').eq('experiment_id', str(experiment_id)).single().execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No metrics found for this experiment"
            )

        return MetricsSummary(**result.data)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/", response_model=MetricResponse)
async def create_metric(
    metric_data: MetricCreate,
    user: UserResponse = Depends(require_admin)
):
    """Create a single metric entry."""
    try:
        db = get_db()

        # Verify experiment exists
        exp_result = db.table('experiments').select('*').eq('id', str(metric_data.experiment_id)).single().execute()
        if not exp_result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Experiment not found"
            )

        metric_dict = metric_data.model_dump()
        metric_dict['experiment_id'] = str(metric_dict['experiment_id'])

        result = db.table('metrics').insert(metric_dict).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create metric"
            )

        # Update validation score
        await update_experiment_score(metric_data.experiment_id)

        return MetricResponse(**result.data[0])

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/bulk", response_model=List[MetricResponse])
async def create_bulk_metrics(
    bulk_data: MetricBulkCreate,
    user: UserResponse = Depends(require_admin)
):
    """Create multiple metrics at once."""
    try:
        db = get_db()

        # Verify experiment exists
        exp_result = db.table('experiments').select('*').eq('id', str(bulk_data.experiment_id)).single().execute()
        if not exp_result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Experiment not found"
            )

        # Prepare metrics for insertion
        metrics_to_insert = []
        for metric in bulk_data.metrics:
            metric_dict = metric.model_dump()
            metric_dict['experiment_id'] = str(bulk_data.experiment_id)
            metrics_to_insert.append(metric_dict)

        result = db.table('metrics').insert(metrics_to_insert).execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create metrics"
            )

        # Update validation score
        await update_experiment_score(bulk_data.experiment_id)

        return [MetricResponse(**metric) for metric in result.data]

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/csv-upload")
async def upload_csv_metrics(
    experiment_id: UUID,
    platform: str,
    campaign_id: str,
    file: UploadFile = File(...),
    user: UserResponse = Depends(require_admin)
):
    """Upload metrics from CSV file."""
    try:
        db = get_db()

        # Verify experiment exists
        exp_result = db.table('experiments').select('*').eq('id', str(experiment_id)).single().execute()
        if not exp_result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Experiment not found"
            )

        # Read CSV file
        contents = await file.read()
        df = pd.read_csv(io.StringIO(contents.decode('utf-8')))

        # Map CSV columns to metric types based on platform
        column_mapping = get_csv_column_mapping(platform)
        metrics_to_insert = []

        for _, row in df.iterrows():
            for csv_col, metric_type in column_mapping.items():
                if csv_col in df.columns and pd.notna(row[csv_col]):
                    metric = {
                        'experiment_id': str(experiment_id),
                        'metric_type': metric_type,
                        'value': float(row[csv_col]),
                        'metadata': {
                            'platform': platform,
                            'campaign_id': campaign_id,
                            'upload_file': file.filename
                        }
                    }
                    metrics_to_insert.append(metric)

        if not metrics_to_insert:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No valid metrics found in CSV"
            )

        # Store ad campaign info
        campaign_data = {
            'experiment_id': str(experiment_id),
            'platform': platform,
            'campaign_id': campaign_id,
            'ad_creatives': df.to_dict('records')  # Store raw data
        }
        db.table('ad_campaigns').upsert(campaign_data, on_conflict=['platform', 'campaign_id']).execute()

        # Insert metrics
        result = db.table('metrics').insert(metrics_to_insert).execute()

        # Update validation score
        await update_experiment_score(experiment_id)

        return {
            "message": "CSV uploaded successfully",
            "metrics_count": len(metrics_to_insert),
            "campaign_id": campaign_id
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

def get_csv_column_mapping(platform: str) -> dict:
    """Get column mapping for different ad platforms."""
    if platform == "meta":
        return {
            "impressions": "impressions",
            "clicks": "clicks",
            "amount_spent": "spend",
            "conversions": "conversions",
            "cost_per_conversion": "cpl"
        }
    elif platform == "google":
        return {
            "impressions": "impressions",
            "clicks": "clicks",
            "cost": "spend",
            "conversions": "conversions",
            "cost_per_conversion": "cpl"
        }
    else:
        # Generic mapping
        return {
            "impressions": "impressions",
            "clicks": "clicks",
            "spend": "spend",
            "conversions": "conversions"
        }

async def update_experiment_score(experiment_id: UUID):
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