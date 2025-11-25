"""
Database configuration and connection management
"""

import os
from supabase import create_client, Client
from dotenv import load_dotenv
import logging

load_dotenv()

logger = logging.getLogger(__name__)

# Supabase client instance
supabase_client: Client = None

async def init_db():
    """Initialize database connection."""
    global supabase_client

    try:
        url = os.getenv("SUPABASE_URL")
        key = os.getenv("SUPABASE_KEY")

        if not url or not key:
            raise ValueError("Missing SUPABASE_URL or SUPABASE_KEY environment variables")

        supabase_client = create_client(url, key)
        logger.info("Successfully connected to Supabase")

    except Exception as e:
        logger.error(f"Failed to initialize database: {e}")
        raise

async def close_db():
    """Close database connection."""
    global supabase_client
    if supabase_client:
        # Supabase client doesn't need explicit closing
        logger.info("Database connection closed")

def get_db() -> Client:
    """Get database client instance."""
    if not supabase_client:
        raise RuntimeError("Database not initialized. Call init_db() first.")
    return supabase_client