# NEXORA AI

NEXORA AI is a local, role-aware chatbot built with React, FastAPI, and Ollama. Chat requests are sent only to the selected local model; Auto uses lightweight deterministic routing before the local Qwen3 4B router and selects Gemma 3 for image input. Models are never downloaded automatically.

## Prerequisites

- Node.js 20 or newer
- Python 3.11 or newer
- Ollama running at `http://127.0.0.1:11434`
- The desired models already installed in Ollama

## Run locally

Start Ollama first (or open the Ollama desktop application). In two terminals at the project root:

**Terminal 1 — backend**

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn demo_api:app --host 127.0.0.1 --port 8000
```

**Terminal 2 — frontend**

```powershell
npm run dev
```

Open the URL printed by Vite, normally `http://127.0.0.1:5173`. The backend health endpoint is `http://127.0.0.1:8000/health`.

If the backend virtual environment does not exist, create it and install the API dependencies:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install fastapi "uvicorn[standard]" python-dotenv httpx email-validator
```

To use another local Ollama address, set `OLLAMA_BASE_URL` in `backend/.env`. It defaults to `http://127.0.0.1:11434`.

## Local model management

The chat catalog includes configured models that are already installed in Ollama. Check availability without generating responses or downloading models:

```powershell
cd backend
.\.venv\Scripts\python.exe check_models.py
```

Refresh `backend/working_models.json` from the local Ollama catalog:

```powershell
.\.venv\Scripts\python.exe discover_models.py
```

## Tests and build

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -q
cd ..
npm run build
```
