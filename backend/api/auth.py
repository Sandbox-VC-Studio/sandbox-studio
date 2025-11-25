"""
Authentication API endpoints
"""

from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional
import os
from dotenv import load_dotenv

from models.schemas import LoginRequest, TokenResponse, UserResponse, UserCreate
from utils.database import get_db

load_dotenv()

router = APIRouter()
security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> UserResponse:
    """Get current authenticated user from token."""
    try:
        db = get_db()

        # Verify the token with Supabase
        user = db.auth.get_user(credentials.credentials)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )

        # Get user details from users table
        result = db.table('users').select('*').eq('id', user.user.id).single().execute()
        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )

        return UserResponse(**result.data)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e),
            headers={"WWW-Authenticate": "Bearer"},
        )

async def require_admin(user: UserResponse = Depends(get_current_user)) -> UserResponse:
    """Require admin role for endpoint."""
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return user

@router.post("/signup", response_model=TokenResponse)
async def signup(user_data: UserCreate):
    """Create a new user account."""
    try:
        db = get_db()

        # Create auth user with Supabase
        auth_response = db.auth.sign_up({
            "email": user_data.email,
            "password": user_data.password
        })

        if not auth_response.user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Failed to create user"
            )

        # Create user record in users table
        user_record = {
            "id": auth_response.user.id,
            "email": user_data.email,
            "full_name": user_data.full_name,
            "role": user_data.role
        }

        result = db.table('users').insert(user_record).execute()

        if not result.data:
            # Rollback auth user if database insert fails
            # Note: Supabase doesn't have direct rollback, handle this case appropriately
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create user record"
            )

        return TokenResponse(
            access_token=auth_response.session.access_token,
            user=UserResponse(**result.data[0])
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )

@router.post("/login", response_model=TokenResponse)
async def login(credentials: LoginRequest):
    """Login with email and password."""
    try:
        db = get_db()

        # Authenticate with Supabase
        auth_response = db.auth.sign_in_with_password({
            "email": credentials.email,
            "password": credentials.password
        })

        if not auth_response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )

        # Get user details
        result = db.table('users').select('*').eq('id', auth_response.user.id).single().execute()

        if not result.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )

        return TokenResponse(
            access_token=auth_response.session.access_token,
            user=UserResponse(**result.data)
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e)
        )

@router.post("/logout")
async def logout(user: UserResponse = Depends(get_current_user)):
    """Logout current user."""
    try:
        db = get_db()
        db.auth.sign_out()
        return {"message": "Successfully logged out"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )

@router.get("/me", response_model=UserResponse)
async def get_me(user: UserResponse = Depends(get_current_user)):
    """Get current user information."""
    return user