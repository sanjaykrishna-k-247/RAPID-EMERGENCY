"""
RAPID Emergency: Emergency Call Triage System — FastAPI Backend

Main application entry point. Configures CORS, registers routers,
and initializes ML models on startup.
"""

import json
import logging
from pathlib import Path
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import init_db
from routers import calls, triage, transcription, routing, websocket
from services.ollama_service import check_connection

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


def _load_ml_models():
    """Load HuggingFace ML models (may take time on first run)."""
    try:
        from ml.emotion_model import load_model as load_emotion
        load_emotion()
    except Exception as e:
        logger.warning(f"Could not load emotion model: {e}")

    try:
        from ml.intent_model import load_model as load_intent
        load_intent()
    except Exception as e:
        logger.warning(f"Could not load intent model: {e}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown events."""
    logger.info("=" * 60)
    logger.info("RAPID Emergency Emergency Triage System starting...")
    logger.info("=" * 60)

    # Init database
    init_db()
    logger.info("Database initialized.")

    # Load ML models
    logger.info("Loading ML models (this may take a moment on first run)...")
    _load_ml_models()

    # Check Ollama
    ollama_ok = await check_connection()
    if ollama_ok:
        logger.info("Ollama LLM connection: OK")
    else:
        logger.warning("Ollama LLM connection: FAILED (summaries will use fallback)")

    logger.info("System ready!")
    logger.info("=" * 60)

    yield

    logger.info("Shutting down RAPID Emergency...")


# ── FastAPI App ──────────────────────────────────────────────────────────────

app = FastAPI(
    title="RAPID Emergency Call Triage System",
    description="AI-powered emergency call triage with real-time analysis",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(calls.router)
app.include_router(triage.router)
app.include_router(transcription.router)
app.include_router(routing.router)
app.include_router(websocket.router)


# ── Root & Health ────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {
        "name": "RAPID Emergency Call Triage System",
        "version": "1.0.0",
        "status": "operational",
    }


@app.get("/health")
async def health():
    ollama_ok = await check_connection()
    return {
        "status": "healthy",
        "database": "connected",
        "ollama": "connected" if ollama_ok else "disconnected",
    }


@app.get("/api/sample-calls")
def get_sample_calls():
    """Return sample emergency call scenarios for demo."""
    data_path = Path(__file__).parent / "data" / "sample_calls.json"
    if data_path.exists():
        with open(data_path, "r") as f:
            return json.load(f)
    return []


@app.get("/api/ollama-status")
async def ollama_status():
    """Check Ollama connection status."""
    ok = await check_connection()
    return {"connected": ok}
