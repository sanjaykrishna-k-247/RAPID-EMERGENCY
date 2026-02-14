"""Emotion detection using HuggingFace distilroberta model."""

import logging
from typing import Optional

logger = logging.getLogger(__name__)

_pipeline = None
_available = False


def load_model():
    """Load the emotion classification model from HuggingFace."""
    global _pipeline, _available
    try:
        from transformers import pipeline
        logger.info("Loading emotion model: j-hartmann/emotion-english-distilroberta-base")
        _pipeline = pipeline(
            "text-classification",
            model="j-hartmann/emotion-english-distilroberta-base",
            top_k=None,
            device=-1,  # CPU
        )
        _available = True
        logger.info("Emotion model loaded successfully.")
    except Exception as e:
        logger.warning(f"Failed to load emotion model: {e}. Falling back to keyword-based.")
        _available = False


def detect_emotion(text: str) -> dict:
    """
    Detect emotions from text.
    Returns dict of emotion → confidence (0-1).
    """
    if _available and _pipeline:
        try:
            results = _pipeline(text[:512])  # Truncate for model limit
            if results and isinstance(results[0], list):
                emotions = {r["label"]: round(r["score"], 3) for r in results[0]}
            elif results:
                emotions = {r["label"]: round(r["score"], 3) for r in results}
            else:
                emotions = _keyword_fallback(text)
            return emotions
        except Exception as e:
            logger.warning(f"Emotion detection failed: {e}")
            return _keyword_fallback(text)
    else:
        return _keyword_fallback(text)


def get_dominant_emotion(emotions: dict) -> tuple[str, float]:
    """Returns (emotion_label, confidence) of the strongest emotion."""
    if not emotions:
        return ("neutral", 0.0)
    top = max(emotions, key=emotions.get)
    return (top, emotions[top])


def _keyword_fallback(text: str) -> dict:
    """Simple keyword-based emotion detection as fallback."""
    text_lower = text.lower()

    scores = {
        "fear": 0.0,
        "anger": 0.0,
        "sadness": 0.0,
        "joy": 0.0,
        "surprise": 0.0,
        "disgust": 0.0,
        "neutral": 0.3,
    }

    panic_words = ["help", "please", "hurry", "scared", "terrified", "panic", "afraid", "emergency", "dying", "save"]
    anger_words = ["attack", "fight", "angry", "violent", "assault", "hit", "weapon"]
    sadness_words = ["hurt", "pain", "cry", "lost", "dead", "died", "killed"]
    fear_words = ["gun", "knife", "fire", "trapped", "drowning", "bleeding", "shooting"]

    for w in panic_words:
        if w in text_lower:
            scores["fear"] += 0.15
    for w in anger_words:
        if w in text_lower:
            scores["anger"] += 0.15
    for w in sadness_words:
        if w in text_lower:
            scores["sadness"] += 0.15
    for w in fear_words:
        if w in text_lower:
            scores["fear"] += 0.1

    # Normalize
    total = sum(scores.values())
    if total > 0:
        scores = {k: round(v / total, 3) for k, v in scores.items()}

    return scores
