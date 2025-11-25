"""
Webhook endpoints for external integrations
"""

from fastapi import APIRouter, HTTPException, Header, status, Request
from typing import Optional, Dict, Any
import hashlib
import hmac
import os
from dotenv import load_dotenv

from models.schemas import OutboundWebhook
from utils.database import get_db

load_dotenv()

router = APIRouter()

WEBHOOK_SECRET = os.getenv("WEBHOOK_SECRET", "")

def verify_webhook_signature(payload: bytes, signature: str) -> bool:
    """Verify webhook signature for security."""
    if not WEBHOOK_SECRET:
        return True  # Skip verification if no secret configured

    expected_signature = hmac.new(
        WEBHOOK_SECRET.encode(),
        payload,
        hashlib.sha256
    ).hexdigest()

    return hmac.compare_digest(signature, expected_signature)

@router.post("/instantly")
async def instantly_webhook(
    request: Request,
    x_webhook_signature: Optional[str] = Header(None)
):
    """Handle webhooks from Instantly email platform."""
    try:
        # Get raw body for signature verification
        body = await request.body()

        # Verify signature if provided
        if x_webhook_signature and not verify_webhook_signature(body, x_webhook_signature):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid webhook signature"
            )

        # Parse webhook data
        data = await request.json()

        db = get_db()

        # Extract relevant data from Instantly webhook
        campaign_id = data.get("campaign_id")
        experiment_id = data.get("metadata", {}).get("experiment_id")  # Should be passed in campaign metadata
        event_type = data.get("event")  # 'sent', 'opened', 'replied', etc.

        if not experiment_id:
            # Try to find experiment from campaign mapping
            campaign_result = db.table('outbound_campaigns').select('experiment_id').eq('campaign_id', campaign_id).eq('platform', 'instantly').single().execute()
            if campaign_result.data:
                experiment_id = campaign_result.data['experiment_id']
            else:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Experiment ID not found for campaign"
                )

        # Map Instantly events to metric types
        metric_mapping = {
            'sent': 'emails_sent',
            'opened': 'opens',
            'replied': 'replies',
            'positive_reply': 'positive_replies'
        }

        metric_type = metric_mapping.get(event_type)
        if not metric_type:
            return {"message": f"Event type {event_type} not tracked"}

        # Create metric entry
        metric_data = {
            'experiment_id': str(experiment_id),
            'metric_type': metric_type,
            'value': 1,  # Each webhook represents 1 event
            'metadata': {
                'platform': 'instantly',
                'campaign_id': campaign_id,
                'event_data': data
            }
        }

        db.table('metrics').insert(metric_data).execute()

        # Update or create campaign record
        campaign_data = {
            'experiment_id': str(experiment_id),
            'platform': 'instantly',
            'campaign_id': campaign_id,
            'subject_lines': data.get('subject_lines', []),
            'email_templates': data.get('templates', [])
        }
        db.table('outbound_campaigns').upsert(campaign_data, on_conflict=['platform', 'campaign_id']).execute()

        return {"message": "Webhook processed successfully", "event": event_type}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/smartlead")
async def smartlead_webhook(
    request: Request,
    x_webhook_signature: Optional[str] = Header(None)
):
    """Handle webhooks from SmartLead email platform."""
    try:
        # Get raw body for signature verification
        body = await request.body()

        # Verify signature if provided
        if x_webhook_signature and not verify_webhook_signature(body, x_webhook_signature):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid webhook signature"
            )

        # Parse webhook data
        data = await request.json()

        db = get_db()

        # Extract relevant data from SmartLead webhook
        campaign_id = data.get("campaign_id")
        experiment_id = data.get("custom_fields", {}).get("experiment_id")  # Should be passed in custom fields
        event_type = data.get("event_type")  # 'email_sent', 'email_opened', 'email_replied', etc.

        if not experiment_id:
            # Try to find experiment from campaign mapping
            campaign_result = db.table('outbound_campaigns').select('experiment_id').eq('campaign_id', campaign_id).eq('platform', 'smartlead').single().execute()
            if campaign_result.data:
                experiment_id = campaign_result.data['experiment_id']
            else:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Experiment ID not found for campaign"
                )

        # Map SmartLead events to metric types
        metric_mapping = {
            'email_sent': 'emails_sent',
            'email_opened': 'opens',
            'email_replied': 'replies',
            'positive_reply': 'positive_replies'
        }

        metric_type = metric_mapping.get(event_type)
        if not metric_type:
            return {"message": f"Event type {event_type} not tracked"}

        # Create metric entry
        metric_data = {
            'experiment_id': str(experiment_id),
            'metric_type': metric_type,
            'value': 1,  # Each webhook represents 1 event
            'metadata': {
                'platform': 'smartlead',
                'campaign_id': campaign_id,
                'event_data': data
            }
        }

        db.table('metrics').insert(metric_data).execute()

        # Update or create campaign record
        campaign_data = {
            'experiment_id': str(experiment_id),
            'platform': 'smartlead',
            'campaign_id': campaign_id,
            'subject_lines': data.get('subject_lines', []),
            'email_templates': data.get('email_templates', [])
        }
        db.table('outbound_campaigns').upsert(campaign_data, on_conflict=['platform', 'campaign_id']).execute()

        return {"message": "Webhook processed successfully", "event": event_type}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.post("/generic")
async def generic_webhook(
    webhook_data: OutboundWebhook,
    x_webhook_signature: Optional[str] = Header(None)
):
    """Generic webhook endpoint for other platforms."""
    try:
        db = get_db()

        # Map generic events to metric types
        event_mapping = {
            'email_sent': 'emails_sent',
            'sent': 'emails_sent',
            'opened': 'opens',
            'email_opened': 'opens',
            'replied': 'replies',
            'email_replied': 'replies',
            'positive_reply': 'positive_replies',
            'signup': 'signups',
            'demo_booked': 'demos_booked'
        }

        metric_type = event_mapping.get(webhook_data.event_type)
        if not metric_type:
            return {"message": f"Event type {webhook_data.event_type} not tracked"}

        # Create metric entry
        metric_data = {
            'experiment_id': str(webhook_data.experiment_id),
            'metric_type': metric_type,
            'value': webhook_data.data.get('value', 1),
            'metadata': {
                'platform': webhook_data.platform,
                'campaign_id': webhook_data.campaign_id,
                'event_data': webhook_data.data
            }
        }

        db.table('metrics').insert(metric_data).execute()

        # Update or create campaign record
        campaign_data = {
            'experiment_id': str(webhook_data.experiment_id),
            'platform': webhook_data.platform,
            'campaign_id': webhook_data.campaign_id
        }
        db.table('outbound_campaigns').upsert(campaign_data, on_conflict=['platform', 'campaign_id']).execute()

        return {"message": "Webhook processed successfully", "event": webhook_data.event_type}

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )