# QA Co-Pilot Project

A professional-grade, high-performance RAG Explorer designed for VWO test cases and documentation.

## Features
- **Hybrid Retrieval**: BM25 + Vector Similarity (Qdrant).
- **Dual-LLM Engine**: Groq (Llama-3) for extraction + GPT-120B for polished answers.
- **Auto-Ingestion**: Supports PDF, Excel, and ZIP (Selenium/Playwright repos).
- **Premium UI**: Light-theme React app with glassmorphism and real-time diagnostics.

## Getting Started

### 1. Prerequisites
- Docker & Docker Compose
- API Keys for Groq and OpenAI

### 2. Configuration
Create a `.env` file in the root directory:
```env
GROQ_API_KEY=your_key
OPENAI_API_KEY=your_key
QUADRANT_API_KEY=your_key
```

### 3. Run with Docker
```bash
docker-compose up --build
```

The app will be available at:
- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:8000](http://localhost:8000)
- Qdrant UI: [http://localhost:6333/dashboard](http://localhost:6333/dashboard)

## Project Structure
- `backend/`: FastAPI application, routers, and RAG logic.
- `frontend/`: React + Vite + Tailwind CSS application.
- `docker-compose.yml`: Full-stack orchestration.
