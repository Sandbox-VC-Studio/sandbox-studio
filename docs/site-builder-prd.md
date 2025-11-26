# Site Builder PRD: Business Operating System

| Field | Value |
|-------|-------|
| **Product** | VentureFactory Site Builder → Business OS |
| **Owner** | Edgar Li |
| **Date** | Nov 26, 2025 |
| **Version** | v1.0 |
| **Status** | Planning Complete |

---

## 1. Executive Summary

Transform VentureFactory's fixed landing page system into a comprehensive **business operating system** - starting with a Kajabi-like site builder, evolving to a Lovable-style app generator, and ultimately enabling users to build all the tools and systems they need to run their entire business (like Retool).

**The Vision in One Sentence:**
*From landing page to full business toolkit - AI-powered creation of sites, apps, and internal tools, all sharing data and workflows.*

---

## 2. Problem Statement

### Current State
- Landing pages use a fixed template with 19 hardcoded fields
- Content stored in sessionStorage (not persisted)
- Preview-only mode (no deployment)
- Single template, single style
- No customization options

### User Needs
- **Immediate**: Template selection, database persistence, subdomain deployment
- **Near-term**: Section editing, drag-and-drop, multi-page sites
- **Long-term**: Full app generation, multi-app workspaces, business operating system

---

## 3. Requirements

### 3.1 User Requirements
- Templates first, then deployment
- 2-3 preset templates (Classic, Minimal, Bold)
- Has domain ready for subdomains
- Eventual path to section editing → drag-and-drop → multi-page sites
- Full app generation (Lovable/Bolt-style)
- Multi-app workspace for building entire business tool stack (Retool-style)

### 3.2 Design Philosophy
Simple MVP now, but data model designed to grow toward:
1. **Webstudio/Onlook** - Mature site builder with instance trees
2. **Lovable/Bolt** - AI-powered full app generation
3. **Retool** - Multi-app workspace with shared data/auth

---

## 4. Architecture Inspiration

| Source | What to Borrow | When |
|--------|---------------|------|
| **Webstudio** | Instance tree with typed children, Props as discriminated union, Style separation | Phase 3-4 |
| **Onlook** | LayerNode hierarchy, Canvas/Frame separation | Phase 4+ |
| **Open-Lovable/Bolt** | Sandbox runtime, streaming code gen, intent analysis, conversation state | Phase 5-6 |
| **Retool** | Workspace/org model, shared resources, data sources, app templates | Phase 7+ |
| **Vercel Platforms** | Multi-tenant subdomain architecture, middleware routing | Phase 2 |

---

## 5. Evolution Roadmap

### Overview: MVP → Mature Builder → Full App Gen → Business OS

| Phase | Data Model | UI | Inspiration |
|-------|------------|----|-----------------------|
| **1 (MVP)** | Flat sections array, content as `Record<string, string>` | Template picker, basic editor | Kajabi |
| **2** | + Multi-tenant subdomains, custom domains | Publish to subdomain | Vercel Platforms |
| **3** | + Typed children array to sections | Section show/hide, reorder | Webstudio instances |
| **4** | + Separate style sources, full instance tree | Drag-drop builder, theme panel | Webstudio/Onlook |
| **5** | + Sandbox runtime, file system | Chat → code generation | Open-Lovable |
| **6** | + Intent analysis, streaming gen, HMR preview | Full app editor with Monaco | Bolt/Lovable |
| **7** | + Workspaces, team members, app templates | Workspace dashboard, app library | Retool |
| **8** | + Shared data sources, asset library | Data source manager, query builder | Retool |
| **9** | + Cross-app workflows, automations | Workflow editor, triggers | Zapier + Retool |
| **10** | + SSO/SAML, audit logs, enterprise features | Admin console | Enterprise Retool |

---

## 6. Phase 1: Template System + Database Persistence (MVP)

### 6.1 Database Schema

**Design for extensibility:** Use JSONB with typed structures that can evolve toward Webstudio's instance/props model.

```sql
-- Sites table (project container)
CREATE TABLE sites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    idea_id UUID,

    name TEXT NOT NULL,
    slug TEXT UNIQUE,
    template_id TEXT NOT NULL DEFAULT 'classic',

    -- Sections as typed array (extensible toward instance tree)
    -- MVP: [{id, type, order, visible, content: {...}}]
    -- Future: Full instance tree with children references
    sections JSONB NOT NULL DEFAULT '[]',

    -- Theme config (extensible toward style sources)
    -- MVP: {primaryColor, fontFamily, borderRadius}
    -- Future: Separate style_sources table like Webstudio
    theme JSONB DEFAULT '{}',

    -- Global site content (SEO, etc)
    meta JSONB DEFAULT '{}',

    is_published BOOLEAN DEFAULT false,
    published_url TEXT,
    published_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE site_leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    site_id UUID REFERENCES sites(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_sites_user ON sites(user_id);
CREATE INDEX idx_sites_slug ON sites(slug) WHERE slug IS NOT NULL;
CREATE INDEX idx_sites_published ON sites(is_published) WHERE is_published = true;
```

### 6.2 Section Data Structure (Extensible)

MVP uses flat array, but structure supports future nesting:

```typescript
// Phase 1: Simple flat sections
interface Section {
  id: string;
  type: 'hero' | 'benefits' | 'testimonial' | 'faq' | 'cta';
  order: number;
  visible: boolean;
  content: Record<string, string>;  // {headline: "...", subheadline: "..."}
  settings?: Record<string, any>;   // Section-specific config
}

// Phase 2+: Evolve toward Webstudio's instance model
interface SectionV2 {
  id: string;
  type: string;
  order: number;
  visible: boolean;
  children: Array<
    | { type: 'text'; value: string }
    | { type: 'ref'; instanceId: string }
    | { type: 'expression'; value: string }
  >;
  props: Record<string, TypedProp>;  // Discriminated union like Webstudio
}

// Typed props (future)
type TypedProp =
  | { type: 'string'; value: string }
  | { type: 'number'; value: number }
  | { type: 'asset'; assetId: string }
  | { type: 'page'; pageId: string };
```

### 6.3 Template Definitions

Create 3 preset templates:

| Template | Sections | Theme |
|----------|----------|-------|
| **Classic** | Hero → Benefits → Testimonial → FAQ → CTA | Dark gradient, cyan accent |
| **Minimal** | Hero → Benefits → CTA | Light, black/white, clean |
| **Bold** | Hero → Benefits → Testimonial → FAQ → CTA | Dark, red/orange accent, larger type |

Each template defines:
- `id`, `name`, `description`, `previewImage`
- `sections[]` with default visibility/order
- `theme` defaults (colors, fonts, border radius)

### 6.4 Backend API

Create `/backend/api/sites.py`:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `GET /api/sites` | GET | List user's sites |
| `GET /api/sites/{id}` | GET | Get site with content |
| `POST /api/sites` | POST | Create site from template |
| `PUT /api/sites/{id}` | PUT | Update site content/settings |
| `DELETE /api/sites/{id}` | DELETE | Delete site |
| `POST /api/sites/{id}/publish` | POST | Mark as published |
| `GET /api/sites/public/{slug}` | GET | Get published site (no auth) |
| `POST /api/sites/{slug}/leads` | POST | Capture lead (no auth) |

### 6.5 Frontend Changes

**New Files:**
- `/frontend/lib/templates.ts` - Template definitions
- `/frontend/components/sections/` - Extracted section components (Hero, Benefits, etc.)
- `/frontend/app/sites/page.tsx` - Sites dashboard
- `/frontend/app/sites/new/page.tsx` - Template selection
- `/frontend/app/sites/[id]/edit/page.tsx` - Site editor

**Modified Files:**
- `/frontend/app/launch/page.tsx` - Add template selector before editor
- `/frontend/app/preview/[id]/page.tsx` - Refactor to use section components + template theme

### 6.6 Implementation Steps

1. **Database**: Add `sites` and `site_leads` tables to Supabase
2. **Backend schemas**: Add `SiteCreate`, `SiteUpdate`, `SiteResponse` to `models/schemas.py`
3. **Backend API**: Create `api/sites.py` with CRUD endpoints
4. **Template definitions**: Create `frontend/lib/templates.ts` with 3 templates
5. **Section components**: Extract sections from `preview/[id]/page.tsx` into reusable components
6. **Template selector UI**: Add step before editor in `/launch/page.tsx`
7. **Dynamic preview**: Update preview to render based on template + section config
8. **Persistence**: Replace sessionStorage with API calls
9. **Sites dashboard**: Create `/sites` page listing user's sites

---

## 7. Phase 2: Multi-Tenant Subdomain Deployment

### 7.1 Multi-Tenant Architecture

Based on [Vercel Platforms Starter](https://github.com/vercel/platforms):

```
Main App (venturefactory.com)     Tenant Sites (*.yourdomain.com)
┌─────────────────────────────┐   ┌─────────────────────────────┐
│ /                           │   │ acme.yourdomain.com         │
│ /ideas                      │   │ startup.yourdomain.com      │
│ /launch                     │   │ custom-domain.com           │
│ /sites (dashboard)          │   │                             │
│ /portal                     │   │ → Rewrite to /s/[slug]      │
└─────────────────────────────┘   └─────────────────────────────┘
```

### 7.2 Middleware for Tenant Detection

Create `/frontend/middleware.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server';

function extractSubdomain(req: NextRequest): string | null {
  const host = req.headers.get('host') || '';

  // Development: subdomain.localhost:3000
  if (host.includes('localhost')) {
    const match = host.match(/^([^.]+)\.localhost/);
    return match ? match[1] : null;
  }

  // Vercel Preview: tenant---branch.vercel.app
  if (host.includes('---') && host.endsWith('.vercel.app')) {
    return host.split('---')[0];
  }

  // Production: subdomain.yourdomain.com
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN;
  if (rootDomain && host.endsWith(`.${rootDomain}`) && host !== rootDomain) {
    return host.replace(`.${rootDomain}`, '');
  }

  return null;
}

export function middleware(req: NextRequest) {
  const subdomain = extractSubdomain(req);

  if (subdomain) {
    const url = req.nextUrl.clone();
    url.pathname = `/s/${subdomain}${url.pathname === '/' ? '' : url.pathname}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

### 7.3 Database Updates for Multi-Tenancy

```sql
-- Tenant/site identification
slug TEXT UNIQUE NOT NULL,           -- subdomain: acme.yourdomain.com
custom_domain TEXT UNIQUE,           -- custom: acme.com
domain_verified BOOLEAN DEFAULT false,
domain_verification_token TEXT,

-- For Vercel domain API integration
vercel_domain_id TEXT,
ssl_status TEXT DEFAULT 'pending',   -- pending, active, failed
```

### 7.4 Vercel Configuration

1. **Add wildcard domain**: `*.yourdomain.com` in Vercel dashboard
2. **DNS Setup**: `CNAME *.yourdomain.com → cname.vercel-dns.com`
3. **Environment Variables**:
   ```
   NEXT_PUBLIC_ROOT_DOMAIN=yourdomain.com
   NEXT_PUBLIC_APP_URL=https://venturefactory.com
   ```

---

## 8. Phase 3-4: Advanced Site Builder

### Phase 3: Section Editing
- Add section show/hide toggles
- Simple up/down reordering (no drag-drop yet)
- Per-section regeneration with feedback

### Phase 4: Drag-and-Drop + Multi-Page
- Use `@dnd-kit/core` for drag-drop
- Section library for adding new sections
- Pages table for multi-page sites
- Navigation component

---

## 9. Phase 5-6: Full App Generation (Lovable/Bolt-style)

### 9.1 Architecture Shift

```
Site Builder (Phase 1-4)              App Builder (Phase 5+)
────────────────────────────────────────────────────────────────
Template-based sections       →       LLM-generated React components
Database-stored content       →       Sandbox file system + DB metadata
Static preview                →       Live Vite dev server with HMR
Section reordering            →       Full code editing + intent analysis
```

### 9.2 Key Components

| Component | Purpose | Pattern |
|-----------|---------|---------------------|
| **Sandbox Provider** | Isolated runtime for user code | Vercel/E2B providers with factory pattern |
| **Streaming Code Gen** | Real-time LLM output | SSE with `status`, `stream`, `component` events |
| **Intent Analyzer** | Classify edit type before generation | UPDATE_COMPONENT, ADD_FEATURE, FIX_ISSUE, etc. |
| **File Parser** | Extract code from LLM response | XML tags: `<file path="...">`, `<package>` |
| **Build Validator** | Check compilation success | HTTP health check + error overlay detection |
| **Conversation State** | Multi-turn refinement context | Global state with messages, edits, projectEvolution |

### 9.3 Database Extensions

```sql
-- App projects (extends sites concept)
CREATE TABLE app_projects (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    site_id UUID REFERENCES sites(id),  -- Optional: upgrade from site

    name TEXT NOT NULL,
    description TEXT,
    framework TEXT DEFAULT 'react',  -- react, vue, svelte

    -- Sandbox state
    sandbox_provider TEXT,  -- 'vercel' | 'e2b'
    sandbox_id TEXT,
    preview_url TEXT,

    -- Conversation context
    conversation_state JSONB DEFAULT '{}',

    -- File manifest
    file_manifest JSONB DEFAULT '[]',

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Generated files
CREATE TABLE app_files (
    id UUID PRIMARY KEY,
    project_id UUID REFERENCES app_projects(id),
    path TEXT NOT NULL,  -- 'src/App.tsx'
    content TEXT,
    version INT DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(project_id, path)
);
```

### 9.4 Evolution Path

```
Phase 1-2: User creates landing page from template
           ↓
Phase 3-4: User customizes sections, adds pages
           ↓
Phase 5:   User says "Add a contact form that saves to database"
           → System detects this exceeds template capabilities
           → Offers to "upgrade to app mode"
           → Provisions sandbox, converts site to React app
           → Enables full code generation
           ↓
Phase 6:   Full Lovable/Bolt experience with:
           - Natural language → React code
           - Live preview with HMR
           - Multi-turn refinement
           - One-click deployment
```

---

## 10. Phase 7+: Multi-App Workspace (Retool-style Business OS)

### 10.1 Workspace Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         WORKSPACE (Business)                            │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                    Shared Resources Layer                        │   │
│  │  - Data Sources (Postgres, APIs, Supabase)                      │   │
│  │  - Auth/Users (SSO, roles, permissions)                         │   │
│  │  - Assets (images, files, brand kit)                            │   │
│  │  - Secrets (API keys, credentials)                              │   │
│  │  - Workflows/Automations                                        │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│  │  Site 1  │ │  Site 2  │ │  App 1   │ │  App 2   │ │  App 3   │     │
│  │ Landing  │ │  Blog    │ │  CRM     │ │ Inventory│ │ Internal │     │
│  │  Page    │ │          │ │          │ │ Tracker  │ │  Admin   │     │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘     │
│       ↑            ↑            ↑            ↑            ↑            │
│       └────────────┴────────────┴────────────┴────────────┘            │
│                    All share workspace resources                        │
└─────────────────────────────────────────────────────────────────────────┘
```

### 10.2 Database Schema Extensions

```sql
-- Workspaces (organization/business container)
CREATE TABLE workspaces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID REFERENCES users(id),

    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    logo_url TEXT,

    -- Billing/limits
    plan TEXT DEFAULT 'free',
    app_limit INT DEFAULT 3,

    settings JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Workspace members
CREATE TABLE workspace_members (
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role TEXT DEFAULT 'member',  -- owner, admin, member, viewer
    permissions JSONB DEFAULT '{}',
    PRIMARY KEY (workspace_id, user_id)
);

-- Data sources (shared across apps)
CREATE TABLE data_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,

    name TEXT NOT NULL,
    type TEXT NOT NULL,  -- postgres, mysql, rest_api, graphql, supabase, airtable

    config JSONB NOT NULL,  -- Encrypted connection config
    schema_cache JSONB DEFAULT '{}',

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Shared assets
CREATE TABLE workspace_assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,

    name TEXT NOT NULL,
    type TEXT NOT NULL,  -- image, document, video
    url TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Secrets/credentials
CREATE TABLE workspace_secrets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE,

    name TEXT NOT NULL,
    encrypted_value TEXT NOT NULL,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(workspace_id, name)
);

-- Update sites/apps to belong to workspace
ALTER TABLE sites ADD COLUMN workspace_id UUID REFERENCES workspaces(id);
ALTER TABLE app_projects ADD COLUMN workspace_id UUID REFERENCES workspaces(id);
```

### 10.3 App Types & Templates

| Category | App Templates |
|----------|--------------|
| **Customer-Facing** | Landing Page, Blog, Documentation, Support Portal |
| **Sales & CRM** | Lead Tracker, Pipeline Dashboard, Customer Portal |
| **Operations** | Inventory Manager, Order Fulfillment, Scheduling |
| **Internal Tools** | Admin Panel, Employee Directory, Approval Workflows |
| **Analytics** | Dashboard Builder, Report Generator, KPI Tracker |
| **Integrations** | Webhook Handler, API Gateway, Data Sync |

### 10.4 Key Features

**A. Cross-App Data Sharing**
```typescript
// Query builder that works across data sources
const customers = await workspace.query('data_source_id', {
  table: 'customers',
  where: { status: 'active' },
  limit: 100
});
```

**B. Unified Auth & Permissions**
```typescript
const permissions = {
  'sales-crm': ['read', 'write'],
  'inventory': ['read'],
  'admin-panel': ['admin']
};
```

**C. Workflow Automation**
```typescript
workflow('new_lead', {
  trigger: { app: 'landing-page', event: 'form_submit' },
  actions: [
    { app: 'sales-crm', action: 'create_lead' },
    { app: 'slack', action: 'notify_channel' },
    { app: 'email', action: 'send_welcome' }
  ]
});
```

### 10.5 Evolution Path

```
Phase 1-6: Single user, single site/app
           ↓
Phase 7:   Introduce "Workspace" concept
           - Migrate existing users to personal workspace
           - Allow creating additional workspaces
           - Enable team invites
           ↓
Phase 8:   Shared resources
           - Data sources that apps can query
           - Asset library
           - Secrets management
           ↓
Phase 9:   Cross-app features
           - Unified auth/SSO
           - Workflow automation
           - App-to-app communication
           ↓
Phase 10:  Enterprise features
           - Custom domains per workspace
           - Audit logs
           - SSO/SAML
           - Role-based access control
```

---

## 11. Files to Modify/Create

### Critical Files to Modify

| File | Changes |
|------|---------|
| `backend/models/schemas.py` | Add Site schemas |
| `backend/main.py` | Register sites router |
| `frontend/app/preview/[id]/page.tsx` | Extract sections, add template support |
| `frontend/app/launch/page.tsx` | Add template selector step |
| `frontend/lib/database.types.ts` | Add Site TypeScript types |

### New Files to Create

| File | Purpose |
|------|---------|
| `backend/api/sites.py` | Sites CRUD API |
| `frontend/lib/templates.ts` | Template definitions |
| `frontend/components/sections/HeroSection.tsx` | Reusable hero component |
| `frontend/components/sections/BenefitsSection.tsx` | Reusable benefits component |
| `frontend/components/sections/TestimonialSection.tsx` | Reusable testimonial component |
| `frontend/components/sections/FAQSection.tsx` | Reusable FAQ component |
| `frontend/components/sections/CTASection.tsx` | Reusable CTA component |
| `frontend/components/sections/index.tsx` | Section registry/renderer |
| `frontend/app/sites/page.tsx` | Sites dashboard |
| `frontend/middleware.ts` | Multi-tenant routing (Phase 2) |
| `frontend/app/s/[subdomain]/page.tsx` | Tenant route (Phase 2) |

---

## 12. Key Design Decisions

1. **JSONB for content**: Store all fields as JSONB for flexibility, same structure as current `GeneratedBusinessIdea`
2. **Templates = visual themes**: Same sections, different styling - keeps LLM prompts unchanged
3. **Section visibility via config**: `sections` JSONB array tracks enabled/order per site
4. **Keep existing flow working**: Current `/launch` → `/preview` continues to work during migration
5. **Server-side rendering for public pages**: Better SEO, no sessionStorage dependency
6. **Late sandbox introduction**: Phase 1-4 uses template-based approach; sandbox only for Phase 5+ app mode
7. **Workspace-first for Phase 7+**: All apps/sites belong to a workspace for shared resources

---

## 13. Migration Path

Each phase builds on previous without breaking changes:

```
Phase 1 Section:
{ id, type, order, visible, content: {headline: "..."} }
                    ↓
Phase 2 Section:
{ id, type, order, visible, content: {...}, children: [{type: 'text', value: '...'}] }
                    ↓
Phase 3 Section:
{ id, type, order, visible, props: {headline: {type: 'string', value: '...'}} }
                    ↓
Phase 4+: Separate tables for instances, props, styles (like Webstudio)
```

The JSONB columns allow this evolution without database migrations - just application code changes.

---

## 14. Success Metrics

### Phase 1-2 (MVP)
- Sites created per user
- Sites published
- Time from idea → published site
- Lead capture rate on published sites

### Phase 3-4 (Advanced Builder)
- Section customizations per site
- Pages per site
- Template usage distribution

### Phase 5-6 (App Generation)
- Apps created
- Successful builds rate
- Iteration cycles per app
- User satisfaction (NPS)

### Phase 7+ (Business OS)
- Workspaces created
- Apps per workspace
- Cross-app workflow usage
- Team collaboration metrics
- Enterprise feature adoption
