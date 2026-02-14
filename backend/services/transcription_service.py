"""Transcription service — processes text input and detects language."""

import logging
import re
from langdetect import detect, LangDetectException

logger = logging.getLogger(__name__)

LANG_NAMES = {
    "en": "English", "es": "Spanish", "hi": "Hindi", "zh-cn": "Mandarin",
    "zh-tw": "Mandarin", "fr": "French", "ar": "Arabic", "pt": "Portuguese",
    "de": "German", "ja": "Japanese", "ko": "Korean", "ru": "Russian",
}


def process_text(text: str) -> dict:
    """
    Process incoming call text.
    Returns dict with cleaned text, detected language, confidence, and word count.
    """
    cleaned = _clean_text(text)
    language = _detect_language(cleaned)
    word_count = len(cleaned.split())

    # Simulate transcription confidence based on text quality
    confidence = _estimate_confidence(cleaned)

    return {
        "text": cleaned,
        "language": language,
        "language_name": LANG_NAMES.get(language, language),
        "confidence": round(confidence, 2),
        "word_count": word_count,
    }


def _clean_text(text: str) -> str:
    """Clean and normalize text."""
    text = text.strip()
    text = re.sub(r'\s+', ' ', text)  # Collapse whitespace
    text = re.sub(r'[^\w\s.,!?\'"-;:()@#$%&*]', '', text)  # Remove unusual chars
    return text


def _detect_language(text: str) -> str:
    """Detect language of text."""
    try:
        lang = detect(text)
        return lang
    except LangDetectException:
        return "en"


def _estimate_confidence(text: str) -> float:
    """Estimate transcription confidence based on text properties."""
    confidence = 0.85  # Base confidence

    word_count = len(text.split())
    if word_count > 10:
        confidence += 0.05
    if word_count > 30:
        confidence += 0.05

    # Penalize for short texts
    if word_count < 5:
        confidence -= 0.15

    # Penalize for lots of special characters (noise)
    special_ratio = len(re.findall(r'[^a-zA-Z\s]', text)) / max(len(text), 1)
    if special_ratio > 0.3:
        confidence -= 0.1

    return max(0.1, min(1.0, confidence))
