# Product Requirements Document (PRD)

| Field | Value |
|-------|-------|
| **Product** | Fund0 GTM Validation Engine |
| **Codename** | Launch Wizard / Gotcha / Fund0 Platform |
| **Owner** | Edgar Li + Rob Luchars |
| **Date** | Nov 25, 2025 |
| **Version** | v0.2 |
| **Last Updated** | Nov 25, 2025 |

---

## 1. Problem & Vision

### 1.1 Problem

**Entrepreneurs and operators:**
- Struggle to pick the right business idea
- Rarely validate demand before building
- Burn months/years on ideas that never had a shot
- Don't have the skills, systems, or time to run proper GTM experiments

**Investors (PE, family offices, VCs):**
- Rely on limited deal flow and founder narratives
- Lack systematic, empirical validation across many ideas
- Want exposure to many small/mid bets, but can't practically generate/test them

**Existing small businesses & micro-operators:**
- Sit on small but real cash-flow businesses ($1–50k MRR)
- Have no streamlined, data-rich marketplace to sell, trade up, or bolt on other businesses

### 1.2 Vision

Build a platform that **automatically stress-tests hundreds of business ideas via AI-guided go-to-market experiments**, then matches the winners with operators and capital, while keeping equity and transaction fees across the portfolio.

**Fund0 is:**
- A GTM validation engine
- An operator & expert portal
- A capital allocator / fund
- Eventually, a marketplace for buying/selling validated businesses

---

## 2. Goals & Non-Goals

### 2.1 Goals

**1. MVP**
- Launch a working product that:
  - Takes an idea → generates a basic GTM package (name, site, ICP, channels)
  - Configures and runs at least one fully integrated experiment type (email outbound)
  - Tracks experiment results in a dashboard

**2. Validation**
- Run 5–10 real business concepts through the engine
- Prove that:
  - At least 1–3 reach real revenue with operators
  - Metrics from the engine correlate with actual traction

**3. Fundraising readiness (6–12 months)**
- Have:
  - A polished demo (idea → launch → experiment → results)
  - Case studies of businesses launched via the platform
  - A clear model for how capital plugs in (Fund0 "Fund 0")

**4. Operator & investor interest**
- Build:
  - An operator waitlist
  - An interested-investor list (PE, family offices, GTM-focused VCs)
- Show early demand for:
  - Validated ideas
  - Deal flow/matching

### 2.2 Non-Goals (for now)

- Being a full-blown no-code builder (Webflow/Wix/Lovable competitor)
- Automating all parts of business creation (bank accounts, legal, HR, etc.) in v1
- Serving massive B2C ideas at scale (focus is B2B & service/SaaS-like business first)
- Replacing human operators entirely with AI agents

---

## 3. Target Users & Personas

### 3.1 The Operator (Primary MVP Persona)

- **Profile:** Ambitious professional (late 20s–40s), preferably went to business school, wants to run a business, ideally has niche expertise
- **Pain:**
  - Overwhelmed by idea choices
  - Doesn't know how to validate demand
- **Needs:**
  - Validated business ideas
  - GTM help
  - Potential access to capital

### 3.2 The Builder/Founder (Early power-user)

- **Profile:** Experienced founder or marketer
- **Pain:** Wants to spin up and test many ideas quickly
- **Needs:** A system that multiplies their outputs: "launch 5–6 in parallel, keep the winner"

### 3.3 The Investor / Capital Partner

- **Profile:** PE/family office/VC partner managing tens/hundreds of millions
- **Pain:** Wants more data-driven, high-volume early-stage deal flow
- **Needs:**
  - A systematic machine to generate and validate many small bets
  - A way to deploy capital across many validated ideas with an operator attached

### 3.4 Existing Business Owner (Future phase)

- **Profile:** Running a small profitable business, wants liquidity or to scale via bolt-ons
- **Needs:**
  - A place to list and sell businesses
  - Data on potential acquisitions

---

## 4. High-Level Product Overview

The Fund0 platform has three core surfaces:

### 4.1 Idea & Experiment Console (Builder/Operator UI)
- Input ideas/problems
- Generate GTM packages & assets
- Configure & run experiments
- View experiment results & metrics

### 4.2 Operator Portal
- Operators see:
  - Business concepts they own or are attached to
  - Validation progress & GTM tasks
- Take guided actions:
  - Approve messaging, record calls, create social accounts, etc.

### 4.3 Admin / Internal Console (Fund0)
- Monitor experiments across all ideas
- Identify promising ones
- Tag ideas for:
  - Investor interest
  - Operator matching
- Eventually manage:
  - Equity splits, deals, and marketplace listings

---

## 5. User Flows

### 5.1 Core v1 Flow – "Launch & Test a Business Idea"

**Actor:** Builder / Operator

**Step 1: Idea Input**
- User enters:
  - Idea name or rough description, or
  - Problem statement and target industry, or
  - Selects from AI-suggested ideas

**Step 2: GTM Package Generation**
- System generates:
  - Name options
  - Tagline + positioning
  - Short description / one-liner
  - Suggested pricing hypothesis
  - ICP definition (industry, role, company size)
  - Competitive landscape snapshot

**Step 3: Asset Generation**
- System generates:
  - Basic marketing website (landing page)
  - Optional: logo, brand colors (simple)
- Site is deployed to a test domain (e.g., `launchwizard.f0test.com`)

**Step 4: Experiment Configuration**
- System suggests a default "bundle":
  - Outbound emails (e.g., 50 leads)
  - Optional: 10 phone numbers to call
  - Small paid ads budget (e.g., $25)
  - 1 influencer shout or social test (future)
- Shows estimated cost (e.g., $179 for bundle)
- User accepts default bundle or adjusts levers

**Step 5: Experiment Execution**
- **Email outbound:** Integrates with external email infra, schedules sends
- **Ads:** Later integration with FB/Google/LinkedIn (future phase)
- **Phone calls:**
  - v1: manual calls by operator (with script suggestions)
  - v2: optional AI calling services / call centers

**Step 6: Data Collection & Display**
- Track: Opens, clicks, replies (email), form fills, booked calls
- Display: Simple dashboard with key metrics vs threshold for "promising"

**Step 7: Outcome & Recommendation**
- System labels idea as:
  - "Not promising (kill)"
  - "Mixed (tweak and retest)"
  - "Promising (double down)"
- Saves experiments & data for future investor/operator pitch

### 5.2 Future Flow – "Operator Matching & Funding"

Once basic GTM engine works:

1. **Operator applies / signs up** – Fills: skills, preferred stages, industries, risk appetite
2. **Fund0 tags promising ideas** – From experiment results: "These 3 are promising"
3. **Matching** – System suggests operator-idea fits
4. **Deal Structure** – Operator agrees to equity split and/or rev share; Fund0 decides on capital commitment
5. **Post-deal Support** – Operator uses platform for continued GTM iterations and playbooks

---

## 6. Functional Requirements

### 6.1 Idea & GTM Generation

| ID | Requirement | Status | Notes |
|----|-------------|--------|-------|
| FR-1 | User can input an idea, problem, or select from AI-generated suggestions | ✅ Done | `/ideas` page generates 10 AI variations |
| FR-2 | System generates: name, tagline, description, ICP, pricing, competitors | ✅ Done | Full GTM package via LLM |
| FR-3 | System generates a simple marketing website (hero, problem/solution, CTA) | 🟡 Partial | Copy generated, **no deployment to test domains** |

### 6.2 Experiment Setup

| ID | Requirement | Status | Notes |
|----|-------------|--------|-------|
| FR-4 | User can configure channels, volume, budget | ✅ Done | Supports email, ads, calls, social |
| FR-5 | System calculates experiment price | ❌ Todo | No pricing calculator |
| FR-6 | User can pay or confirm | ❌ Todo | No payment integration |

### 6.3 Integrations – Email Outbound (v1)

| ID | Requirement | Status | Notes |
|----|-------------|--------|-------|
| FR-7 | Integration with outbound infrastructure | ✅ Done | Webhooks for Instantly & SmartLead |
| FR-8 | Lead list upload or auto-generation with personalization | 🟡 Partial | Lead capture exists; **no signal-scraper** |
| FR-9 | Track delivered, opened, clicked, replied | ✅ Done | Full metrics via webhooks |

### 6.4 Experiment Result Tracking & Dashboard

| ID | Requirement | Status | Notes |
|----|-------------|--------|-------|
| FR-10 | Each experiment has ID, idea, date, channels, metrics | ✅ Done | Full experiment model |
| FR-11 | Dashboard with summary and recommendation label | ✅ Done | Portal with validation scores (0-100) |
| FR-12 | Export basic report (PDF or shared link) | ❌ Todo | No export functionality |

### 6.5 Operator Portal (v1-lite)

| ID | Requirement | Status | Notes |
|----|-------------|--------|-------|
| FR-13 | Operators can log in, view ideas, view results, see next steps | ✅ Done | `/portal` with experiment management |
| FR-14 | Operators can mark tasks complete and log feedback | ❌ Todo | No task/checklist system |

### 6.6 Admin Console

| ID | Requirement | Status | Notes |
|----|-------------|--------|-------|
| FR-15 | Admins can see all ideas, filter by performance, tag ideas | 🟡 Partial | Filtering exists; **no tagging UI** |
| FR-16 | Admin can manually add notes | ❌ Todo | No notes field |

---

## 7. Non-Functional Requirements

| ID | Requirement | Status | Notes |
|----|-------------|--------|-------|
| NFR-1 | Handle 100 ideas, 500 experiments, 50k emails/month | ✅ Ready | Architecture supports scale |
| NFR-2 | 99% uptime | ⚪ N/A | No monitoring configured |
| NFR-3 | Security (private repos, separate infra, Supabase auth) | ✅ Done | Role-based auth, bearer tokens |
| NFR-4 | Compliance disclaimers on test properties | ❌ Todo | No disclaimers on landing pages |

---

## 8. UX & Design Notes

**Tone:** Friendly, builder-focused, lightly "VC-brainy" but not corporate

**Core UX principles:**
- One screen to: input an idea → see auto-generated GTM → configure experiment bundle
- Clear sense of progress: Idea → Experiment → Results

**Naming:**
- Internal codenames: Launch Wizard, GTM Genie, Precision Pilot
- Company/platform name: Fund0

**Onboarding:**
- Minimal friction: Google sign-in
- Quick profile: "What are you trying to do?" (Test an idea / operate / invest)

---

## 9. Success Metrics

### 9.1 Product / Usage Metrics
- Number of ideas created (monthly)
- Number of experiments run per idea
- % of ideas deemed "promising" based on thresholds
- Time-to-first-experiment (from idea creation)

### 9.2 Business Metrics
- Number of businesses launched (where someone is actually operating)
- Number of revenue-generating businesses (even small MRR)
- Equity positions Fund0 holds across portfolio
- Funds committed by investors (once fund exists)

### 9.3 Quality Metrics
- **Hit rate:** % of ideas flagged "promising" that actually reach $X MRR
- **Operator satisfaction:** NPS from operators using the system

---

## 10. Phasing & Roadmap

### Phase 0 – Foundation ✅ COMPLETE

- [x] Supabase set up
- [x] Private GitHub repo
- [x] Basic app structure & auth
- [x] Basic idea input page
- [x] Simple generated GTM summary (using AI)

---

### Phase 1 – GTM Engine MVP 🟡 IN PROGRESS (~80%)

| Feature | Status |
|---------|--------|
| Idea input → GTM + asset generation | ✅ Done |
| Website generation (copy) | ✅ Done |
| Website publishing to test domains | ❌ Todo |
| Experiment configuration UI | ✅ Done |
| Integration with outbound email | ✅ Done |
| Basic results dashboard | ✅ Done |
| Experiment pricing calculator | ❌ Todo |
| Report export (PDF/link) | ❌ Todo |

**Remaining work:**
1. Landing page deployment to subdomains (e.g., `idea.f0test.com`)
2. Experiment pricing calculator
3. Basic report export

---

### Phase 2 – Internal Dogfooding ⚪ NOT STARTED

**Use the product yourselves:**
- Launch 5–10 real business concepts
- Run experiments
- Try to get 1–3 to actual revenue with operators

**Refine:**
- Metrics definitions
- UI clarity
- Experiment presets

---

### Phase 3 – Operator & Investor Story ⚪ NOT STARTED

**Build:**
- [x] Operator portal v1 (basic version done)
- [ ] Operator task system
- [ ] Admin tagging of promising ideas
- [ ] Admin notes on ideas/experiments
- [ ] Basic investor/LP-facing reports

**Do:**
- Approach: Rod / Stage 2 / billionaire board member / family offices
- Pitch: "Here's the engine, here are the businesses, here's the fund we want to raise"

---

## 11. Implementation Status Summary

### What's Built ✅

**Backend (FastAPI)**
- Authentication (signup, login, logout, roles)
- Ideas CRUD with filtering and status management
- Experiments CRUD with channels (email, ads, both)
- Metrics tracking (11 metric types)
- Webhooks (Instantly, SmartLead, generic)
- AI-powered GTM analysis and insights
- Competitive analysis
- Social media strategy generation
- Validation scoring engine (weighted algorithm)

**Frontend (Next.js 14)**
- Landing page with onboarding flow
- Business idea generation (`/ideas`)
- GTM strategy builder (`/launch`)
- Operator portal (`/portal`)
- Experiment detail views
- Landing page preview

**Database (Supabase/PostgreSQL)**
- Full schema: users, ideas, experiments, metrics, insights, leads, campaigns
- Role-based access control
- JSONB fields for flexible data

**AI/LLM (OpenAI GPT-5.1)**
- Business idea generation (10 variations)
- GTM package generation
- Channel recommendations with fit scores
- Competitive analysis
- Landing page copy generation
- Email sequence generation
- Social media strategy

### What's Missing ❌

| Priority | Feature | Effort |
|----------|---------|--------|
| **High** | Landing page deployment to subdomains | Medium |
| **High** | Experiment pricing calculator | Low |
| **Medium** | Report export (PDF/shareable link) | Low |
| **Medium** | Payment integration (Stripe) | Medium |
| **Medium** | Operator task/checklist system | Medium |
| **Medium** | Admin tagging & notes | Low |
| **Low** | Compliance disclaimers on landing pages | Low |
| **Low** | Lead list auto-generation (signal scraper) | High |
| **Low** | Monitoring/alerting | Medium |

---

## 12. Tech Stack

| Layer | Technology |
|-------|------------|
| **Backend** | FastAPI (Python 3.11+), Pydantic |
| **Database** | Supabase (PostgreSQL, Auth) |
| **AI/LLM** | OpenAI GPT-5.1 |
| **Frontend** | Next.js 14 (App Router), TypeScript, React 18 |
| **Styling** | Tailwind CSS, shadcn/ui |
| **Infrastructure** | Docker (local), Vercel (frontend), Railway (backend) |
