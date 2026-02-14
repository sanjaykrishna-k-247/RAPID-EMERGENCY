"""Calls router — CRUD for emergency calls."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Call
from schemas import CallCreate, CallResponse

router = APIRouter(prefix="/api/calls", tags=["Calls"])


@router.post("", response_model=CallResponse)
def create_call(call_in: CallCreate, db: Session = Depends(get_db)):
    """Create a new emergency call record."""
    call = Call(
        caller_text=call_in.caller_text,
        audio_format=call_in.audio_format,
        language=call_in.language if call_in.language != "auto" else "en",
        status="active",
    )
    db.add(call)
    db.commit()
    db.refresh(call)
    return call


@router.get("", response_model=list[CallResponse])
def list_calls(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    """List all emergency calls, most recent first."""
    calls = db.query(Call).order_by(Call.created_at.desc()).offset(skip).limit(limit).all()
    return calls


@router.get("/{call_id}", response_model=CallResponse)
def get_call(call_id: int, db: Session = Depends(get_db)):
    """Get a specific call with all related data."""
    call = db.query(Call).filter(Call.id == call_id).first()
    if not call:
        raise HTTPException(status_code=404, detail="Call not found")
    return call


@router.delete("/{call_id}")
def delete_call(call_id: int, db: Session = Depends(get_db)):
    """Delete a call and all related data."""
    call = db.query(Call).filter(Call.id == call_id).first()
    if not call:
        raise HTTPException(status_code=404, detail="Call not found")
    db.delete(call)
    db.commit()
    return {"detail": "Call deleted"}
