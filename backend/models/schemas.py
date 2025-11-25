"""
Pydantic models for request/response schemas
"""

from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime, date
from enum import Enum
from uuid import UUID

# Enums
class UserRole(str, Enum):
    admin = "admin"
    operator = "operator"

class IdeaStatus(str, Enum):
    draft = "draft"
    testing = "testing"
    validated = "validated"
    killed = "killed"
    scaled = "scaled"

class ExperimentStatus(str, Enum):
    planned = "planned"
    running = "running"
    completed = "completed"
    paused = "paused"

class ExperimentChannel(str, Enum):
    outbound = "outbound"
    ads = "ads"
    both = "both"

class MetricType(str, Enum):
    emails_sent = "emails_sent"
    opens = "opens"
    replies = "replies"
    positive_replies = "positive_replies"
    impressions = "impressions"
    clicks = "clicks"
    spend = "spend"
    conversions = "conversions"
    signups = "signups"
    demos_booked = "demos_booked"
    deals_closed = "deals_closed"

# User schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    role: UserRole = UserRole.operator

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    role: Optional[UserRole] = None

class UserResponse(UserBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Idea schemas
class IdeaBase(BaseModel):
    title: str
    description: str
    vertical: str
    hypothesis: Optional[str] = None
    target_market: Optional[str] = None
    status: IdeaStatus = IdeaStatus.draft

class IdeaCreate(IdeaBase):
    pass

class IdeaUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    vertical: Optional[str] = None
    hypothesis: Optional[str] = None
    target_market: Optional[str] = None
    status: Optional[IdeaStatus] = None

class IdeaResponse(IdeaBase):
    id: UUID
    created_by: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime
    experiment_count: Optional[int] = 0
    avg_validation_score: Optional[float] = None
    best_score: Optional[float] = None

    class Config:
        from_attributes = True

# Experiment schemas
class ExperimentBase(BaseModel):
    name: str
    icp_description: str = Field(..., description="Ideal Customer Profile")
    value_proposition: str
    channel: ExperimentChannel
    status: ExperimentStatus = ExperimentStatus.planned
    lp_headline: Optional[str] = None
    lp_subheadline: Optional[str] = None
    lp_bullets: Optional[List[str]] = None
    lp_cta_text: str = "Get Early Access"
    start_date: Optional[date] = None
    end_date: Optional[date] = None

class ExperimentCreate(ExperimentBase):
    idea_id: UUID

class ExperimentUpdate(BaseModel):
    name: Optional[str] = None
    icp_description: Optional[str] = None
    value_proposition: Optional[str] = None
    channel: Optional[ExperimentChannel] = None
    status: Optional[ExperimentStatus] = None
    lp_headline: Optional[str] = None
    lp_subheadline: Optional[str] = None
    lp_bullets: Optional[List[str]] = None
    lp_cta_text: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None

class ExperimentResponse(ExperimentBase):
    id: UUID
    idea_id: UUID
    validation_score: Optional[float] = None
    created_by: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Metric schemas
class MetricBase(BaseModel):
    metric_type: MetricType
    value: float
    metadata: Optional[Dict[str, Any]] = None

class MetricCreate(MetricBase):
    experiment_id: UUID

class MetricBulkCreate(BaseModel):
    experiment_id: UUID
    metrics: List[MetricBase]

class MetricResponse(MetricBase):
    id: UUID
    experiment_id: UUID
    recorded_at: datetime
    created_at: datetime

    class Config:
        from_attributes = True

# Insight schemas
class InsightBase(BaseModel):
    content: str
    key_findings: Optional[List[str]] = None
    recommendations: Optional[List[str]] = None

class InsightCreate(InsightBase):
    idea_id: Optional[UUID] = None
    experiment_id: Optional[UUID] = None

class InsightGenerate(BaseModel):
    idea_id: Optional[UUID] = None
    experiment_id: Optional[UUID] = None
    include_metrics: bool = True
    include_campaigns: bool = True

class InsightResponse(InsightBase):
    id: UUID
    idea_id: Optional[UUID] = None
    experiment_id: Optional[UUID] = None
    generated_by: str
    created_at: datetime

    class Config:
        from_attributes = True

# Lead schemas
class LeadBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    company: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None

class LeadCreate(LeadBase):
    experiment_id: UUID

class LeadResponse(LeadBase):
    id: UUID
    experiment_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

# Webhook schemas
class OutboundWebhook(BaseModel):
    platform: str  # 'instantly', 'smartlead'
    campaign_id: str
    experiment_id: UUID
    event_type: str  # 'email_sent', 'opened', 'replied'
    data: Dict[str, Any]

# CSV Upload schemas
class CSVUpload(BaseModel):
    experiment_id: UUID
    platform: str  # 'meta', 'google'
    campaign_id: str
    metrics: List[MetricBase]

# Metrics Summary
class MetricsSummary(BaseModel):
    experiment_id: UUID
    experiment_name: str
    emails_sent: float = 0
    opens: float = 0
    replies: float = 0
    positive_replies: float = 0
    impressions: float = 0
    clicks: float = 0
    spend: float = 0
    conversions: float = 0
    signups: float = 0
    demos_booked: float = 0
    reply_rate: float = 0
    ctr: float = 0
    cpl: float = 0

# Landing Page schemas
class LandingPageContent(BaseModel):
    experiment_id: UUID
    headline: str
    subheadline: str
    bullets: List[str]
    cta_text: str
    idea_title: str
    idea_description: str

# Auth schemas
class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# Idea Expansion schemas (for getting started flow)
class IdeaInput(BaseModel):
    """Initial idea input from user - single field"""
    idea: str = Field(..., description="Describe your business idea")

class GeneratedExperiment(BaseModel):
    """AI-generated experiment suggestion"""
    name: str
    icp_description: str
    value_proposition: str
    channel: ExperimentChannel
    hypothesis: str
    lp_headline: str
    lp_subheadline: str
    lp_bullets: List[str]
    lp_cta_text: str

class IdeaExpansionResponse(BaseModel):
    """Response from idea expansion"""
    idea_title: str
    idea_description: str
    vertical: str
    hypothesis: str
    target_market: str
    experiments: List[GeneratedExperiment]

class ExperimentRefineRequest(BaseModel):
    """Request to refine experiments with AI"""
    experiments: List[GeneratedExperiment]
    feedback: str = Field(..., description="User's feedback or instructions for refinement")


# Business Idea Generation schemas (for 10 ideas flow)
class GeneratedBusinessIdea(BaseModel):
    """AI-generated business idea with landing page copy and email sequence"""
    # Core business info
    id: str = Field(..., description="Unique identifier for the idea")
    title: str
    description: str
    target_market: str
    value_proposition: str
    revenue_model: str
    differentiator: str

    # Landing page copy
    hero_headline: Optional[str] = None
    hero_subheadline: Optional[str] = None
    social_proof_1: Optional[str] = None
    benefit_1_headline: Optional[str] = None
    benefit_1_description: Optional[str] = None
    benefit_2_headline: Optional[str] = None
    benefit_2_description: Optional[str] = None
    benefit_3_headline: Optional[str] = None
    benefit_3_description: Optional[str] = None
    testimonial_text: Optional[str] = None
    testimonial_author: Optional[str] = None
    faq_1_question: Optional[str] = None
    faq_1_answer: Optional[str] = None
    faq_2_question: Optional[str] = None
    faq_2_answer: Optional[str] = None
    faq_3_question: Optional[str] = None
    faq_3_answer: Optional[str] = None
    final_cta_headline: Optional[str] = None
    final_cta_button: Optional[str] = None

    # Email sequence
    email_1_subject: Optional[str] = None
    email_1_body: Optional[str] = None
    email_2_subject: Optional[str] = None
    email_2_body: Optional[str] = None
    email_3_subject: Optional[str] = None
    email_3_body: Optional[str] = None
    email_4_subject: Optional[str] = None
    email_4_body: Optional[str] = None


class BusinessIdeasResponse(BaseModel):
    """Response from business ideas generation"""
    original_input: str
    ideas: List[GeneratedBusinessIdea]


class RefineIdeasRequest(BaseModel):
    """Request to refine business ideas with AI"""
    ideas: List[GeneratedBusinessIdea]
    feedback: str = Field(..., description="User's feedback or instructions for refinement")
    refine_ids: Optional[List[str]] = Field(None, description="IDs of specific ideas to refine. If None, refine all.")


class SelectedIdeasRequest(BaseModel):
    """Request to proceed with selected ideas"""
    selected_ids: List[str] = Field(..., description="IDs of ideas selected by the user")


# GTM Strategy schemas
class GTMChannelType(str, Enum):
    """Available GTM channel types"""
    email = "email"
    calls = "calls"
    social_media = "social_media"
    paid_ads = "paid_ads"
    press = "press"
    surveys = "surveys"
    influencer = "influencer"


class ChannelRecommendation(BaseModel):
    """AI-generated channel recommendation with fit score"""
    channel_id: GTMChannelType
    channel_name: str
    fit_score: int = Field(..., ge=0, le=100, description="How well this channel fits (0-100)")
    reasoning: str
    suggested_budget: str
    expected_timeline: str
    priority: str = Field(..., description="high, medium, or low")
    score_change: Optional[str] = None  # For refinement responses


class ChannelSynergy(BaseModel):
    """Synergy between two channels"""
    channels: List[str]
    boost: str
    description: str


class TargetMarketAnalysis(BaseModel):
    """Analysis of the target market"""
    buyer_journey: List[str]
    decision_makers: List[str]
    buying_triggers: List[str]
    preferred_channels: List[str]


class GTMStrategyResponse(BaseModel):
    """Response from GTM strategy analysis"""
    target_market_analysis: TargetMarketAnalysis
    channel_recommendations: List[ChannelRecommendation]
    synergies: List[ChannelSynergy]


class CompetitorInfo(BaseModel):
    """Information about a competitor"""
    name: str
    description: str
    website: Optional[str] = None
    funding_stage: Optional[str] = None
    pricing_model: str
    price_range: str
    marketing_channels: List[str]
    strengths: List[str]
    weaknesses: List[str]


class StrategicRecommendations(BaseModel):
    """Strategic recommendations based on competitive analysis"""
    differentiation_opportunities: List[str]
    pricing_positioning: str
    gtm_channel_gaps: List[str]
    messaging_angles: List[str]


class MarketOverview(BaseModel):
    """Overview of the market"""
    market_maturity: str
    consolidation_risk: str
    key_trends: List[str]


class CompetitiveAnalysisResponse(BaseModel):
    """Response from competitive analysis"""
    competitors: List[CompetitorInfo]
    strategic_recommendations: StrategicRecommendations
    market_overview: MarketOverview


class ChannelContentResponse(BaseModel):
    """Response from channel content generation"""
    channel_id: GTMChannelType
    content: Dict[str, Any]
    tips: List[str]
    estimated_performance: Optional[Dict[str, str]] = None


class GTMAnalyzeRequest(BaseModel):
    """Request to analyze GTM strategy"""
    idea: GeneratedBusinessIdea


class GTMCompetitiveRequest(BaseModel):
    """Request for competitive analysis"""
    idea: GeneratedBusinessIdea


class GTMChannelContentRequest(BaseModel):
    """Request to generate content for a channel"""
    idea: GeneratedBusinessIdea
    channel_id: GTMChannelType
    channel_config: Optional[Dict[str, Any]] = None


class GTMRefineMarketRequest(BaseModel):
    """Request to refine GTM strategy after target market change"""
    idea: GeneratedBusinessIdea
    original_target_market: str
    new_target_market: str
    current_selections: Optional[Dict[str, Any]] = None


class ChangesSummary(BaseModel):
    """Summary of changes when target market is refined"""
    major_changes: List[str]
    recommendations: List[str]


class GTMRefineResponse(BaseModel):
    """Response from GTM refinement after target market change"""
    target_market_analysis: TargetMarketAnalysis
    channel_recommendations: List[ChannelRecommendation]
    changes_summary: ChangesSummary
    synergies: List[ChannelSynergy]


# Social Media Strategy schemas
class AutomationLevel(str, Enum):
    """Automation level for social media strategy"""
    bootstrapped = "bootstrapped"
    semi_automated = "semi_automated"
    fully_automated = "fully_automated"


class SocialPlatform(str, Enum):
    """Available social media platforms"""
    instagram = "instagram"
    tiktok = "tiktok"
    linkedin = "linkedin"
    twitter = "twitter"
    youtube = "youtube"
    facebook = "facebook"


class PlatformRecommendation(BaseModel):
    """Recommendation for a social media platform"""
    platform: SocialPlatform
    fit_score: int = Field(..., ge=0, le=100)
    reasoning: str
    target_audience_overlap: str
    content_types: List[str]
    posting_frequency: str
    best_posting_times: List[str]
    priority: str


class ContentPillar(BaseModel):
    """Content pillar for social media strategy"""
    name: str
    description: str
    percentage: str
    example_topics: List[str]


class HashtagStrategy(BaseModel):
    """Hashtag strategy"""
    branded_hashtags: List[str]
    industry_hashtags: List[str]
    trending_approach: str


class ContentStrategy(BaseModel):
    """Overall content strategy"""
    brand_voice: str
    content_pillars: List[ContentPillar]
    hashtag_strategy: HashtagStrategy


class InstagramPost(BaseModel):
    """Instagram post content"""
    type: str
    caption: str
    visual_description: str
    hook: str
    cta: str


class InstagramContent(BaseModel):
    """Instagram content"""
    posts: List[InstagramPost]
    bio: str
    highlight_covers: List[str]


class TikTokVideo(BaseModel):
    """TikTok video content"""
    concept: str
    hook: str
    script: str
    trending_sound_suggestion: str
    hashtags: List[str]


class TikTokContent(BaseModel):
    """TikTok content"""
    videos: List[TikTokVideo]
    bio: str


class LinkedInPost(BaseModel):
    """LinkedIn post content"""
    type: str
    content: str
    hook: str
    cta: str


class LinkedInContent(BaseModel):
    """LinkedIn content"""
    posts: List[LinkedInPost]
    headline: str
    about: str


class Tweet(BaseModel):
    """Twitter/X post content"""
    content: str
    thread: Optional[List[str]] = None


class TwitterContent(BaseModel):
    """Twitter content"""
    tweets: List[Tweet]
    bio: str


class YouTubeVideo(BaseModel):
    """YouTube video content"""
    title: str
    description: str
    script_outline: List[str]
    thumbnail_concept: str
    tags: List[str]


class YouTubeContent(BaseModel):
    """YouTube content"""
    videos: List[YouTubeVideo]
    channel_description: str


class SampleContent(BaseModel):
    """Sample content for all platforms"""
    instagram: Optional[InstagramContent] = None
    tiktok: Optional[TikTokContent] = None
    linkedin: Optional[LinkedInContent] = None
    twitter: Optional[TwitterContent] = None
    youtube: Optional[YouTubeContent] = None


class AutomationTool(BaseModel):
    """Recommended automation tool"""
    name: str
    purpose: str
    cost: str
    setup_time: str


class WorkflowStep(BaseModel):
    """Workflow step for social media"""
    step: int
    task: str
    frequency: str
    time_required: str
    can_automate: bool


class AutomationPlan(BaseModel):
    """Automation plan for social media"""
    level: AutomationLevel
    tools_recommended: List[AutomationTool]
    workflow: List[WorkflowStep]
    estimated_time_investment: str
    estimated_cost: str


class GrowthTactic(BaseModel):
    """Growth tactic for social media"""
    tactic: str
    description: str
    expected_impact: str
    effort_level: str


class KPIToTrack(BaseModel):
    """KPI to track for social media"""
    metric: str
    target: str
    tracking_method: str


class SocialMediaStrategyResponse(BaseModel):
    """Complete social media strategy response"""
    platform_recommendations: List[PlatformRecommendation]
    content_strategy: ContentStrategy
    sample_content: SampleContent
    automation_plan: AutomationPlan
    growth_tactics: List[GrowthTactic]
    kpis_to_track: List[KPIToTrack]


class SocialMediaStrategyRequest(BaseModel):
    """Request for social media strategy generation"""
    idea: GeneratedBusinessIdea
    automation_level: AutomationLevel
    platforms: Optional[List[SocialPlatform]] = None  # If None, AI recommends all