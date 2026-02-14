"""Routing router — routing decisions and dispatcher overrides."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import RoutingDecision
from schemas import RoutingOverride, RoutingDecisionResponse

router = APIRouter(prefix="/api/route", tags=["Routing"])


@router.get("/{call_id}", response_model=RoutingDecisionResponse)
def get_routing(call_id: int, db: Session = Depends(get_db)):
    """Get routing decision for a call."""
    routing = db.query(RoutingDecision).filter(RoutingDecision.call_id == call_id).first()
    if not routing:
        raise HTTPException(status_code=404, detail="Routing decision not found")
    return routing


@router.put("/{routing_id}/override", response_model=RoutingDecisionResponse)
def override_routing(routing_id: int, override: RoutingOverride, db: Session = Depends(get_db)):
    """Dispatcher override of AI routing decision."""
    routing = db.query(RoutingDecision).filter(RoutingDecision.id == routing_id).first()
    if not routing:
        raise HTTPException(status_code=404, detail="Routing decision not found")

    routing.overridden = True
    routing.override_service = override.service_type
    routing.dispatcher_notes = override.dispatcher_notes
    routing.status = "overridden"
    db.commit()
    db.refresh(routing)
    return routing


@router.put("/{routing_id}/dispatch", response_model=RoutingDecisionResponse)
def dispatch(routing_id: int, db: Session = Depends(get_db)):
    """Mark routing as dispatched."""
    routing = db.query(RoutingDecision).filter(RoutingDecision.id == routing_id).first()
    if not routing:
        raise HTTPException(status_code=404, detail="Routing decision not found")

    routing.status = "dispatched"
    db.commit()
    db.refresh(routing)
    return routing
