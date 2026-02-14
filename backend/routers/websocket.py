"""WebSocket router for real-time call processing."""

import json
import asyncio
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from services.transcription_service import process_text
from services.classification_service import classify_emergency
from services.emotion_service import analyze_emotion
from services.priority_service import assess_priority
from services.routing_service import determine_routing
from services.summary_service import generate_summary, extract_entities, get_pre_arrival_instructions
from services.ollama_service import analyze_call

logger = logging.getLogger(__name__)

router = APIRouter()


async def _send_update(ws: WebSocket, stage: str, data: dict):
    """Send a triage update to the client."""
    msg = {
        "stage": stage,
        "data": data,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    await ws.send_json(msg)


@router.websocket("/ws/call")
async def websocket_call(ws: WebSocket):
    """
    Real-time call processing WebSocket.

    Client sends text chunks. Server responds with incremental triage updates.

    Client messages:
        {"type": "text_chunk", "text": "Help my house is on fire..."}
        {"type": "end_call"}

    Server messages:
        {"stage": "transcription|classification|emotion|priority|routing|summary|complete", "data": {...}}
    """
    await ws.accept()
    accumulated_text = ""
    sentiment_history = []
    hinted_location = None
    hinted_risk = []
    hinted_coordinates = None

    try:
        while True:
            raw = await ws.receive_text()
            try:
                message = json.loads(raw)
            except json.JSONDecodeError:
                message = {"type": "text_chunk", "text": raw}

            msg_type = message.get("type", "text_chunk")
            
            # Extract hints from any message type
            if "location" in message:
                hinted_location = message["location"]
            if "risk" in message:
                hinted_risk = message["risk"]
            if "coordinates" in message:
                hinted_coordinates = message["coordinates"]

            if msg_type == "end_call":
                await _send_update(ws, "complete", {"message": "Call processing ended."})
                break

            if msg_type == "text_chunk":
                chunk = message.get("text", "")
                if not chunk:
                    continue

                accumulated_text += " " + chunk
                accumulated_text = accumulated_text.strip()
                
                logger.info(f"Received chunk: '{chunk}' | Accumulated length: {len(accumulated_text)}")

                # Step 1: Transcription
                trans = process_text(accumulated_text)
                await _send_update(ws, "transcription", {
                    "text": trans["text"],
                    "language": trans["language"],
                    "language_name": trans.get("language_name", trans["language"]),
                    "confidence": trans["confidence"],
                    "word_count": trans["word_count"],
                    "chunk": chunk,
                })

                # Short delay to simulate processing
                await asyncio.sleep(0.1)

                # Step 2: Classification
                classification = classify_emergency(trans["text"])
                await _send_update(ws, "classification", classification)

                await asyncio.sleep(0.1)

                # Step 3: Emotion detection
                emotion_result = analyze_emotion(trans["text"])
                await _send_update(ws, "emotion", emotion_result)
                
                # Tracking sentiment history (for the HUD sparkline)
                sentiment_history.append({
                    "time": datetime.now(timezone.utc).isoformat(),
                    "confidence": emotion_result["emotion_confidence"]
                })

                await asyncio.sleep(0.1)

                # Step 4: Priority assessment
                priority = assess_priority(
                    trans["text"],
                    classification["emergency_types"],
                    emotion_result["emotions"],
                )
                if hinted_risk:
                    priority["risk_flags"] = list(set(hinted_risk + priority["risk_flags"]))
                await _send_update(ws, "priority", priority)

                # Step 5: Routing
                routing = determine_routing(
                    classification["emergency_types"],
                    priority["priority_level"],
                    priority["risk_flags"],
                )
                await _send_update(ws, "routing", routing)

                # Step 6: Entity extraction
                entities = extract_entities(trans["text"])
                if hinted_location:
                    entities["location"] = hinted_location
                    
                    if hinted_coordinates:
                        # Use explicit coordinates from simulation data (Highest Priority)
                        entities["coordinates"] = hinted_coordinates
                    else:
                        # Fallback to backend geocoding if no explicit coords provided
                        from services.summary_service import _mock_geocode
                        new_coords = _mock_geocode(hinted_location)
                        if new_coords:
                             entities["coordinates"] = new_coords
                
                await _send_update(ws, "entities", entities)

                # Step 7: Life-saving instructions (AI Coach)
                instructions = get_pre_arrival_instructions(classification["emergency_types"], entities)
                await _send_update(ws, "instructions", {
                    "instructions": instructions,
                    "sentiment_history": sentiment_history[-20:] # Last 20 data points
                })

                # Step 8: Overall confidence (Moved earlier to prevent UI lag)
                overall_confidence = (
                    trans["confidence"] * 30 +
                    classification["classification_confidence"] * 0.40 +
                    emotion_result["emotion_confidence"] * 0.10 +
                    20
                )
                overall_confidence = min(100.0, overall_confidence)
                await _send_update(ws, "confidence", {
                    "overall": round(overall_confidence, 1),
                    "transcription": round(trans["confidence"] * 100, 1),
                    "classification": classification["classification_confidence"],
                    "emotion": emotion_result["emotion_confidence"],
                    "human_review_needed": overall_confidence < 75,
                })

                # Step 9: LLM analysis (if enough text) - Kept late as it's slow
                word_count = trans["word_count"]
                if word_count >= 8:
                    llm_result = await analyze_call(trans["text"])
                    await _send_update(ws, "llm_analysis", llm_result)

                    # Step 10: Summary
                    summary = await generate_summary(
                        trans["text"],
                        classification["emergency_types"],
                        priority["priority_level"],
                        entities,
                    )
                    await _send_update(ws, "summary", {"summary": summary})

    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected")
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        try:
            await ws.send_json({"stage": "error", "data": {"message": str(e)}})
        except Exception:
            pass
