"""
GTM (Go-to-Market) Strategy API endpoints
"""

from fastapi import APIRouter, HTTPException, status

from models.schemas import (
    GTMAnalyzeRequest, GTMStrategyResponse,
    GTMCompetitiveRequest, CompetitiveAnalysisResponse,
    GTMChannelContentRequest, ChannelContentResponse,
    GTMRefineMarketRequest, GTMRefineResponse,
    TargetMarketAnalysis, ChannelRecommendation, ChannelSynergy,
    CompetitorInfo, StrategicRecommendations, MarketOverview,
    ChangesSummary, GTMChannelType
)
from services.llm import (
    analyze_gtm_strategy, generate_competitive_analysis,
    generate_channel_content, refine_gtm_for_target_market
)

router = APIRouter()


@router.post("/analyze", response_model=GTMStrategyResponse)
async def analyze_gtm(request: GTMAnalyzeRequest):
    """
    Analyze a business idea and generate GTM channel recommendations.
    Returns target market analysis, channel fit scores, and synergies.
    """
    try:
        idea_dict = request.idea.model_dump()
        result = await analyze_gtm_strategy(idea=idea_dict)

        # Parse the response into proper models
        target_market_analysis = TargetMarketAnalysis(**result.get("target_market_analysis", {}))

        channel_recommendations = []
        for rec in result.get("channel_recommendations", []):
            # Map channel_id to enum
            channel_id_str = rec.get("channel_id", "email")
            try:
                channel_id = GTMChannelType(channel_id_str)
            except ValueError:
                channel_id = GTMChannelType.email

            channel_recommendations.append(ChannelRecommendation(
                channel_id=channel_id,
                channel_name=rec.get("channel_name", channel_id_str),
                fit_score=rec.get("fit_score", 50),
                reasoning=rec.get("reasoning", ""),
                suggested_budget=rec.get("suggested_budget", ""),
                expected_timeline=rec.get("expected_timeline", ""),
                priority=rec.get("priority", "medium")
            ))

        synergies = []
        for syn in result.get("synergies", []):
            synergies.append(ChannelSynergy(
                channels=syn.get("channels", []),
                boost=syn.get("boost", ""),
                description=syn.get("description", "")
            ))

        return GTMStrategyResponse(
            target_market_analysis=target_market_analysis,
            channel_recommendations=channel_recommendations,
            synergies=synergies
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to analyze GTM strategy: {str(e)}"
        )


@router.post("/competitive", response_model=CompetitiveAnalysisResponse)
async def get_competitive_analysis(request: GTMCompetitiveRequest):
    """
    Generate competitive analysis for a business idea.
    Returns competitor profiles, strategic recommendations, and market overview.
    """
    try:
        idea_dict = request.idea.model_dump()
        result = await generate_competitive_analysis(idea=idea_dict)

        competitors = []
        for comp in result.get("competitors", []):
            competitors.append(CompetitorInfo(
                name=comp.get("name", ""),
                description=comp.get("description", ""),
                website=comp.get("website"),
                funding_stage=comp.get("funding_stage"),
                pricing_model=comp.get("pricing_model", ""),
                price_range=comp.get("price_range", ""),
                marketing_channels=comp.get("marketing_channels", []),
                strengths=comp.get("strengths", []),
                weaknesses=comp.get("weaknesses", [])
            ))

        strategic_recs = result.get("strategic_recommendations", {})
        strategic_recommendations = StrategicRecommendations(
            differentiation_opportunities=strategic_recs.get("differentiation_opportunities", []),
            pricing_positioning=strategic_recs.get("pricing_positioning", ""),
            gtm_channel_gaps=strategic_recs.get("gtm_channel_gaps", []),
            messaging_angles=strategic_recs.get("messaging_angles", [])
        )

        market_ov = result.get("market_overview", {})
        market_overview = MarketOverview(
            market_maturity=market_ov.get("market_maturity", ""),
            consolidation_risk=market_ov.get("consolidation_risk", ""),
            key_trends=market_ov.get("key_trends", [])
        )

        return CompetitiveAnalysisResponse(
            competitors=competitors,
            strategic_recommendations=strategic_recommendations,
            market_overview=market_overview
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate competitive analysis: {str(e)}"
        )


@router.post("/channel-content", response_model=ChannelContentResponse)
async def generate_content_for_channel(request: GTMChannelContentRequest):
    """
    Generate content for a specific GTM channel.
    Returns channel-specific content (emails, scripts, ads, etc.).
    """
    try:
        idea_dict = request.idea.model_dump()
        result = await generate_channel_content(
            idea=idea_dict,
            channel_id=request.channel_id.value,
            channel_config=request.channel_config
        )

        return ChannelContentResponse(
            channel_id=request.channel_id,
            content=result.get("content", {}),
            tips=result.get("tips", []),
            estimated_performance=result.get("estimated_performance")
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate channel content: {str(e)}"
        )


@router.post("/refine-market", response_model=GTMRefineResponse)
async def refine_market_targeting(request: GTMRefineMarketRequest):
    """
    Re-analyze GTM strategy after target market changes.
    Returns updated recommendations with change summary.
    """
    try:
        idea_dict = request.idea.model_dump()
        result = await refine_gtm_for_target_market(
            idea=idea_dict,
            original_target_market=request.original_target_market,
            new_target_market=request.new_target_market,
            current_selections=request.current_selections
        )

        target_market_analysis = TargetMarketAnalysis(**result.get("target_market_analysis", {}))

        channel_recommendations = []
        for rec in result.get("channel_recommendations", []):
            channel_id_str = rec.get("channel_id", "email")
            try:
                channel_id = GTMChannelType(channel_id_str)
            except ValueError:
                channel_id = GTMChannelType.email

            channel_recommendations.append(ChannelRecommendation(
                channel_id=channel_id,
                channel_name=rec.get("channel_name", channel_id_str),
                fit_score=rec.get("fit_score", 50),
                reasoning=rec.get("reasoning", ""),
                suggested_budget=rec.get("suggested_budget", ""),
                expected_timeline=rec.get("expected_timeline", ""),
                priority=rec.get("priority", "medium"),
                score_change=rec.get("score_change")
            ))

        changes = result.get("changes_summary", {})
        changes_summary = ChangesSummary(
            major_changes=changes.get("major_changes", []),
            recommendations=changes.get("recommendations", [])
        )

        synergies = []
        for syn in result.get("synergies", []):
            synergies.append(ChannelSynergy(
                channels=syn.get("channels", []),
                boost=syn.get("boost", ""),
                description=syn.get("description", "")
            ))

        return GTMRefineResponse(
            target_market_analysis=target_market_analysis,
            channel_recommendations=channel_recommendations,
            changes_summary=changes_summary,
            synergies=synergies
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to refine GTM strategy: {str(e)}"
        )
