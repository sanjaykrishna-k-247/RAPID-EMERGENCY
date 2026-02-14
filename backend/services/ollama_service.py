"""Ollama LLM integration service for advanced triage analysis and summary generation."""

import logging
import json
import httpx
from config import OLLAMA_BASE_URL, OLLAMA_MODEL

logger = logging.getLogger(__name__)

TRIAGE_SYSTEM_PROMPT = """You are an Emergency Call Triage AI Assistant. Your role is to analyze emergency call transcriptions and provide structured triage assessments.

You MUST respond with valid JSON only. No markdown, no explanations outside the JSON.

Analyze the emergency call and extract:
1. Emergency type(s)
2. Key entities (location, victim count, injuries, threats)
3. A 2-sentence dispatcher-ready summary
4. Action recommendations

Output format (strict JSON):
{
    "emergency_types": ["Medical", "Fire", "Police", "Rescue", "Traffic"],
    "entities": {
        "location": "extracted location or unknown",
        "victim_count": 0,
        "injuries": ["list of injuries"],
        "threats": ["list of threats"],
        "medical_conditions": ["list of conditions"],
        "caller_name": "name if mentioned"
    },
    "summary": "Two sentence dispatcher-ready summary.",
    "action_items": ["list of recommended immediate actions"],
    "additional_context": "any other relevant context"
}"""


async def check_connection() -> bool:
    """Check if Ollama is running and accessible."""
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            resp = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
            return resp.status_code == 200
    except Exception:
        return False


async def analyze_call(text: str) -> dict:
    """
    Send call transcript to Ollama for advanced triage analysis.
    Returns parsed JSON response or fallback summary.
    """
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            payload = {
                "model": OLLAMA_MODEL,
                "prompt": f"Analyze this emergency call transcript:\n\n\"{text}\"\n\nProvide your triage assessment as JSON.",
                "system": TRIAGE_SYSTEM_PROMPT,
                "stream": False,
                "options": {
                    "temperature": 0.1,
                    "num_predict": 500,
                },
            }
            resp = await client.post(f"{OLLAMA_BASE_URL}/api/generate", json=payload)

            if resp.status_code == 200:
                result = resp.json()
                response_text = result.get("response", "")
                return _parse_llm_response(response_text)
            else:
                logger.warning(f"Ollama returned status {resp.status_code}")
                return _fallback_analysis(text)

    except httpx.TimeoutException:
        logger.warning("Ollama request timed out")
        return _fallback_analysis(text)
    except Exception as e:
        logger.warning(f"Ollama request failed: {e}")
        return _fallback_analysis(text)


async def generate_summary(text: str, emergency_types: list[str], priority: str) -> str:
    """Generate a dispatcher-ready summary using Ollama."""
    try:
        prompt = (
            f"Emergency Type: {', '.join(emergency_types)}\n"
            f"Priority: {priority}\n"
            f"Transcript: \"{text}\"\n\n"
            f"Write a concise 2-sentence dispatcher-ready summary. "
            f"Include WHO is affected, WHAT happened, WHERE, and urgency level. "
            f"Respond with only the summary text, no JSON or formatting."
        )

        async with httpx.AsyncClient(timeout=15.0) as client:
            payload = {
                "model": OLLAMA_MODEL,
                "prompt": prompt,
                "system": "You are an emergency dispatch assistant. Write brief, clear summaries for dispatchers.",
                "stream": False,
                "options": {"temperature": 0.2, "num_predict": 150},
            }
            resp = await client.post(f"{OLLAMA_BASE_URL}/api/generate", json=payload)

            if resp.status_code == 200:
                result = resp.json()
                return result.get("response", "").strip()

    except Exception as e:
        logger.warning(f"Summary generation failed: {e}")

    return _fallback_summary(text, emergency_types, priority)


def _parse_llm_response(response_text: str) -> dict:
    """Parse LLM JSON response with fallback handling."""
    try:
        # Try to extract JSON from response
        text = response_text.strip()
        # Find JSON block
        start = text.find('{')
        end = text.rfind('}')
        if start != -1 and end != -1:
            json_str = text[start:end + 1]
            return json.loads(json_str)
    except json.JSONDecodeError:
        pass

    return {
        "summary": response_text[:300] if response_text else "Analysis unavailable.",
        "entities": {},
        "action_items": [],
        "additional_context": response_text,
    }


def _fallback_analysis(text: str) -> dict:
    """Template-based analysis when Ollama is unavailable."""
    words = text.lower().split()
    return {
        "summary": f"Emergency call received ({len(words)} words). Manual review recommended.",
        "entities": {"location": "unknown", "victim_count": 0},
        "action_items": ["Review full transcript", "Contact caller for details"],
        "additional_context": "LLM analysis unavailable — using fallback.",
    }


def _fallback_summary(text: str, emergency_types: list[str], priority: str) -> str:
    """Template summary when Ollama is unavailable."""
    types_str = " and ".join(emergency_types) if emergency_types else "Unknown"
    word_count = len(text.split())
    return (
        f"{priority} priority {types_str} emergency reported. "
        f"Call transcript contains {word_count} words — review full details for dispatch decision."
    )
