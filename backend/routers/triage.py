"""Triage router — full triage pipeline endpoint."""

import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Call, Transcription, TriageResult, RoutingDecision
from schemas import TriageRequest, TriageResponse
from services.transcription_service import process_text
from services.classification_service import classify_emergency
from services.priority_service import assess_priority
from services.emotion_service import analyze_emotion
from services.routing_service import determine_routing
from services.summary_service import generate_summary, extract_entities, get_pre_arrival_instructions
from services.ollama_service import analyze_call
from config import CONFIDENCE_THRESHOLD

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/triage", tags=["Triage"])


@router.post("/analyze", response_model=TriageResponse)
async def analyze_call_endpoint(req: TriageRequest, db: Session = Depends(get_db)):
    """
    Full triage pipeline: transcription → classification → priority → routing → summary.
    Creates all related records in the database.
    """
    # Step 1: Create or get call record
    if req.call_id:
        call = db.query(Call).filter(Call.id == req.call_id).first()
        if not call:
            raise HTTPException(status_code=404, detail="Call not found")
        call.caller_text = req.text
        call.status = "processing"
    else:
        call = Call(caller_text=req.text, status="processing")
        db.add(call)
    db.commit()
    db.refresh(call)

    # Step 2: Process transcription
    trans_result = process_text(req.text)
    call.language = trans_result["language"]

    # Remove existing transcription if re-analyzing
    existing_trans = db.query(Transcription).filter(Transcription.call_id == call.id).first()
    if existing_trans:
        db.delete(existing_trans)
        db.commit()

    transcription = Transcription(
        call_id=call.id,
        text=trans_result["text"],
        confidence=trans_result["confidence"],
        language=trans_result["language"],
        word_count=trans_result["word_count"],
    )
    db.add(transcription)
    db.commit()
    db.refresh(transcription)

    # Step 3: Classify emergency type
    classification = classify_emergency(trans_result["text"])

    # Step 4: Detect emotion
    emotion_result = analyze_emotion(trans_result["text"])

    # Step 5: Assess priority
    priority = assess_priority(
        trans_result["text"],
        classification["emergency_types"],
        emotion_result["emotions"],
    )

    # Step 6: Determine routing
    routing = determine_routing(
        classification["emergency_types"],
        priority["priority_level"],
        priority["risk_flags"],
    )

    # Step 7: Extract entities
    entities = extract_entities(trans_result["text"])

    # Step 8: Get life-saving instructions
    instructions = get_pre_arrival_instructions(classification["emergency_types"], entities)

    # Step 9: LLM analysis (async, non-blocking)
    llm_result = await analyze_call(trans_result["text"])
    if llm_result.get("entities"):
        # Merge LLM entities with regex entities
        for key, value in llm_result["entities"].items():
            if value and (key not in entities or not entities[key] or entities[key] == "Location not specified"):
                entities[key] = value

    # Step 10: Generate summary
    summary = await generate_summary(
        trans_result["text"],
        classification["emergency_types"],
        priority["priority_level"],
        entities,
    )

    # Step 11: Compute overall confidence
    overall_confidence = (
        trans_result["confidence"] * 25 +
        classification["classification_confidence"] * 0.40 +
        emotion_result["emotion_confidence"] * 0.10 +
        25  # base routing confidence
    )
    overall_confidence = min(100.0, overall_confidence)
    human_review = overall_confidence < CONFIDENCE_THRESHOLD

    # Remove existing triage if re-analyzing
    existing_triage = db.query(TriageResult).filter(TriageResult.call_id == call.id).first()
    if existing_triage:
        db.delete(existing_triage)
    existing_routing = db.query(RoutingDecision).filter(RoutingDecision.call_id == call.id).first()
    if existing_routing:
        db.delete(existing_routing)
    db.commit()

    # Save triage result
    triage = TriageResult(
        call_id=call.id,
        emergency_types=classification["emergency_types"],
        priority_level=priority["priority_level"],
        priority_score=priority["priority_score"],
        confidence_score=round(overall_confidence, 1),
        emotion=emotion_result["emotions"],
        risk_flags=priority["risk_flags"],
        entities=entities,
        instructions=instructions,
        summary=summary,
        llm_analysis=llm_result.get("summary", ""),
        human_review_needed=human_review,
        classification_confidence=classification["classification_confidence"],
        emotion_confidence=emotion_result["emotion_confidence"],
    )
    db.add(triage)

    # Save routing decision
    routing_decision = RoutingDecision(
        call_id=call.id,
        service_type=routing["service_type"],
        reasoning=routing["reasoning"],
        status="pending",
    )
    db.add(routing_decision)

    call.status = "processed"
    db.commit()
    db.refresh(triage)
    db.refresh(routing_decision)
    db.refresh(transcription)

    return TriageResponse(
        call_id=call.id,
        transcription=transcription,
        triage=triage,
        routing=routing_decision,
    )


@router.get("/{call_id}")
async def get_triage(call_id: int, db: Session = Depends(get_db)):
    """Get triage result for a specific call."""
    triage = db.query(TriageResult).filter(TriageResult.call_id == call_id).first()
    if not triage:
        raise HTTPException(status_code=404, detail="Triage result not found")
    return triage
