-- Venture Factory Database Schema
-- PostgreSQL / Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum types
CREATE TYPE user_role AS ENUM ('admin', 'operator');
CREATE TYPE idea_status AS ENUM ('draft', 'testing', 'validated', 'killed', 'scaled');
CREATE TYPE experiment_status AS ENUM ('planned', 'running', 'completed', 'paused');
CREATE TYPE experiment_channel AS ENUM ('outbound', 'ads', 'both');
CREATE TYPE metric_type AS ENUM (
    'emails_sent', 'opens', 'replies', 'positive_replies',
    'impressions', 'clicks', 'spend', 'conversions',
    'signups', 'demos_booked', 'deals_closed'
);

-- Users table (extends Supabase auth.users)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT,
    role user_role NOT NULL DEFAULT 'operator',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ideas table
CREATE TABLE ideas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    vertical TEXT NOT NULL, -- 'privacy', 'supply_chain', etc.
    hypothesis TEXT, -- What we're testing
    target_market TEXT, -- Who we're targeting
    status idea_status DEFAULT 'draft',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Experiments table
CREATE TABLE experiments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    idea_id UUID NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    icp_description TEXT NOT NULL, -- Ideal Customer Profile
    value_proposition TEXT NOT NULL,
    channel experiment_channel NOT NULL,
    status experiment_status DEFAULT 'planned',

    -- Landing page content
    lp_headline TEXT,
    lp_subheadline TEXT,
    lp_bullets JSONB, -- Array of bullet points
    lp_cta_text TEXT DEFAULT 'Get Early Access',

    -- Experiment timeline
    start_date DATE,
    end_date DATE,

    -- Computed fields
    validation_score DECIMAL(5,2), -- 0-100 score

    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Metrics table
CREATE TABLE metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    metric_type metric_type NOT NULL,
    value DECIMAL(10,2) NOT NULL,
    metadata JSONB, -- Additional context (e.g., campaign_id, subject_line)
    recorded_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insights table
CREATE TABLE insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    idea_id UUID REFERENCES ideas(id) ON DELETE CASCADE,
    experiment_id UUID REFERENCES experiments(id) ON DELETE CASCADE,
    content TEXT NOT NULL, -- AI-generated insight text
    key_findings JSONB, -- Structured findings
    recommendations JSONB, -- Structured recommendations
    generated_by TEXT DEFAULT 'gpt-4-turbo', -- Model used
    created_at TIMESTAMPTZ DEFAULT NOW(),

    -- Ensure at least one reference exists
    CONSTRAINT insights_reference_check CHECK (
        idea_id IS NOT NULL OR experiment_id IS NOT NULL
    )
);

-- Leads table (from landing pages)
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    company TEXT,
    metadata JSONB, -- UTM params, referrer, etc.
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Outbound campaigns table (for webhook data)
CREATE TABLE outbound_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    platform TEXT NOT NULL, -- 'instantly', 'smartlead', etc.
    campaign_id TEXT NOT NULL, -- External campaign ID
    subject_lines JSONB, -- Array of subject lines used
    email_templates JSONB, -- Array of email templates
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(platform, campaign_id)
);

-- Ad campaigns table (for CSV uploads)
CREATE TABLE ad_campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    platform TEXT NOT NULL, -- 'meta', 'google', etc.
    campaign_id TEXT NOT NULL, -- External campaign ID
    ad_creatives JSONB, -- Array of ad creative data
    targeting JSONB, -- Targeting parameters
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(platform, campaign_id)
);

-- Create indexes for performance
CREATE INDEX idx_experiments_idea_id ON experiments(idea_id);
CREATE INDEX idx_experiments_status ON experiments(status);
CREATE INDEX idx_metrics_experiment_id ON metrics(experiment_id);
CREATE INDEX idx_metrics_type ON metrics(metric_type);
CREATE INDEX idx_metrics_recorded_at ON metrics(recorded_at DESC);
CREATE INDEX idx_insights_idea_id ON insights(idea_id);
CREATE INDEX idx_insights_experiment_id ON insights(experiment_id);
CREATE INDEX idx_leads_experiment_id ON leads(experiment_id);
CREATE INDEX idx_leads_created_at ON leads(created_at DESC);

-- Row Level Security (RLS) Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiments ENABLE ROW LEVEL SECURITY;
ALTER TABLE metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbound_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE ad_campaigns ENABLE ROW LEVEL SECURITY;

-- Admin can see everything
CREATE POLICY "Admins can view all data" ON ideas
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
        )
    );

-- Repeat admin policy for all tables
CREATE POLICY "Admins can manage experiments" ON experiments
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
        )
    );

CREATE POLICY "Admins can manage metrics" ON metrics
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
        )
    );

CREATE POLICY "Admins can manage insights" ON insights
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
        )
    );

CREATE POLICY "Admins can manage leads" ON leads
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
        )
    );

-- Operators can only view
CREATE POLICY "Operators can view ideas" ON ideas
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'operator'
        )
    );

CREATE POLICY "Operators can view experiments" ON experiments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'operator'
        )
    );

CREATE POLICY "Operators can view insights" ON insights
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'operator'
        )
    );

-- Public access for landing pages (no auth required)
CREATE POLICY "Public can view active experiments for landing pages" ON experiments
    FOR SELECT USING (status = 'running');

-- Public can submit leads
CREATE POLICY "Public can create leads" ON leads
    FOR INSERT WITH CHECK (true);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_ideas_updated_at BEFORE UPDATE ON ideas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_experiments_updated_at BEFORE UPDATE ON experiments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_outbound_campaigns_updated_at BEFORE UPDATE ON outbound_campaigns
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_ad_campaigns_updated_at BEFORE UPDATE ON ad_campaigns
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Create views for aggregated metrics
CREATE VIEW experiment_metrics_summary AS
SELECT
    e.id as experiment_id,
    e.name as experiment_name,
    e.status,
    -- Outbound metrics
    SUM(CASE WHEN m.metric_type = 'emails_sent' THEN m.value ELSE 0 END) as emails_sent,
    SUM(CASE WHEN m.metric_type = 'opens' THEN m.value ELSE 0 END) as opens,
    SUM(CASE WHEN m.metric_type = 'replies' THEN m.value ELSE 0 END) as replies,
    SUM(CASE WHEN m.metric_type = 'positive_replies' THEN m.value ELSE 0 END) as positive_replies,
    -- Ad metrics
    SUM(CASE WHEN m.metric_type = 'impressions' THEN m.value ELSE 0 END) as impressions,
    SUM(CASE WHEN m.metric_type = 'clicks' THEN m.value ELSE 0 END) as clicks,
    SUM(CASE WHEN m.metric_type = 'spend' THEN m.value ELSE 0 END) as spend,
    SUM(CASE WHEN m.metric_type = 'conversions' THEN m.value ELSE 0 END) as conversions,
    -- Conversion metrics
    SUM(CASE WHEN m.metric_type = 'signups' THEN m.value ELSE 0 END) as signups,
    SUM(CASE WHEN m.metric_type = 'demos_booked' THEN m.value ELSE 0 END) as demos_booked,
    -- Calculated rates
    CASE
        WHEN SUM(CASE WHEN m.metric_type = 'emails_sent' THEN m.value ELSE 0 END) > 0
        THEN SUM(CASE WHEN m.metric_type = 'replies' THEN m.value ELSE 0 END) /
             SUM(CASE WHEN m.metric_type = 'emails_sent' THEN m.value ELSE 0 END) * 100
        ELSE 0
    END as reply_rate,
    CASE
        WHEN SUM(CASE WHEN m.metric_type = 'impressions' THEN m.value ELSE 0 END) > 0
        THEN SUM(CASE WHEN m.metric_type = 'clicks' THEN m.value ELSE 0 END) /
             SUM(CASE WHEN m.metric_type = 'impressions' THEN m.value ELSE 0 END) * 100
        ELSE 0
    END as ctr,
    CASE
        WHEN SUM(CASE WHEN m.metric_type = 'conversions' THEN m.value ELSE 0 END) > 0
        THEN SUM(CASE WHEN m.metric_type = 'spend' THEN m.value ELSE 0 END) /
             SUM(CASE WHEN m.metric_type = 'conversions' THEN m.value ELSE 0 END)
        ELSE 0
    END as cpl
FROM experiments e
LEFT JOIN metrics m ON e.id = m.experiment_id
GROUP BY e.id, e.name, e.status;

-- Create view for idea performance
CREATE VIEW idea_performance AS
SELECT
    i.id as idea_id,
    i.title as idea_title,
    i.status as idea_status,
    COUNT(DISTINCT e.id) as experiment_count,
    AVG(e.validation_score) as avg_validation_score,
    MAX(e.validation_score) as best_score,
    COUNT(DISTINCT l.id) as total_leads
FROM ideas i
LEFT JOIN experiments e ON i.id = e.idea_id
LEFT JOIN leads l ON e.id = l.experiment_id
GROUP BY i.id, i.title, i.status;