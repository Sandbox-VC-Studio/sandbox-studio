export type UserRole = 'admin' | 'operator'
export type ExperimentStatus = 'pending' | 'running' | 'completed' | 'paused'
export type ChannelType = 'email' | 'calls' | 'social_media' | 'paid_ads' | 'press' | 'surveys' | 'influencer'
export type TierName = 'free' | 'starter' | 'growth' | 'scale'
export type AutomationLevel = 'bootstrapped' | 'semi_automated' | 'fully_automated'

export interface User {
  id: string
  email: string
  full_name: string | null
  role: UserRole
  created_at: string
  updated_at: string
}

export interface BusinessIdea {
  id: string
  user_id: string
  title: string
  description: string
  target_market: string | null
  value_proposition: string | null
  revenue_model: string | null
  differentiator: string | null
  created_at: string
  updated_at: string
}

export interface Experiment {
  id: string
  user_id: string
  idea_id: string | null
  title: string
  description: string | null
  status: ExperimentStatus
  total_cost: number
  start_date: string | null
  end_date: string | null
  target_market_analysis: Record<string, unknown> | null
  total_leads: number
  total_revenue: number
  created_at: string
  updated_at: string
}

export interface ExperimentChannel {
  id: string
  experiment_id: string
  channel: ChannelType
  tier: TierName
  budget: number
  volume: number
  automation_level: AutomationLevel | null
  platforms: string[] | null
  metrics: ChannelMetrics
  created_at: string
  updated_at: string
}

export interface ChannelMetrics {
  // Email metrics
  emails_sent?: number
  emails_opened?: number
  emails_replied?: number
  // Call metrics
  calls_made?: number
  calls_connected?: number
  meetings_booked?: number
  // Ad metrics
  impressions?: number
  clicks?: number
  ad_spend?: number
  // Social media metrics
  posts_published?: number
  engagement?: number
  followers_gained?: number
  // Press metrics
  pitches_sent?: number
  coverage_secured?: number
  backlinks?: number
  // Survey metrics
  responses?: number
  completion_rate?: number
  // Influencer metrics
  partnerships?: number
  reach?: number
}

export interface ExperimentSynergy {
  id: string
  experiment_id: string
  channels: string[]
  boost: string
  description: string | null
  created_at: string
}

export interface Lead {
  id: string
  experiment_id: string
  channel: ChannelType | null
  email: string
  full_name: string | null
  company: string | null
  metadata: Record<string, unknown> | null
  created_at: string
}

export interface ExperimentIteration {
  id: string
  experiment_id: string
  iteration_type: 'copy_change' | 'targeting_change' | 'package_upgrade' | 'ab_test'
  description: string
  impact: string | null
  created_at: string
}

// Full experiment with channels and synergies for display
export interface ExperimentWithDetails extends Experiment {
  channels: ExperimentChannel[]
  synergies: ExperimentSynergy[]
  idea?: BusinessIdea
  iterations?: ExperimentIteration[]
}

// Insert types (without auto-generated fields)
export interface InsertBusinessIdea {
  user_id: string
  title: string
  description: string
  target_market?: string
  value_proposition?: string
  revenue_model?: string
  differentiator?: string
}

export interface InsertExperiment {
  user_id: string
  idea_id?: string
  title: string
  description?: string
  status?: ExperimentStatus
  total_cost?: number
  start_date?: string
  target_market_analysis?: Record<string, unknown>
}

export interface InsertExperimentChannel {
  experiment_id: string
  channel: ChannelType
  tier: TierName
  budget?: number
  volume?: number
  automation_level?: AutomationLevel
  platforms?: string[]
  metrics?: ChannelMetrics
}

export interface InsertExperimentSynergy {
  experiment_id: string
  channels: string[]
  boost: string
  description?: string
}
