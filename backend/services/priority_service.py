"""Priority scoring service — orchestrates priority assessment."""

import logging
from ml.priority_model import compute_priority

logger = logging.getLogger(__name__)


def assess_priority(text: str, emergency_types: list[str], emotion: dict) -> dict:
    """
    Assess priority level for an emergency call.
    Returns dict with priority level, score, and risk flags.
    """
    return compute_priority(text, emergency_types, emotion)
