"""Intent/emergency type classification using HuggingFace zero-shot model."""

import logging
from typing import Optional

logger = logging.getLogger(__name__)

_pipeline = None
_available = False

EMERGENCY_LABELS = [
    "medical emergency",
    "fire emergency",
    "police or crime emergency",
    "rescue operation",
    "traffic accident",
    "other emergency",
]

LABEL_MAP = {
    "medical emergency": "Medical",
    "fire emergency": "Fire",
    "police or crime emergency": "Police",
    "rescue operation": "Rescue",
    "traffic accident": "Traffic",
    "other emergency": "Other",
}


def load_model():
    """Load the zero-shot classification model from HuggingFace."""
    global _pipeline, _available
    try:
        from transformers import pipeline
        logger.info("Loading zero-shot model: facebook/bart-large-mnli")
        _pipeline = pipeline(
            "zero-shot-classification",
            model="facebook/bart-large-mnli",
            device=-1,  # CPU
        )
        _available = True
        logger.info("Zero-shot intent model loaded successfully.")
    except Exception as e:
        logger.warning(f"Failed to load intent model: {e}. Falling back to keyword-based.")
        _available = False


def classify_intent(text: str, threshold: float = 0.3) -> tuple[list[str], dict[str, float]]:
    """
    Classify emergency type(s) from text.
    Returns:
        (list of emergency types, dict of type → confidence)
    """
    if _available and _pipeline:
        try:
            result = _pipeline(text[:1024], EMERGENCY_LABELS, multi_label=True)
            scores = {}
            types = []
            for label, score in zip(result["labels"], result["scores"]):
                mapped = LABEL_MAP.get(label, label)
                scores[mapped] = round(score, 3)
                if score >= threshold:
                    types.append(mapped)
            if not types:
                types = [max(scores, key=scores.get)]
            return types, scores
        except Exception as e:
            logger.warning(f"Intent classification failed: {e}")
            return _keyword_fallback(text)
    else:
        return _keyword_fallback(text)


import re

def _keyword_fallback(text: str) -> tuple[list[str], dict[str, float]]:
    """Keyword-based emergency type detection as fallback."""
    text_lower = text.lower()
    scores = {
        "Medical": 0.0,
        "Fire": 0.0,
        "Police": 0.0,
        "Rescue": 0.0,
        "Traffic": 0.0,
        "Other": 0.1,
    }

    medical_kw = ["heart attack", "chest pain", "breathing", "blood", "bleeding", "injury", "hurt",
                  "ambulance", "medical", "hospital", "doctor", "seizure", "stroke", "unconscious",
                  "overdose", "allergic", "diabetic", "choking", "pregnant", "labor"]
    fire_kw = ["fire", "burning", "smoke", "flames", "explosion", "gas leak", "arson", "alarm"]
    police_kw = ["robbery", "stealing", "theft", "gun", "weapon", "shooting", "assault", "fight",
                 "break-in", "burglary", "intruder", "threatening", "violence", "kidnapping",
                 "hostage", "domestic", "stalking", "suspicious", "firearm", "rifle", "pistol", "knife"]
    rescue_kw = ["trapped", "drowning", "stuck", "collapsed", "missing", "lost", "rescue",
                 "falling", "fell", "flood", "earthquake", "landslide"]
    traffic_kw = ["car accident", "crash", "collision", "hit and run", "vehicle", "road",
                  "traffic", "rollover", "pedestrian", "motorcycle", "truck"]

    def check_kw(keywords, text):
        count = 0
        for kw in keywords:
            # Use word boundaries to avoid 'firearm' matching 'fire'
            if re.search(r'\b' + re.escape(kw) + r'\b', text):
                count += 1
        return count

    scores["Medical"] += check_kw(medical_kw, text_lower) * 0.2
    scores["Fire"] += check_kw(fire_kw, text_lower) * 0.25
    scores["Police"] += check_kw(police_kw, text_lower) * 0.2
    scores["Rescue"] += check_kw(rescue_kw, text_lower) * 0.2
    scores["Traffic"] += check_kw(traffic_kw, text_lower) * 0.25

    # Normalize
    total = sum(scores.values())
    if total > 0:
        scores = {k: round(v / total, 3) for k, v in scores.items()}

    types = [k for k, v in scores.items() if v >= 0.2]
    if not types:
        types = [max(scores, key=scores.get)]

    return types, scores
