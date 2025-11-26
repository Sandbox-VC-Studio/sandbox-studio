"""
Onboarding API endpoints for the getting started flow
"""

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from typing import List

from models.schemas import (
    IdeaInput, IdeaExpansionResponse, GeneratedExperiment,
    ExperimentRefineRequest, BusinessIdeasResponse, GeneratedBusinessIdea,
    RefineIdeasRequest
)
from services.llm import (
    expand_idea_to_experiments, refine_experiments,
    generate_business_ideas, refine_business_ideas,
    generate_landing_pages_for_ideas, refine_landing_page
)

router = APIRouter()


@router.post("/expand", response_model=IdeaExpansionResponse)
async def expand_idea(idea_input: IdeaInput):
    """
    Expand a basic idea into a full idea with experiment suggestions.
    This endpoint does not require authentication for the getting started flow.
    """
    try:
        result = await expand_idea_to_experiments(idea=idea_input.idea)

        return IdeaExpansionResponse(**result)

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to expand idea: {str(e)}"
        )


@router.post("/refine", response_model=List[GeneratedExperiment])
async def refine_experiment_suggestions(request: ExperimentRefineRequest):
    """
    Refine experiments based on user feedback.
    """
    try:
        # Convert Pydantic models to dicts for the LLM function
        experiments_dict = [exp.model_dump() for exp in request.experiments]

        refined = await refine_experiments(
            experiments=experiments_dict,
            feedback=request.feedback
        )

        return [GeneratedExperiment(**exp) for exp in refined]

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to refine experiments: {str(e)}"
        )


@router.post("/generate-ideas", response_model=BusinessIdeasResponse)
async def generate_ideas_from_input(idea_input: IdeaInput):
    """
    Generate 10 business idea variations from a single user input.
    This endpoint does not require authentication for the getting started flow.
    """
    try:
        result = await generate_business_ideas(idea=idea_input.idea)
        return BusinessIdeasResponse(**result)

    except Exception as e:
        error_msg = str(e).lower()
        # Check for rate limiting errors
        if "429" in error_msg or "rate limit" in error_msg or "too many requests" in error_msg:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="OpenAI API rate limit exceeded. Please wait a moment and try again."
            )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate business ideas: {str(e)}"
        )


@router.post("/refine-ideas", response_model=List[GeneratedBusinessIdea])
async def refine_ideas_suggestions(request: RefineIdeasRequest):
    """
    Refine business ideas based on user feedback.
    Can refine all ideas or specific ones based on refine_ids.
    """
    try:
        # Convert Pydantic models to dicts for the LLM function
        ideas_dict = [idea.model_dump() for idea in request.ideas]

        refined = await refine_business_ideas(
            ideas=ideas_dict,
            feedback=request.feedback,
            refine_ids=request.refine_ids
        )

        return [GeneratedBusinessIdea(**idea) for idea in refined]

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to refine ideas: {str(e)}"
        )


class GenerateLandingPageRequest(BaseModel):
    """Request to generate landing page copy for selected ideas"""
    ideas: List[GeneratedBusinessIdea]


@router.post("/generate-landing-pages", response_model=List[GeneratedBusinessIdea])
async def generate_landing_pages_for_selected_ideas(request: GenerateLandingPageRequest):
    """
    Generate landing page copy for selected business ideas.
    This is called after the user confirms their idea selections.
    """
    try:
        # Convert Pydantic models to dicts for the LLM function
        ideas_dict = [idea.model_dump() for idea in request.ideas]

        ideas_with_copy = await generate_landing_pages_for_ideas(ideas=ideas_dict)

        return [GeneratedBusinessIdea(**idea) for idea in ideas_with_copy]

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate landing pages: {str(e)}"
        )


class RefineLandingPageRequest(BaseModel):
    """Request to refine landing page copy with AI"""
    idea: GeneratedBusinessIdea
    feedback: str


@router.post("/refine-landing-page", response_model=GeneratedBusinessIdea)
async def refine_landing_page_copy(request: RefineLandingPageRequest):
    """
    Refine landing page copy based on user feedback or style preferences.
    """
    try:
        idea_dict = request.idea.model_dump()

        refined_idea = await refine_landing_page(
            idea=idea_dict,
            feedback=request.feedback
        )

        return GeneratedBusinessIdea(**refined_idea)

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to refine landing page: {str(e)}"
        )
