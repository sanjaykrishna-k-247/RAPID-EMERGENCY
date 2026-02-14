"""Pydantic schemas for request/response validation."""

from __future__ import annotations
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


# ── Call Schemas ──────────────────────────────────────────────────────────────

class CallCreate(BaseModel):
    caller_text: str = Field(..., min_length=1, description="Emergency call text")
    audio_format: str = Field(default="text", description="Audio format: text, pcm, wav, opus")
    language: str = Field(default="auto", description="Language code or 'auto' for detection")


class TranscriptionResponse(BaseModel):
    id: int
    call_id: int
    text: str
    confidence: float
    language: str
    word_count: int
    created_at: datetime

    class Config:
        from_attributes = True


class TriageResultResponse(BaseModel):
    id: int
    call_id: int
    emergency_types: list[str]
    priority_level: str
    priority_score: float
    confidence_score: float
    emotion: dict
    risk_flags: list[str]
    entities: dict
    instructions: list[str]
    summary: str
    llm_analysis: str
    human_review_needed: bool
    classification_confidence: float
    emotion_confidence: float
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class RoutingDecisionResponse(BaseModel):
    id: int
    call_id: int
    service_type: str
    reasoning: str
    status: str
    dispatcher_notes: str
    overridden: bool
    override_service: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class CallResponse(BaseModel):
    id: int
    caller_text: str
    audio_format: str
    language: str
    status: str
    created_at: datetime
    updated_at: datetime
    transcription: Optional[TranscriptionResponse] = None
    triage_result: Optional[TriageResultResponse] = None
    routing_decision: Optional[RoutingDecisionResponse] = None

    class Config:
        from_attributes = True


# ── Triage Schemas ────────────────────────────────────────────────────────────

class TriageRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Call transcript text to analyze")
    call_id: Optional[int] = Field(default=None, description="Existing call ID to attach triage to")


class TriageResponse(BaseModel):
    call_id: int
    transcription: TranscriptionResponse
    triage: TriageResultResponse
    routing: RoutingDecisionResponse


# ── Routing Override ──────────────────────────────────────────────────────────

class RoutingOverride(BaseModel):
    service_type: str = Field(..., description="Override service: Police, Fire, EMS, Multi-agency")
    dispatcher_notes: str = Field(default="", description="Dispatcher notes")


# ── WebSocket Messages ───────────────────────────────────────────────────────

class WSTriageUpdate(BaseModel):
    """Message sent over WebSocket during real-time triage."""
    stage: str  # "transcription", "classification", "priority", "emotion", "routing", "summary", "complete"
    data: dict
    timestamp: str
