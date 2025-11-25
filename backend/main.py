"""
Venture Factory API - FastAPI Backend
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
from dotenv import load_dotenv
import logging

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Import routers
from api.auth import router as auth_router
from api.ideas import router as ideas_router
from api.experiments import router as experiments_router
from api.metrics import router as metrics_router
from api.insights import router as insights_router
from api.webhooks import router as webhooks_router
from api.onboarding import router as onboarding_router
from api.gtm import router as gtm_router
from api.social_media import router as social_media_router

# Import database
from utils.database import init_db, close_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handle startup and shutdown events."""
    # Startup
    logger.info("Starting Venture Factory API...")
    await init_db()
    yield
    # Shutdown
    logger.info("Shutting down Venture Factory API...")
    await close_db()

# Create FastAPI app
app = FastAPI(
    title="Venture Factory API",
    description="Rapid experimentation platform for business idea validation",
    version="0.1.0",
    lifespan=lifespan
)

# Configure CORS
cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(ideas_router, prefix="/api/ideas", tags=["Ideas"])
app.include_router(experiments_router, prefix="/api/experiments", tags=["Experiments"])
app.include_router(metrics_router, prefix="/api/metrics", tags=["Metrics"])
app.include_router(insights_router, prefix="/api/insights", tags=["Insights"])
app.include_router(webhooks_router, prefix="/api/webhooks", tags=["Webhooks"])
app.include_router(onboarding_router, prefix="/api/onboarding", tags=["Onboarding"])
app.include_router(gtm_router, prefix="/api/gtm", tags=["GTM Strategy"])
app.include_router(social_media_router, prefix="/api/social-media", tags=["Social Media"])

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint for monitoring."""
    return {
        "status": "healthy",
        "service": "venture-factory-api",
        "version": "0.1.0"
    }

# Root endpoint
@app.get("/")
async def root():
    """Root endpoint with API information."""
    return {
        "name": "Venture Factory API",
        "version": "0.1.0",
        "docs": "/docs",
        "health": "/health"
    }

# Global exception handler
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    """Handle HTTP exceptions globally."""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.detail,
            "status_code": exc.status_code
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    """Handle general exceptions globally."""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "status_code": 500
        }
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )