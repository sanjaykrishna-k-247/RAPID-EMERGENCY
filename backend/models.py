"""SQLAlchemy database models for the Emergency Triage System."""

from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, Text, DateTime, Boolean, ForeignKey, JSON
from sqlalchemy.orm import relationship
from database import Base


class Call(Base):
    """Represents an incoming emergency call."""
    __tablename__ = "calls"

    id = Column(Integer, primary_key=True, index=True)
    caller_text = Column(Text, nullable=False)
    audio_format = Column(String(20), default="text")
    language = Column(String(20), default="en")
    status = Column(String(20), default="active")  # active, processing, resolved, archived
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    transcription = relationship("Transcription", back_populates="call", uselist=False, cascade="all, delete-orphan")
    triage_result = relationship("TriageResult", back_populates="call", uselist=False, cascade="all, delete-orphan")
    routing_decision = relationship("RoutingDecision", back_populates="call", uselist=False, cascade="all, delete-orphan")


class Transcription(Base):
    """Transcription of an emergency call."""
    __tablename__ = "transcriptions"

    id = Column(Integer, primary_key=True, index=True)
    call_id = Column(Integer, ForeignKey("calls.id"), nullable=False, unique=True)
    text = Column(Text, nullable=False)
    confidence = Column(Float, default=0.0)
    language = Column(String(20), default="en")
    word_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    call = relationship("Call", back_populates="transcription")


class TriageResult(Base):
    """AI-generated triage assessment for a call."""
    __tablename__ = "triage_results"

    id = Column(Integer, primary_key=True, index=True)
    call_id = Column(Integer, ForeignKey("calls.id"), nullable=False, unique=True)
    emergency_types = Column(JSON, default=list)          # ["Medical", "Fire"]
    priority_level = Column(String(20), default="Medium")  # Critical/High/Medium/Low
    priority_score = Column(Float, default=0.0)            # 0-100
    confidence_score = Column(Float, default=0.0)          # 0-100
    emotion = Column(JSON, default=dict)                   # {"panic": 0.8, "fear": 0.6}
    risk_flags = Column(JSON, default=list)                # ["weapon mentioned", "child involved"]
    entities = Column(JSON, default=dict)                  # {"location": "...", "victim_count": 2}
    instructions = Column(JSON, default=list)              # ["Keep calm", "Apply pressure"]
    summary = Column(Text, default="")
    llm_analysis = Column(Text, default="")                # Full LLM analysis text
    human_review_needed = Column(Boolean, default=False)
    classification_confidence = Column(Float, default=0.0)
    emotion_confidence = Column(Float, default=0.0)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    call = relationship("Call", back_populates="triage_result")


class RoutingDecision(Base):
    """Routing decision for dispatching emergency services."""
    __tablename__ = "routing_decisions"

    id = Column(Integer, primary_key=True, index=True)
    call_id = Column(Integer, ForeignKey("calls.id"), nullable=False, unique=True)
    service_type = Column(String(30), default="Police")    # Police/Fire/EMS/Multi-agency
    reasoning = Column(Text, default="")
    status = Column(String(20), default="pending")         # pending, dispatched, overridden, cancelled
    dispatcher_notes = Column(Text, default="")
    overridden = Column(Boolean, default=False)
    override_service = Column(String(30), nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    call = relationship("Call", back_populates="routing_decision")
