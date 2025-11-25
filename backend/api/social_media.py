"""
Social Media Strategy API endpoints
"""

from fastapi import APIRouter, HTTPException, status

from models.schemas import (
    SocialMediaStrategyRequest, SocialMediaStrategyResponse,
    PlatformRecommendation, ContentStrategy, ContentPillar,
    HashtagStrategy, SampleContent, AutomationPlan,
    AutomationTool, WorkflowStep, GrowthTactic, KPIToTrack,
    InstagramContent, InstagramPost, TikTokContent, TikTokVideo,
    LinkedInContent, LinkedInPost, TwitterContent, Tweet,
    YouTubeContent, YouTubeVideo, SocialPlatform, AutomationLevel
)
from services.llm import generate_social_media_strategy

router = APIRouter()


@router.post("/strategy", response_model=SocialMediaStrategyResponse)
async def generate_strategy(request: SocialMediaStrategyRequest):
    """
    Generate comprehensive social media strategy for a business idea.
    Returns platform recommendations, content strategy, sample content, and automation plan.

    Automation levels:
    - bootstrapped: DIY approach with templates and guidance
    - semi_automated: AI-assisted content with human review
    - fully_automated: Complete hands-off automation
    """
    try:
        idea_dict = request.idea.model_dump()
        platforms_list = [p.value for p in request.platforms] if request.platforms else None

        result = await generate_social_media_strategy(
            idea=idea_dict,
            automation_level=request.automation_level.value,
            platforms=platforms_list
        )

        # Parse platform recommendations
        platform_recommendations = []
        for rec in result.get("platform_recommendations", []):
            platform_str = rec.get("platform", "instagram")
            try:
                platform = SocialPlatform(platform_str)
            except ValueError:
                platform = SocialPlatform.instagram

            platform_recommendations.append(PlatformRecommendation(
                platform=platform,
                fit_score=rec.get("fit_score", 50),
                reasoning=rec.get("reasoning", ""),
                target_audience_overlap=rec.get("target_audience_overlap", ""),
                content_types=rec.get("content_types", []),
                posting_frequency=rec.get("posting_frequency", ""),
                best_posting_times=rec.get("best_posting_times", []),
                priority=rec.get("priority", "medium")
            ))

        # Parse content strategy
        cs = result.get("content_strategy", {})
        content_pillars = []
        for pillar in cs.get("content_pillars", []):
            content_pillars.append(ContentPillar(
                name=pillar.get("name", ""),
                description=pillar.get("description", ""),
                percentage=pillar.get("percentage", ""),
                example_topics=pillar.get("example_topics", [])
            ))

        hs = cs.get("hashtag_strategy", {})
        hashtag_strategy = HashtagStrategy(
            branded_hashtags=hs.get("branded_hashtags", []),
            industry_hashtags=hs.get("industry_hashtags", []),
            trending_approach=hs.get("trending_approach", "")
        )

        content_strategy = ContentStrategy(
            brand_voice=cs.get("brand_voice", ""),
            content_pillars=content_pillars,
            hashtag_strategy=hashtag_strategy
        )

        # Parse sample content
        sc = result.get("sample_content", {})
        sample_content = SampleContent()

        # Instagram
        if "instagram" in sc:
            ig = sc["instagram"]
            ig_posts = []
            for post in ig.get("posts", []):
                ig_posts.append(InstagramPost(
                    type=post.get("type", "post"),
                    caption=post.get("caption", ""),
                    visual_description=post.get("visual_description", ""),
                    hook=post.get("hook", ""),
                    cta=post.get("cta", "")
                ))
            sample_content.instagram = InstagramContent(
                posts=ig_posts,
                bio=ig.get("bio", ""),
                highlight_covers=ig.get("highlight_covers", [])
            )

        # TikTok
        if "tiktok" in sc:
            tt = sc["tiktok"]
            tt_videos = []
            for video in tt.get("videos", []):
                tt_videos.append(TikTokVideo(
                    concept=video.get("concept", ""),
                    hook=video.get("hook", ""),
                    script=video.get("script", ""),
                    trending_sound_suggestion=video.get("trending_sound_suggestion", ""),
                    hashtags=video.get("hashtags", [])
                ))
            sample_content.tiktok = TikTokContent(
                videos=tt_videos,
                bio=tt.get("bio", "")
            )

        # LinkedIn
        if "linkedin" in sc:
            li = sc["linkedin"]
            li_posts = []
            for post in li.get("posts", []):
                li_posts.append(LinkedInPost(
                    type=post.get("type", "text"),
                    content=post.get("content", ""),
                    hook=post.get("hook", ""),
                    cta=post.get("cta", "")
                ))
            sample_content.linkedin = LinkedInContent(
                posts=li_posts,
                headline=li.get("headline", ""),
                about=li.get("about", "")
            )

        # Twitter
        if "twitter" in sc:
            tw = sc["twitter"]
            tweets = []
            for tweet in tw.get("tweets", []):
                tweets.append(Tweet(
                    content=tweet.get("content", ""),
                    thread=tweet.get("thread")
                ))
            sample_content.twitter = TwitterContent(
                tweets=tweets,
                bio=tw.get("bio", "")
            )

        # YouTube
        if "youtube" in sc:
            yt = sc["youtube"]
            yt_videos = []
            for video in yt.get("videos", []):
                yt_videos.append(YouTubeVideo(
                    title=video.get("title", ""),
                    description=video.get("description", ""),
                    script_outline=video.get("script_outline", []),
                    thumbnail_concept=video.get("thumbnail_concept", ""),
                    tags=video.get("tags", [])
                ))
            sample_content.youtube = YouTubeContent(
                videos=yt_videos,
                channel_description=yt.get("channel_description", "")
            )

        # Parse automation plan
        ap = result.get("automation_plan", {})
        level_str = ap.get("level", "bootstrapped")
        try:
            level = AutomationLevel(level_str)
        except ValueError:
            level = AutomationLevel.bootstrapped

        tools_recommended = []
        for tool in ap.get("tools_recommended", []):
            tools_recommended.append(AutomationTool(
                name=tool.get("name", ""),
                purpose=tool.get("purpose", ""),
                cost=tool.get("cost", ""),
                setup_time=tool.get("setup_time", "")
            ))

        workflow = []
        for step in ap.get("workflow", []):
            workflow.append(WorkflowStep(
                step=step.get("step", 1),
                task=step.get("task", ""),
                frequency=step.get("frequency", ""),
                time_required=step.get("time_required", ""),
                can_automate=step.get("can_automate", False)
            ))

        automation_plan = AutomationPlan(
            level=level,
            tools_recommended=tools_recommended,
            workflow=workflow,
            estimated_time_investment=ap.get("estimated_time_investment", ""),
            estimated_cost=ap.get("estimated_cost", "")
        )

        # Parse growth tactics
        growth_tactics = []
        for tactic in result.get("growth_tactics", []):
            growth_tactics.append(GrowthTactic(
                tactic=tactic.get("tactic", ""),
                description=tactic.get("description", ""),
                expected_impact=tactic.get("expected_impact", ""),
                effort_level=tactic.get("effort_level", "medium")
            ))

        # Parse KPIs
        kpis_to_track = []
        for kpi in result.get("kpis_to_track", []):
            kpis_to_track.append(KPIToTrack(
                metric=kpi.get("metric", ""),
                target=kpi.get("target", ""),
                tracking_method=kpi.get("tracking_method", "")
            ))

        return SocialMediaStrategyResponse(
            platform_recommendations=platform_recommendations,
            content_strategy=content_strategy,
            sample_content=sample_content,
            automation_plan=automation_plan,
            growth_tactics=growth_tactics,
            kpis_to_track=kpis_to_track
        )

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate social media strategy: {str(e)}"
        )
