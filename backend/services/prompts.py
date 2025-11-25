"""
Prompt management service - loads and manages prompts from YAML files.

This allows easy editing and version tracking of prompts without touching code.
"""

import os
import yaml
from typing import Dict, Any, Optional
from pathlib import Path
import logging

logger = logging.getLogger(__name__)

# Cache for loaded prompts
_prompt_cache: Dict[str, Dict[str, Any]] = {}

PROMPTS_DIR = Path(__file__).parent.parent / "prompts"


def load_prompt(name: str, reload: bool = False) -> Dict[str, Any]:
    """
    Load a prompt configuration from YAML file.

    Args:
        name: Name of the prompt file (without .yaml extension)
        reload: Force reload from disk even if cached

    Returns:
        Dictionary with prompt configuration
    """
    if name in _prompt_cache and not reload:
        return _prompt_cache[name]

    prompt_path = PROMPTS_DIR / f"{name}.yaml"

    if not prompt_path.exists():
        raise FileNotFoundError(f"Prompt file not found: {prompt_path}")

    with open(prompt_path, 'r') as f:
        prompt_config = yaml.safe_load(f)

    _prompt_cache[name] = prompt_config
    logger.info(f"Loaded prompt '{name}' v{prompt_config.get('version', 'unknown')}")

    return prompt_config


def get_system_message(name: str) -> str:
    """Get the system message for a prompt."""
    config = load_prompt(name)
    return config.get('system_message', '')


def get_user_prompt(name: str, **kwargs) -> str:
    """
    Get the user prompt template with variables filled in.

    Args:
        name: Prompt name
        **kwargs: Variables to substitute in the template
    """
    config = load_prompt(name)
    template = config.get('user_prompt', '')

    # Substitute variables
    for key, value in kwargs.items():
        template = template.replace(f"{{{key}}}", str(value))

    return template


def get_model_config(name: str) -> Dict[str, Any]:
    """Get model configuration for a prompt."""
    config = load_prompt(name)
    return {
        'model': config.get('model', 'gpt-4o'),
        'temperature': config.get('temperature', 0.7),
        'max_tokens': config.get('max_tokens', 4000),
        'response_format': config.get('response_format', {'type': 'json_object'})
    }


def reload_all_prompts():
    """Reload all prompts from disk. Useful during development."""
    global _prompt_cache
    _prompt_cache = {}

    for prompt_file in PROMPTS_DIR.glob("*.yaml"):
        name = prompt_file.stem
        load_prompt(name, reload=True)

    logger.info(f"Reloaded {len(_prompt_cache)} prompts")


def list_prompts() -> Dict[str, Dict[str, str]]:
    """List all available prompts with their versions and descriptions."""
    prompts = {}

    for prompt_file in PROMPTS_DIR.glob("*.yaml"):
        name = prompt_file.stem
        config = load_prompt(name)
        prompts[name] = {
            'version': config.get('version', 'unknown'),
            'description': config.get('description', ''),
            'model': config.get('model', 'gpt-4o')
        }

    return prompts
