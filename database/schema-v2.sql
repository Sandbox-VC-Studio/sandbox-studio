-- Venture Factory Database Schema v2
-- Updated schema to support GTM channel-based experiments
-- PostgreSQL / Supabase

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing types if they exist (for clean migration)
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS experiment_status CASCADE;
DROP TYPE IF EXISTS channel_type CASCADE;
DROP TYPE IF EXISTS tier_name CASCADE;
DROP TYPE IF EXISTS automation_level CASCADE;

-- Create enum types
CREATE TYPE user_role AS ENUM ('admin', 'operator');
CREATE TYPE experiment_status AS ENUM ('pending', 'running', 'completed', 'paused');
CREATE TYPE channel_type AS ENUM ('email', 'calls', 'social_media', 'paid_ads', 'press', 'surveys', 'influencer');
CREATE TYPE tier_name AS ENUM ('free', 'starter', 'growth', 'scale');
CREATE TYPE automation_level AS ENUM ('bootstrapped', 'semi_automated', 'fully_automated');

-- Users table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT,
    role user_role NOT NULL DEFAULT 'operator',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Business Ideas table
CREATE TABLE IF NOT EXISTS business_ideas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    target_market TEXT,
    value_proposition TEXT,
    revenue_model TEXT,
    differentiator TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Experiments table (GTM experiments for testing ideas)
CREATE TABLE IF NOT EXISTS experiments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    idea_id UUID REFERENCES business_ideas(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    status experiment_status DEFAULT 'pending',
    total_cost DECIMAL(10,2) DEFAULT 0,
    start_date DATE,
    end_date DATE,

    -- Target market analysis (JSON for flexibility)
    target_market_analysis JSONB,

    -- Overall metrics
    total_leads INTEGER DEFAULT 0,
    total_revenue DECIMAL(10,2) DEFAULT 0,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Experiment Channels table (channels enabled for each experiment)
CREATE TABLE IF NOT EXISTS experiment_channels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    channel channel_type NOT NULL,
    tier tier_name NOT NULL DEFAULT 'free',
    budget DECIMAL(10,2) DEFAULT 0,
    volume INTEGER DEFAULT 0,

    -- Social media specific fields
    automation_level automation_level,
    platforms TEXT[], -- Array of platform names for social media

    -- Channel-specific metrics stored as JSONB
    metrics JSONB DEFAULT '{}',

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    -- Each experiment can only have one entry per channel type
    UNIQUE(experiment_id, channel)
);

-- Channel Metrics table (time-series metrics for channels)
CREATE TABLE IF NOT EXISTS channel_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_channel_id UUID NOT NULL REFERENCES experiment_channels(id) ON DELETE CASCADE,

    -- Common metrics
    metric_name TEXT NOT NULL,
    metric_value DECIMAL(10,2) NOT NULL,

    recorded_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Experiment Synergies table (active synergy combinations)
CREATE TABLE IF NOT EXISTS experiment_synergies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    channels TEXT[] NOT NULL, -- Array of channel names
    boost TEXT NOT NULL, -- e.g., '+40%'
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Leads table (captured from experiments)
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    channel channel_type,
    email TEXT NOT NULL,
    full_name TEXT,
    company TEXT,
    metadata JSONB, -- UTM params, referrer, etc.
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Iterations table (tracking changes to experiments)
CREATE TABLE IF NOT EXISTS experiment_iterations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    experiment_id UUID NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    iteration_type TEXT NOT NULL, -- 'copy_change', 'targeting_change', 'package_upgrade', 'ab_test'
    description TEXT NOT NULL,
    impact TEXT, -- e.g., '+15% open rate'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_business_ideas_user_id ON business_ideas(user_id);
CREATE INDEX IF NOT EXISTS idx_experiments_user_id ON experiments(user_id);
CREATE INDEX IF NOT EXISTS idx_experiments_idea_id ON experiments(idea_id);
CREATE INDEX IF NOT EXISTS idx_experiments_status ON experiments(status);
CREATE INDEX IF NOT EXISTS idx_experiment_channels_experiment_id ON experiment_channels(experiment_id);
CREATE INDEX IF NOT EXISTS idx_channel_metrics_channel_id ON channel_metrics(experiment_channel_id);
CREATE INDEX IF NOT EXISTS idx_leads_experiment_id ON leads(experiment_id);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_experiment_iterations_experiment_id ON experiment_iterations(experiment_id);

-- Row Level Security (RLS) Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiments ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiment_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE channel_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiment_synergies ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiment_iterations ENABLE ROW LEVEL SECURITY;

-- Users can only see their own data
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

-- Business ideas policies
CREATE POLICY "Users can view own ideas" ON business_ideas
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own ideas" ON business_ideas
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own ideas" ON business_ideas
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own ideas" ON business_ideas
    FOR DELETE USING (auth.uid() = user_id);

-- Experiments policies
CREATE POLICY "Users can view own experiments" ON experiments
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own experiments" ON experiments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own experiments" ON experiments
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own experiments" ON experiments
    FOR DELETE USING (auth.uid() = user_id);

-- Experiment channels policies (inherit from experiment ownership)
CREATE POLICY "Users can view own experiment channels" ON experiment_channels
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM experiments
            WHERE experiments.id = experiment_channels.experiment_id
            AND experiments.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own experiment channels" ON experiment_channels
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM experiments
            WHERE experiments.id = experiment_channels.experiment_id
            AND experiments.user_id = auth.uid()
        )
    );

-- Similar policies for related tables
CREATE POLICY "Users can view own channel metrics" ON channel_metrics
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM experiment_channels ec
            JOIN experiments e ON e.id = ec.experiment_id
            WHERE ec.id = channel_metrics.experiment_channel_id
            AND e.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can view own synergies" ON experiment_synergies
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM experiments
            WHERE experiments.id = experiment_synergies.experiment_id
            AND experiments.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own synergies" ON experiment_synergies
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM experiments
            WHERE experiments.id = experiment_synergies.experiment_id
            AND experiments.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can view own leads" ON leads
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM experiments
            WHERE experiments.id = leads.experiment_id
            AND experiments.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can view own iterations" ON experiment_iterations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM experiments
            WHERE experiments.id = experiment_iterations.experiment_id
            AND experiments.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage own iterations" ON experiment_iterations
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM experiments
            WHERE experiments.id = experiment_iterations.experiment_id
            AND experiments.user_id = auth.uid()
        )
    );

-- Public can submit leads (for landing pages)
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
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS update_business_ideas_updated_at ON business_ideas;
CREATE TRIGGER update_business_ideas_updated_at BEFORE UPDATE ON business_ideas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS update_experiments_updated_at ON experiments;
CREATE TRIGGER update_experiments_updated_at BEFORE UPDATE ON experiments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS update_experiment_channels_updated_at ON experiment_channels;
CREATE TRIGGER update_experiment_channels_updated_at BEFORE UPDATE ON experiment_channels
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- View for experiment summary with channels
CREATE OR REPLACE VIEW experiment_summary AS
SELECT
    e.id,
    e.user_id,
    e.title,
    e.description,
    e.status,
    e.total_cost,
    e.total_leads,
    e.total_revenue,
    e.start_date,
    e.created_at,
    bi.title as idea_title,
    COALESCE(
        jsonb_agg(
            DISTINCT jsonb_build_object(
                'channel', ec.channel,
                'tier', ec.tier,
                'budget', ec.budget,
                'volume', ec.volume,
                'automation_level', ec.automation_level,
                'platforms', ec.platforms,
                'metrics', ec.metrics
            )
        ) FILTER (WHERE ec.id IS NOT NULL),
        '[]'::jsonb
    ) as channels,
    COALESCE(
        jsonb_agg(
            DISTINCT jsonb_build_object(
                'channels', es.channels,
                'boost', es.boost
            )
        ) FILTER (WHERE es.id IS NOT NULL),
        '[]'::jsonb
    ) as synergies
FROM experiments e
LEFT JOIN business_ideas bi ON e.idea_id = bi.id
LEFT JOIN experiment_channels ec ON e.id = ec.experiment_id
LEFT JOIN experiment_synergies es ON e.id = es.experiment_id
GROUP BY e.id, bi.title;
