"""
LLM service for generating GTM insights
"""

import os
from typing import Dict, Any, List, Tuple
import json
from dotenv import load_dotenv
from openai import OpenAI
from services.prompts import get_system_message, get_user_prompt, get_model_config

load_dotenv()

# Configure OpenAI client (using new SDK pattern)
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

async def generate_gtm_insights(context_data: Dict[str, Any]) -> Tuple[str, List[str], List[str]]:
    """
    Generate GTM insights using OpenAI GPT-4 Turbo.

    Returns:
        - insight_content: Main insight text
        - key_findings: List of key findings
        - recommendations: List of actionable recommendations
    """
    try:
        # Build context prompt
        prompt = build_insight_prompt(context_data)

        # Call OpenAI API
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {
                    "role": "system",
                    "content": """You are a go-to-market (GTM) strategist analyzing business experiments.
                    Provide actionable insights based on metrics and campaign data.
                    Focus on what's working, what's not, and specific improvements.
                    Be concise and data-driven."""
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            response_format={"type": "json_object"}
        )

        # Parse response
        result = json.loads(response.choices[0].message.content)

        insight_content = result.get("insight", "")
        key_findings = result.get("key_findings", [])
        recommendations = result.get("recommendations", [])

        return insight_content, key_findings, recommendations

    except Exception as e:
        # Fallback to basic insights if OpenAI fails
        return generate_fallback_insights(context_data)

def build_insight_prompt(context_data: Dict[str, Any]) -> str:
    """Build prompt for LLM based on context data."""
    prompt_parts = []

    # Add experiment context
    if 'experiment' in context_data:
        exp = context_data['experiment']
        prompt_parts.append(f"""
        Experiment: {exp.get('name')}
        ICP: {exp.get('icp_description')}
        Value Proposition: {exp.get('value_proposition')}
        Channel: {exp.get('channel')}
        Status: {exp.get('status')}
        """)

        # Add idea context if available
        if 'ideas' in exp:
            idea = exp['ideas']
            prompt_parts.append(f"""
            Idea: {idea.get('title')}
            Description: {idea.get('description')}
            Vertical: {idea.get('vertical')}
            Hypothesis: {idea.get('hypothesis')}
            """)

    # Add metrics data
    if 'metrics' in context_data:
        metrics = context_data['metrics']
        prompt_parts.append(f"""
        Metrics Performance:
        - Emails Sent: {metrics.get('emails_sent', 0)}
        - Reply Rate: {metrics.get('reply_rate', 0):.2f}%
        - Positive Replies: {metrics.get('positive_replies', 0)}
        - Impressions: {metrics.get('impressions', 0)}
        - CTR: {metrics.get('ctr', 0):.2f}%
        - CPL: ${metrics.get('cpl', 0):.2f}
        - Signups: {metrics.get('signups', 0)}
        """)

    # Add campaign data
    if 'outbound_campaigns' in context_data:
        campaigns = context_data['outbound_campaigns']
        if campaigns:
            subject_lines = []
            for camp in campaigns:
                if 'subject_lines' in camp and camp['subject_lines']:
                    subject_lines.extend(camp['subject_lines'])
            if subject_lines:
                prompt_parts.append(f"""
                Email Subject Lines Used:
                {json.dumps(subject_lines[:5], indent=2)}
                """)

    # Add request for structured output
    prompt_parts.append("""
    Based on this data, provide:
    1. A comprehensive insight about what's working and what's not (2-3 paragraphs)
    2. 3-5 key findings (as a list)
    3. 3-5 specific, actionable recommendations (as a list)

    Return as JSON with keys: "insight", "key_findings", "recommendations"
    """)

    return "\n".join(prompt_parts)

def generate_fallback_insights(context_data: Dict[str, Any]) -> Tuple[str, List[str], List[str]]:
    """Generate basic insights without LLM if API fails."""
    insight_parts = []
    key_findings = []
    recommendations = []

    # Analyze metrics if available
    if 'metrics' in context_data:
        metrics = context_data['metrics']
        reply_rate = metrics.get('reply_rate', 0)
        ctr = metrics.get('ctr', 0)
        signups = metrics.get('signups', 0)

        # Generate basic insights based on thresholds
        if reply_rate > 3:
            insight_parts.append("Strong email engagement with above-average reply rates.")
            key_findings.append(f"Reply rate of {reply_rate:.2f}% exceeds industry benchmark")
        elif reply_rate > 0:
            insight_parts.append("Moderate email engagement, room for improvement.")
            recommendations.append("Test more compelling subject lines and personalization")

        if ctr > 2:
            insight_parts.append("Good ad performance with solid click-through rates.")
            key_findings.append(f"CTR of {ctr:.2f}% indicates strong ad relevance")
        elif ctr > 0:
            insight_parts.append("Ad performance could be optimized.")
            recommendations.append("Refine ad copy and targeting parameters")

        if signups > 5:
            insight_parts.append("Landing page is converting well.")
            key_findings.append(f"{signups} signups show product-market fit potential")
        else:
            recommendations.append("Improve landing page copy and value proposition clarity")

    # Default insight if no metrics
    if not insight_parts:
        insight_parts.append("Insufficient data for detailed analysis. Continue running experiments to gather more metrics.")

    # Default recommendations
    if not recommendations:
        recommendations = [
            "Gather more data through continued experimentation",
            "A/B test different value propositions",
            "Expand to additional channels for validation"
        ]

    insight_content = " ".join(insight_parts)
    return insight_content, key_findings, recommendations

async def generate_landing_page_copy(
    idea_title: str,
    idea_description: str,
    icp_description: str,
    value_proposition: str
) -> Dict[str, Any]:
    """Generate landing page copy using LLM."""
    try:
        prompt = f"""
        Create compelling landing page copy for this business idea:

        Idea: {idea_title}
        Description: {idea_description}
        Target Customer (ICP): {icp_description}
        Value Proposition: {value_proposition}

        Generate:
        1. A powerful headline (10-15 words)
        2. A supporting subheadline (20-30 words)
        3. Three compelling value proposition bullets (15-20 words each)
        4. A strong CTA text (2-5 words)

        Return as JSON with keys: "headline", "subheadline", "bullets" (array), "cta_text"
        """

        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert copywriter specializing in B2B landing pages. Write clear, compelling copy that converts."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            response_format={"type": "json_object"}
        )

        return json.loads(response.choices[0].message.content)

    except Exception:
        # Fallback copy
        return {
            "headline": f"{idea_title} - Transform Your Business",
            "subheadline": f"{value_proposition}",
            "bullets": [
                "Reduce costs and increase efficiency",
                "Get started in minutes, not months",
                "Trusted by leading companies"
            ],
            "cta_text": "Get Early Access"
        }


async def expand_idea_to_experiments(idea: str) -> Dict[str, Any]:
    """
    Expand a business idea into structured experiments using AI.

    Returns a complete idea with multiple experiment suggestions.
    """
    try:
        prompt = f"""
        Analyze this business idea and create a structured validation plan:

        IDEA: {idea}

        Generate:
        1. A concise idea title (5-10 words)
        2. A detailed idea description (2-3 sentences)
        3. The vertical/industry this falls into
        4. A testable hypothesis statement
        5. Target market description
        6. 3 different experiments to validate this idea, each with:
           - name: descriptive experiment name
           - icp_description: detailed ideal customer profile
           - value_proposition: specific value prop for this segment
           - channel: either "outbound", "ads", or "both"
           - hypothesis: specific hypothesis this experiment tests
           - lp_headline: landing page headline (10-15 words)
           - lp_subheadline: landing page subheadline (20-30 words)
           - lp_bullets: array of 3 value proposition bullets
           - lp_cta_text: call to action text (2-5 words)

        Make experiments diverse:
        - One targeting early adopters/innovators
        - One targeting a specific industry vertical
        - One testing a different channel or positioning

        Return as JSON with this exact structure:
        {{
            "idea_title": "string",
            "idea_description": "string",
            "vertical": "string",
            "hypothesis": "string",
            "target_market": "string",
            "experiments": [
                {{
                    "name": "string",
                    "icp_description": "string",
                    "value_proposition": "string",
                    "channel": "outbound" | "ads" | "both",
                    "hypothesis": "string",
                    "lp_headline": "string",
                    "lp_subheadline": "string",
                    "lp_bullets": ["string", "string", "string"],
                    "lp_cta_text": "string"
                }}
            ]
        }}
        """

        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {
                    "role": "system",
                    "content": """You are a startup strategist and go-to-market expert.
                    Help entrepreneurs validate their business ideas through structured experimentation.
                    Create diverse, actionable experiments that test different aspects of product-market fit.
                    Be specific and practical in your suggestions."""
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            response_format={"type": "json_object"}
        )

        return json.loads(response.choices[0].message.content)

    except Exception as e:
        # Fallback with basic structure
        return generate_fallback_experiments(idea)


async def refine_experiments(
    experiments: List[Dict[str, Any]],
    feedback: str
) -> List[Dict[str, Any]]:
    """
    Refine experiments based on user feedback.
    """
    try:
        prompt = f"""
        Here are the current experiments:
        {json.dumps(experiments, indent=2)}

        User feedback/instructions:
        {feedback}

        Refine these experiments based on the feedback. Keep the same structure but improve them.
        Return the refined experiments as a JSON array with the same structure.

        Return as JSON:
        {{
            "experiments": [...]
        }}
        """

        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {
                    "role": "system",
                    "content": "You are a startup strategist helping refine go-to-market experiments. Apply the user's feedback thoughtfully while maintaining practical, testable experiments."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            response_format={"type": "json_object"}
        )

        result = json.loads(response.choices[0].message.content)
        return result.get("experiments", experiments)

    except Exception:
        return experiments


def generate_fallback_experiments(idea: str) -> Dict[str, Any]:
    """Generate basic experiments without LLM if API fails."""
    idea_short = idea[:100] if len(idea) > 100 else idea
    return {
        "idea_title": f"Validation for: {idea_short}",
        "idea_description": idea[:300] if len(idea) > 300 else idea,
        "vertical": "Technology",
        "hypothesis": f"We believe customers will adopt this solution: {idea_short}",
        "target_market": "Early adopters and innovators",
        "experiments": [
            {
                "name": "Early Adopter Outreach",
                "icp_description": "Tech-savvy early adopters who actively seek new solutions",
                "value_proposition": idea_short,
                "channel": "outbound",
                "hypothesis": "Early adopters will respond positively to direct outreach",
                "lp_headline": "Transform How You Work",
                "lp_subheadline": "A better way to solve your problem",
                "lp_bullets": [
                    "Save time and reduce friction",
                    "Get started in minutes",
                    "Join innovative teams already using this"
                ],
                "lp_cta_text": "Get Early Access"
            },
            {
                "name": "Paid Acquisition Test",
                "icp_description": "People searching for solutions online",
                "value_proposition": idea_short,
                "channel": "ads",
                "hypothesis": "Paid ads will generate qualified leads at acceptable CPL",
                "lp_headline": "Stop Struggling With This Problem",
                "lp_subheadline": "Finally, a solution that works",
                "lp_bullets": [
                    "Proven results from real users",
                    "Easy setup, no learning curve",
                    "Risk-free trial available"
                ],
                "lp_cta_text": "Start Free Trial"
            },
            {
                "name": "Multi-Channel Campaign",
                "icp_description": "Decision makers looking for better solutions",
                "value_proposition": idea_short,
                "channel": "both",
                "hypothesis": "Combining channels will improve conversion rates",
                "lp_headline": "Your Team Deserves Better",
                "lp_subheadline": "See why leading teams choose us",
                "lp_bullets": [
                    "Enterprise-grade reliability",
                    "Dedicated support included",
                    "Scales with your growth"
                ],
                "lp_cta_text": "Book a Demo"
            }
        ]
    }


async def generate_business_ideas(idea: str) -> Dict[str, Any]:
    """
    Generate 10 business idea variations from a single user input.

    Uses prompts from backend/prompts/business_ideas.yaml - edit that file to change the prompt.

    Returns a dictionary with original_input and list of 10 business ideas.
    """
    try:
        # Load prompt configuration from YAML
        system_message = get_system_message("business_ideas")
        user_prompt = get_user_prompt("business_ideas", idea=idea)
        model_config = get_model_config("business_ideas")

        response = client.chat.completions.create(
            model=model_config['model'],
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": user_prompt}
            ],
            temperature=model_config.get('temperature', 0.7),
            max_tokens=model_config.get('max_tokens', 4000),
            response_format=model_config.get('response_format', {"type": "json_object"})
        )

        result = json.loads(response.choices[0].message.content)

        return {
            "original_input": idea,
            "ideas": result.get("ideas", [])
        }

    except Exception as e:
        # Re-raise the exception so the frontend knows OpenAI failed
        raise Exception(f"OpenAI API error: {str(e)}")


async def refine_business_ideas(
    ideas: List[Dict[str, Any]],
    feedback: str,
    refine_ids: List[str] = None
) -> List[Dict[str, Any]]:
    """
    Refine business ideas based on user feedback.
    Can refine all ideas or specific ones based on refine_ids.

    Uses prompts from backend/prompts/refine_ideas.yaml - edit that file to change the prompt.
    """
    try:
        # Filter to only the ideas we want to refine
        if refine_ids:
            ideas_to_refine = [i for i in ideas if i.get("id") in refine_ids]
        else:
            ideas_to_refine = ideas

        # Load prompt configuration from YAML
        system_message = get_system_message("refine_ideas")
        user_prompt = get_user_prompt(
            "refine_ideas",
            ideas=json.dumps(ideas_to_refine, indent=2),
            feedback=feedback
        )
        model_config = get_model_config("refine_ideas")

        response = client.chat.completions.create(
            model=model_config['model'],
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": user_prompt}
            ],
            temperature=model_config.get('temperature', 0.6),
            max_tokens=model_config.get('max_tokens', 4000),
            response_format=model_config.get('response_format', {"type": "json_object"})
        )

        result = json.loads(response.choices[0].message.content)
        refined_ideas = result.get("ideas", ideas_to_refine)

        # Merge back with ideas that weren't refined
        if refine_ids:
            # Create a dict for quick lookup
            refined_dict = {i["id"]: i for i in refined_ideas}
            # Return all ideas in original order, replacing refined ones
            return [refined_dict.get(i["id"], i) if i["id"] in refine_ids else i for i in ideas]

        return refined_ideas

    except Exception as e:
        # Re-raise the exception so the frontend knows OpenAI failed
        raise Exception(f"OpenAI API error: {str(e)}")


async def generate_landing_page_for_idea(idea: Dict[str, Any]) -> Dict[str, Any]:
    """
    Generate landing page copy for a single business idea.

    This is called after the user confirms their selected ideas.
    Uses prompts from backend/prompts/generate_landing_page.yaml.

    Returns the idea with added landing page copy fields.
    """
    try:
        # Load prompt configuration from YAML
        system_message = get_system_message("generate_landing_page")
        user_prompt = get_user_prompt(
            "generate_landing_page",
            title=idea.get("title", ""),
            description=idea.get("description", ""),
            target_market=idea.get("target_market", ""),
            value_proposition=idea.get("value_proposition", ""),
            revenue_model=idea.get("revenue_model", ""),
            differentiator=idea.get("differentiator", "")
        )
        model_config = get_model_config("generate_landing_page")

        response = client.chat.completions.create(
            model=model_config['model'],
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": user_prompt}
            ],
            temperature=model_config.get('temperature', 0.7),
            max_tokens=model_config.get('max_tokens', 2000),
            response_format=model_config.get('response_format', {"type": "json_object"})
        )

        copy_data = json.loads(response.choices[0].message.content)

        # Merge copy data into the idea
        return {**idea, **copy_data}

    except Exception as e:
        # Re-raise the exception so the frontend knows OpenAI failed
        raise Exception(f"OpenAI API error generating landing page: {str(e)}")


async def generate_landing_pages_for_ideas(ideas: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """
    Generate landing page copy for multiple business ideas.

    Returns the ideas with added landing page copy fields.
    """
    results = []
    for idea in ideas:
        idea_with_copy = await generate_landing_page_for_idea(idea)
        results.append(idea_with_copy)
    return results


async def refine_landing_page(
    idea: Dict[str, Any],
    feedback: str
) -> Dict[str, Any]:
    """
    Refine landing page copy based on user feedback or style preferences.

    Uses prompts from backend/prompts/refine_landing_page.yaml.

    Returns the idea with updated landing page copy fields.
    """
    try:
        # Extract current landing page copy
        current_copy = {
            "hero_headline": idea.get("hero_headline", ""),
            "hero_subheadline": idea.get("hero_subheadline", ""),
            "social_proof_1": idea.get("social_proof_1", ""),
            "benefit_1_headline": idea.get("benefit_1_headline", ""),
            "benefit_1_description": idea.get("benefit_1_description", ""),
            "benefit_2_headline": idea.get("benefit_2_headline", ""),
            "benefit_2_description": idea.get("benefit_2_description", ""),
            "benefit_3_headline": idea.get("benefit_3_headline", ""),
            "benefit_3_description": idea.get("benefit_3_description", ""),
            "testimonial_text": idea.get("testimonial_text", ""),
            "testimonial_author": idea.get("testimonial_author", ""),
            "faq_1_question": idea.get("faq_1_question", ""),
            "faq_1_answer": idea.get("faq_1_answer", ""),
            "faq_2_question": idea.get("faq_2_question", ""),
            "faq_2_answer": idea.get("faq_2_answer", ""),
            "faq_3_question": idea.get("faq_3_question", ""),
            "faq_3_answer": idea.get("faq_3_answer", ""),
            "final_cta_headline": idea.get("final_cta_headline", ""),
            "final_cta_button": idea.get("final_cta_button", "")
        }

        # Load prompt configuration from YAML
        system_message = get_system_message("refine_landing_page")
        user_prompt = get_user_prompt(
            "refine_landing_page",
            current_copy=json.dumps(current_copy, indent=2),
            feedback=feedback
        )
        model_config = get_model_config("refine_landing_page")

        response = client.chat.completions.create(
            model=model_config['model'],
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": user_prompt}
            ],
            temperature=model_config.get('temperature', 0.6),
            max_tokens=model_config.get('max_tokens', 2000),
            response_format=model_config.get('response_format', {"type": "json_object"})
        )

        refined_copy = json.loads(response.choices[0].message.content)

        # Merge refined copy back into the idea
        return {**idea, **refined_copy}

    except Exception as e:
        raise Exception(f"OpenAI API error refining landing page: {str(e)}")


# =============================================================================
# GTM Strategy Functions
# =============================================================================

async def analyze_gtm_strategy(idea: Dict[str, Any]) -> Dict[str, Any]:
    """
    Analyze a business idea and recommend GTM channels with fit scores.

    Uses prompts from backend/prompts/analyze_gtm_strategy.yaml.

    Returns target market analysis, channel recommendations, and synergies.
    """
    try:
        system_message = get_system_message("analyze_gtm_strategy")
        user_prompt = get_user_prompt(
            "analyze_gtm_strategy",
            title=idea.get("title", ""),
            description=idea.get("description", ""),
            target_market=idea.get("target_market", ""),
            value_proposition=idea.get("value_proposition", ""),
            revenue_model=idea.get("revenue_model", ""),
            differentiator=idea.get("differentiator", "")
        )
        model_config = get_model_config("analyze_gtm_strategy")

        response = client.chat.completions.create(
            model=model_config['model'],
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": user_prompt}
            ],
            temperature=model_config.get('temperature', 0.7),
            max_tokens=model_config.get('max_tokens', 3000),
            response_format=model_config.get('response_format', {"type": "json_object"})
        )

        return json.loads(response.choices[0].message.content)

    except Exception as e:
        raise Exception(f"OpenAI API error analyzing GTM strategy: {str(e)}")


async def generate_competitive_analysis(idea: Dict[str, Any]) -> Dict[str, Any]:
    """
    Generate competitive analysis for a business idea.

    Uses prompts from backend/prompts/competitive_analysis.yaml.

    Returns competitors, strategic recommendations, and market overview.
    """
    try:
        system_message = get_system_message("competitive_analysis")
        user_prompt = get_user_prompt(
            "competitive_analysis",
            title=idea.get("title", ""),
            description=idea.get("description", ""),
            target_market=idea.get("target_market", ""),
            value_proposition=idea.get("value_proposition", ""),
            revenue_model=idea.get("revenue_model", ""),
            differentiator=idea.get("differentiator", "")
        )
        model_config = get_model_config("competitive_analysis")

        response = client.chat.completions.create(
            model=model_config['model'],
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": user_prompt}
            ],
            temperature=model_config.get('temperature', 0.7),
            max_tokens=model_config.get('max_tokens', 3000),
            response_format=model_config.get('response_format', {"type": "json_object"})
        )

        return json.loads(response.choices[0].message.content)

    except Exception as e:
        raise Exception(f"OpenAI API error generating competitive analysis: {str(e)}")


async def generate_channel_content(
    idea: Dict[str, Any],
    channel_id: str,
    channel_config: Dict[str, Any] = None
) -> Dict[str, Any]:
    """
    Generate content for a specific GTM channel.

    Uses prompts from backend/prompts/generate_channel_content.yaml.

    Returns channel-specific content (emails, scripts, ads, etc.).
    """
    try:
        system_message = get_system_message("generate_channel_content")
        user_prompt = get_user_prompt(
            "generate_channel_content",
            channel_id=channel_id,
            title=idea.get("title", ""),
            description=idea.get("description", ""),
            target_market=idea.get("target_market", ""),
            value_proposition=idea.get("value_proposition", ""),
            differentiator=idea.get("differentiator", ""),
            channel_config=json.dumps(channel_config or {}, indent=2)
        )
        model_config = get_model_config("generate_channel_content")

        response = client.chat.completions.create(
            model=model_config['model'],
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": user_prompt}
            ],
            temperature=model_config.get('temperature', 0.7),
            max_tokens=model_config.get('max_tokens', 3000),
            response_format=model_config.get('response_format', {"type": "json_object"})
        )

        return json.loads(response.choices[0].message.content)

    except Exception as e:
        raise Exception(f"OpenAI API error generating channel content: {str(e)}")


async def refine_gtm_for_target_market(
    idea: Dict[str, Any],
    original_target_market: str,
    new_target_market: str,
    current_selections: Dict[str, Any] = None
) -> Dict[str, Any]:
    """
    Re-analyze GTM strategy when the target market changes.

    Uses prompts from backend/prompts/refine_target_market.yaml.

    Returns updated recommendations with change summary.
    """
    try:
        system_message = get_system_message("refine_target_market")
        user_prompt = get_user_prompt(
            "refine_target_market",
            title=idea.get("title", ""),
            description=idea.get("description", ""),
            value_proposition=idea.get("value_proposition", ""),
            revenue_model=idea.get("revenue_model", ""),
            differentiator=idea.get("differentiator", ""),
            original_target_market=original_target_market,
            new_target_market=new_target_market,
            current_selections=json.dumps(current_selections or {}, indent=2)
        )
        model_config = get_model_config("refine_target_market")

        response = client.chat.completions.create(
            model=model_config['model'],
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": user_prompt}
            ],
            temperature=model_config.get('temperature', 0.7),
            max_tokens=model_config.get('max_tokens', 3000),
            response_format=model_config.get('response_format', {"type": "json_object"})
        )

        return json.loads(response.choices[0].message.content)

    except Exception as e:
        raise Exception(f"OpenAI API error refining GTM for target market: {str(e)}")


# =============================================================================
# Social Media Strategy Functions
# =============================================================================

async def generate_social_media_strategy(
    idea: Dict[str, Any],
    automation_level: str,
    platforms: List[str] = None
) -> Dict[str, Any]:
    """
    Generate comprehensive social media strategy for a business idea.

    Uses prompts from backend/prompts/social_media_strategy.yaml.

    Returns platform recommendations, content strategy, sample content, and automation plan.
    """
    try:
        system_message = get_system_message("social_media_strategy")
        user_prompt = get_user_prompt(
            "social_media_strategy",
            title=idea.get("title", ""),
            description=idea.get("description", ""),
            target_market=idea.get("target_market", ""),
            value_proposition=idea.get("value_proposition", ""),
            differentiator=idea.get("differentiator", ""),
            automation_level=automation_level,
            platforms=json.dumps(platforms) if platforms else "All platforms - recommend the best ones"
        )
        model_config = get_model_config("social_media_strategy")

        response = client.chat.completions.create(
            model=model_config['model'],
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": user_prompt}
            ],
            temperature=model_config.get('temperature', 0.8),
            max_tokens=model_config.get('max_tokens', 4000),
            response_format=model_config.get('response_format', {"type": "json_object"})
        )

        return json.loads(response.choices[0].message.content)

    except Exception as e:
        raise Exception(f"OpenAI API error generating social media strategy: {str(e)}")