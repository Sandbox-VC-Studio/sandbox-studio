# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Backend (FastAPI)
```bash
cd backend
python -m venv venv && source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload  # Runs on :8000
```

### Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev    # Runs on :3000
npm run build  # Production build
npm run lint   # ESLint
```

### Docker (Full Stack)
```bash
docker-compose up  # Backend :8000, Frontend :3000
```

### Testing & Linting
```bash
# Backend
cd backend
pytest                    # Run all tests
pytest tests/test_api.py  # Single test file
black .                   # Format code
ruff .                    # Lint

# Frontend
cd frontend
npm run lint
```

## Architecture

### Overview
Venture Factory is a GTM experimentation platform with a FastAPI backend and Next.js 14 frontend, using Supabase for database and auth.

### Backend Structure (`backend/`)
- `main.py` - FastAPI app entry point, registers all routers
- `api/` - REST endpoints organized by domain:
  - `auth.py`, `ideas.py`, `experiments.py`, `metrics.py`, `insights.py`
  - `webhooks.py` - External metric ingestion
  - `gtm.py`, `social_media.py`, `onboarding.py` - Domain-specific features
- `services/` - Business logic:
  - `llm.py` - OpenAI integration for GTM insights (uses GPT-5.1 with JSON response format)
  - `scoring.py` - Validation scoring algorithm (weighted: reply rate 30%, CTR 20%, CPL 20%, signups 15%, positive replies 15%)
  - `prompts.py` - LLM prompt templates
- `utils/database.py` - Supabase/async database connection management

### Frontend Structure (`frontend/`)
- `app/` - Next.js 14 App Router pages:
  - `auth/` - Authentication flows
  - `ideas/`, `experiments/` - Core CRUD interfaces
  - `portal/` - Operator-facing views
  - `launch/`, `checkout/`, `preview/` - Experiment lifecycle
- `lib/` - Shared utilities:
  - `supabase.ts`, `supabase-server.ts` - Client/server Supabase clients
  - `database.types.ts` - TypeScript types matching DB schema
- `components/ui/` - shadcn/ui components
- `contexts/` - React context providers

### Data Flow
1. Frontend uses Supabase client directly for auth and real-time
2. API calls go to FastAPI backend for business logic
3. LLM insights generated via OpenAI with structured JSON responses
4. Metrics ingested via webhooks or CSV upload

### Key Types
- `ExperimentStatus`: 'pending' | 'running' | 'completed' | 'paused'
- `ChannelType`: 'email' | 'calls' | 'social_media' | 'paid_ads' | 'press' | 'surveys' | 'influencer'
- `TierName`: 'free' | 'starter' | 'growth' | 'scale'

## Environment Setup
Copy `.env.example` files in `backend/` and `frontend/` and configure:
- Supabase URL/keys
- OpenAI API key (for LLM insights)
- CORS origins
