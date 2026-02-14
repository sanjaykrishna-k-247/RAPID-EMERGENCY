"""Application configuration settings."""

import os

# Database
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./triage.db")

# Ollama LLM
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2")

# Hugging Face Models
EMOTION_MODEL = "j-hartmann/emotion-english-distilroberta-base"
ZERO_SHOT_MODEL = "facebook/bart-large-mnli"

# Confidence threshold for human escalation
CONFIDENCE_THRESHOLD = 75

# Emergency types
EMERGENCY_TYPES = ["Medical", "Fire", "Police", "Rescue", "Traffic", "Other"]

# Priority levels
PRIORITY_LEVELS = ["Critical", "High", "Medium", "Low"]

# Service types for routing
SERVICE_TYPES = ["Police", "Fire", "EMS", "Multi-agency"]

# Life-threatening keywords (Critical priority triggers)
CRITICAL_KEYWORDS = [
    "gunshot", "shooting", "shot", "stabbed", "stabbing", "knife",
    "heart attack", "cardiac arrest", "not breathing", "stopped breathing",
    "choking", "drowning", "unconscious", "unresponsive",
    "fire", "burning", "explosion", "trapped",
    "bleeding heavily", "severe bleeding", "hemorrhaging",
    "suicide", "overdose", "poisoning",
    "child missing", "kidnapping", "hostage",
    "bomb", "explosive", "active shooter",
]

# High priority keywords
HIGH_KEYWORDS = [
    "broken bone", "fracture", "severe pain", "chest pain",
    "difficulty breathing", "asthma attack", "allergic reaction",
    "car accident", "collision", "crash", "rollover",
    "assault", "fight", "weapon", "gun", "robbery",
    "fall", "falling", "fell", "injured",
    "smoke", "gas leak", "chemical spill",
    "seizure", "stroke", "diabetic emergency",
]

# Vulnerability indicators
VULNERABILITY_KEYWORDS = [
    "child", "children", "baby", "infant", "elderly",
    "pregnant", "disabled", "wheelchair", "blind",
    "alone", "isolated", "no one else",
]
