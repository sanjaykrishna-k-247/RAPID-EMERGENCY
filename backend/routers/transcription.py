"""Transcription router."""

from fastapi import APIRouter
from services.transcription_service import process_text

router = APIRouter(prefix="/api/transcribe", tags=["Transcription"])


@router.post("")
def transcribe_text(text: str):
    """Process and transcribe text input."""
    result = process_text(text)
    return result
