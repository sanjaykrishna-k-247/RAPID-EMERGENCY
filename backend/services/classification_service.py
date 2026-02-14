"""Classification service — orchestrates intent classification."""

import logging
from ml.intent_model import classify_intent

logger = logging.getLogger(__name__)


def classify_emergency(text: str) -> dict:
    """
    Classify emergency type(s) from call text.
    Returns dict with types, scores, and top classification confidence.
    """
    types, scores = classify_intent(text)

    top_confidence = max(scores.values()) if scores else 0.0

    return {
        "emergency_types": types,
        "type_scores": scores,
        "classification_confidence": round(top_confidence * 100, 1),
    }
