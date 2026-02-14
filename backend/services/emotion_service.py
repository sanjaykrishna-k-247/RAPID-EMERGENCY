"""Emotion detection service — wraps the emotion ML model."""

import logging
from ml.emotion_model import detect_emotion, get_dominant_emotion

logger = logging.getLogger(__name__)


def analyze_emotion(text: str) -> dict:
    """
    Analyze emotional content of emergency call text.
    Returns dict with emotions, dominant emotion, and confidence.
    """
    emotions = detect_emotion(text)
    dominant, confidence = get_dominant_emotion(emotions)

    return {
        "emotions": emotions,
        "dominant_emotion": dominant,
        "emotion_confidence": round(confidence * 100, 1),
    }
