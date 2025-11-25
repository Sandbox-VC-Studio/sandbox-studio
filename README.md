# Venture Factory MVP

A rapid experimentation platform for validating business ideas through data-driven go-to-market testing.

## Overview

Venture Factory enables you to:
- Create and manage business ideas/experiments (privacy, supply chain verticals)
- Auto-generate landing pages for each experiment
- Collect metrics from outbound campaigns and ads
- Score and rank experiments based on performance
- Generate AI-powered GTM insights
- Share results with operators

## Tech Stack

- **Backend**: FastAPI (Python 3.11+)
- **Frontend**: Next.js 14 (App Router, TypeScript)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **LLM**: OpenAI GPT-4 Turbo
- **Styling**: Tailwind CSS + shadcn/ui
- **Deployment**: Docker (local), Vercel (frontend), Railway (backend)

## Project Structure

```
venture-factory/
├── backend/               # FastAPI backend
│   ├── api/              # API endpoints
│   ├── models/           # Database models
│   ├── services/         # Business logic
│   └── utils/            # Utilities
├── frontend/             # Next.js frontend
│   ├── app/              # App router pages
│   ├── components/       # React components
│   ├── lib/              # Utilities & hooks
│   └── public/           # Static assets
├── database/             # Database schemas
│   ├── migrations/       # Schema migrations
│   └── seeds/            # Seed data
└── docker-compose.yml    # Local development
```

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Docker & Docker Compose
- Supabase account

### Local Development

1. Clone and install dependencies:
```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install
```

2. Set up environment variables:
```bash
# Copy example env files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

3. Configure Supabase:
- Create a new project at https://supabase.com
- Copy the project URL and anon key to env files
- Run database migrations (see database/README.md)

4. Start development servers:
```bash
# Using Docker Compose (recommended)
docker-compose up

# Or manually:
# Terminal 1 - Backend
cd backend && uvicorn main:app --reload

# Terminal 2 - Frontend
cd frontend && npm run dev
```

5. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Core Features

### Phase 1: Foundation ✅
- User authentication (admin/operator roles)
- Core data models
- Basic API structure

### Phase 2: Idea & Experiment Management
- CRUD operations for ideas
- Experiment creation with ICP targeting
- Metrics dashboard

### Phase 3: Landing Page Generator
- Template-based landing pages
- Dynamic copy management
- Lead capture forms

### Phase 4: Metrics Ingestion
- Webhook endpoints for email platforms
- CSV upload for ad metrics
- Real-time data processing

### Phase 5: Scoring Engine
- Weighted scoring algorithm
- Performance rankings
- Visual indicators

### Phase 6: GTM LLM Insights
- AI-powered analysis
- Actionable recommendations
- Pattern recognition

### Phase 7: Operator Portal
- Simplified interface
- Sales assets
- Performance summaries

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Current user

### Ideas
- `GET /api/ideas` - List all ideas
- `POST /api/ideas` - Create idea
- `GET /api/ideas/{id}` - Get idea details
- `PUT /api/ideas/{id}` - Update idea
- `DELETE /api/ideas/{id}` - Delete idea

### Experiments
- `GET /api/experiments` - List experiments
- `POST /api/experiments` - Create experiment
- `GET /api/experiments/{id}` - Get experiment
- `PUT /api/experiments/{id}` - Update experiment
- `DELETE /api/experiments/{id}` - Delete experiment

### Metrics
- `POST /api/metrics/webhook` - Webhook ingestion
- `POST /api/metrics/csv` - CSV upload
- `GET /api/metrics/{experiment_id}` - Get metrics

### Insights
- `POST /api/insights/generate` - Generate AI insights
- `GET /api/insights/{id}` - Get specific insight

### Landing Pages
- `GET /x/{experiment_id}` - Public landing page
- `POST /api/leads` - Capture lead

## Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://...
SUPABASE_URL=https://...supabase.co
SUPABASE_KEY=...
OPENAI_API_KEY=sk-...
WEBHOOK_SECRET=...
CORS_ORIGINS=http://localhost:3000
```

### Frontend (.env.local)
```
NEXT_PUBLIC_SUPABASE_URL=https://...supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Database Schema

See `database/schema.sql` for complete schema definition.

Key tables:
- `users` - User accounts with roles
- `ideas` - Business ideas
- `experiments` - GTM experiments
- `metrics` - Performance metrics
- `insights` - AI-generated insights
- `leads` - Landing page leads

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## License

Private - All rights reserved

## Support

For questions or issues, contact the development team.