"""
Scoring engine for experiment validation
"""

from typing import Dict, Any

def calculate_validation_score(metrics: Dict[str, Any]) -> float:
    """
    Calculate validation score (0-100) based on metrics.

    Scoring formula:
    - Reply rate (outbound): 30% weight
    - CTR (ads): 20% weight
    - CPL efficiency: 20% weight
    - Signups: 15% weight
    - Positive replies: 15% weight
    """
    score = 0.0
    max_score = 100.0

    # Reply rate component (0-30 points)
    # Good reply rate is 3-5%
    reply_rate = metrics.get('reply_rate', 0)
    if reply_rate > 0:
        # Scale: 0% = 0 points, 5% = 30 points, >5% capped at 30
        reply_score = min(30, (reply_rate / 5) * 30)
        score += reply_score

    # CTR component (0-20 points)
    # Good CTR is 2-3%
    ctr = metrics.get('ctr', 0)
    if ctr > 0:
        # Scale: 0% = 0 points, 3% = 20 points, >3% capped at 20
        ctr_score = min(20, (ctr / 3) * 20)
        score += ctr_score

    # CPL efficiency component (0-20 points)
    # Lower CPL is better, benchmark $50
    cpl = metrics.get('cpl', 0)
    if cpl > 0:
        # Inverse scoring: lower CPL = higher score
        # $100+ = 0 points, $50 = 10 points, $25 = 20 points
        if cpl >= 100:
            cpl_score = 0
        elif cpl <= 25:
            cpl_score = 20
        else:
            cpl_score = 20 * ((100 - cpl) / 75)
        score += cpl_score

    # Signups component (0-15 points)
    # Scale based on absolute numbers
    signups = metrics.get('signups', 0)
    if signups > 0:
        # Scale: 0 = 0 points, 10+ = 15 points
        signup_score = min(15, (signups / 10) * 15)
        score += signup_score

    # Positive replies component (0-15 points)
    positive_replies = metrics.get('positive_replies', 0)
    total_replies = metrics.get('replies', 0)
    if total_replies > 0 and positive_replies > 0:
        # Positive reply ratio
        positive_ratio = (positive_replies / total_replies) * 100
        # Scale: 0% = 0 points, 50% = 15 points
        positive_score = min(15, (positive_ratio / 50) * 15)
        score += positive_score

    # Normalize to 0-100
    return round(min(max_score, score), 2)

def get_score_interpretation(score: float) -> str:
    """Get human-readable interpretation of score."""
    if score >= 80:
        return "🚀 Excellent - Ready to scale"
    elif score >= 60:
        return "✅ Good - Strong potential"
    elif score >= 40:
        return "⚠️ Moderate - Needs optimization"
    elif score >= 20:
        return "❌ Poor - Major changes needed"
    else:
        return "🛑 Very Poor - Consider pivoting"

def calculate_weighted_idea_score(experiment_scores: list[float]) -> float:
    """
    Calculate weighted score for an idea based on its experiments.
    Recent experiments and higher scores are weighted more heavily.
    """
    if not experiment_scores:
        return 0.0

    # Simple average for MVP
    # TODO: Add time-based weighting in future
    return round(sum(experiment_scores) / len(experiment_scores), 2)