# RAPID Emergency: Call Triage System

AI-powered emergency call triage system with real-time analysis, ML classification, and a premium dispatcher interface.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | FastAPI (Python) |
| **Database** | SQLite (via SQLAlchemy) |
| **LLM** | Ollama (local) |
| **ML** | HuggingFace Transformers |
| **Frontend** | React + Vite |
| **Real-time** | WebSocket |

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- (Optional) [Ollama](https://ollama.ai) for LLM features

### 1. Backend Setup

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

> First run downloads ~500MB of HuggingFace models.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. (Optional) Ollama

```bash
ollama pull llama3.2
ollama serve
```

### 4. Open Browser

Navigate to `http://localhost:5173`

## Features

- 🎙️ Real-time call transcription with entity highlighting
- 🧠 AI-powered emergency classification (Medical, Fire, Police, Rescue, Traffic)
- 📊 Priority scoring with risk flag detection
- 🚨 Intelligent service routing (Police/Fire/EMS/Multi-agency)
- 😨 Emotion detection (fear, anger, distress)
- 📝 LLM-generated incident summaries
- 🎯 Confidence assessment with human review alerts
- 🎮 Call simulator for demo scenarios
- 🖥️ Premium dark-theme dispatcher dashboard
