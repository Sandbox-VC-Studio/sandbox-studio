'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import {
  ArrowLeft, Mail, Phone, Megaphone, Clock, CheckCircle2, PlayCircle,
  BarChart3, Users, DollarSign, Target, TrendingUp,
  Calendar, Zap, Eye, Settings, Edit3, Plus, RefreshCw, Pause,
  Send, MessageSquare, Globe, Rocket, Share2, Newspaper, ClipboardList,
  AlertTriangle, Check, X, LayoutDashboard, Gift, Instagram, Linkedin,
  Twitter, Youtube
} from 'lucide-react'
import Link from 'next/link'

// Types to match the portal page
type ChannelId = 'email' | 'calls' | 'social_media' | 'paid_ads' | 'press' | 'surveys' | 'influencer'
type TierName = 'free' | 'starter' | 'growth' | 'scale'
type AutomationLevel = 'bootstrapped' | 'semi_automated' | 'fully_automated'

interface ChannelConfig {
  enabled: boolean
  tier: TierName
  budget: number
  volume: number
}

interface SocialMediaConfig extends ChannelConfig {
  automationLevel: AutomationLevel
  platforms: string[]
}

interface ExperimentChannels {
  email: ChannelConfig | null
  calls: ChannelConfig | null
  social_media: SocialMediaConfig | null
  paid_ads: ChannelConfig | null
  press: ChannelConfig | null
  surveys: ChannelConfig | null
  influencer: ChannelConfig | null
}

interface ExperimentMetrics {
  emailsSent: number
  emailsOpened: number
  emailsReplied: number
  callsMade: number
  callsConnected: number
  meetingsBooked: number
  adImpressions: number
  adClicks: number
  adSpend: number
  postsPublished: number
  socialEngagement: number
  followersGained: number
  pitchesSent: number
  coverageSecured: number
  backlinks: number
  surveyResponses: number
  completionRate: number
  influencerPartnerships: number
  influencerReach: number
  leads: number
  revenue: number
}

interface ExperimentData {
  id: string
  ideaId: string
  title: string
  description: string
  targetMarket: string
  valueProposition: string
  totalCost: number
  status: 'pending' | 'running' | 'completed' | 'paused'
  startDate: string
  endDate?: string
  metrics: ExperimentMetrics
  channels: ExperimentChannels
  synergies: { channels: string[], boost: string }[]
  iterations: {
    id: string
    date: string
    type: 'copy_change' | 'targeting_change' | 'package_upgrade' | 'ab_test'
    description: string
    impact?: string
  }[]
  timeline: {
    date: string
    event: string
    type: 'milestone' | 'metric' | 'action'
  }[]
}

// Channel metadata for display
const CHANNEL_META: Record<ChannelId, { name: string, icon: typeof Mail, color: string, bgColor: string }> = {
  email: { name: 'Email', icon: Mail, color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
  calls: { name: 'Calls', icon: Phone, color: 'text-green-400', bgColor: 'bg-green-500/20' },
  social_media: { name: 'Social Media', icon: Share2, color: 'text-pink-400', bgColor: 'bg-pink-500/20' },
  paid_ads: { name: 'Paid Ads', icon: Megaphone, color: 'text-purple-400', bgColor: 'bg-purple-500/20' },
  press: { name: 'Press/PR', icon: Newspaper, color: 'text-orange-400', bgColor: 'bg-orange-500/20' },
  surveys: { name: 'Surveys', icon: ClipboardList, color: 'text-cyan-400', bgColor: 'bg-cyan-500/20' },
  influencer: { name: 'Influencer', icon: Users, color: 'text-amber-400', bgColor: 'bg-amber-500/20' }
}

const getTierBadgeStyle = (tier: TierName) => {
  switch (tier) {
    case 'free': return 'bg-slate-500/20 text-slate-400 border-slate-500/30'
    case 'starter': return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
    case 'growth': return 'bg-purple-500/20 text-purple-400 border-purple-500/30'
    case 'scale': return 'bg-amber-500/20 text-amber-400 border-amber-500/30'
  }
}

const getAutomationLevelDisplay = (level: AutomationLevel) => {
  switch (level) {
    case 'bootstrapped': return { label: 'DIY', color: 'text-slate-400', bgColor: 'bg-slate-500/20' }
    case 'semi_automated': return { label: 'Semi-Auto', color: 'text-blue-400', bgColor: 'bg-blue-500/20' }
    case 'fully_automated': return { label: 'Fully Auto', color: 'text-green-400', bgColor: 'bg-green-500/20' }
  }
}

// Mock data
const mockExperiment: ExperimentData = {
  id: 'exp-1',
  ideaId: 'idea-1',
  title: 'AI-Powered Resume Builder',
  description: 'Using AI to help job seekers create professional resumes in minutes',
  targetMarket: 'Job seekers and career changers aged 25-45',
  valueProposition: 'Create a professional resume in under 5 minutes using AI',
  totalCost: 446,
  status: 'running',
  startDate: '2024-01-15',
  metrics: {
    emailsSent: 1847,
    emailsOpened: 623,
    emailsReplied: 89,
    callsMade: 156,
    callsConnected: 67,
    meetingsBooked: 23,
    adImpressions: 45000,
    adClicks: 890,
    adSpend: 450,
    postsPublished: 45,
    socialEngagement: 2340,
    followersGained: 156,
    pitchesSent: 0,
    coverageSecured: 0,
    backlinks: 0,
    surveyResponses: 0,
    completionRate: 0,
    influencerPartnerships: 0,
    influencerReach: 0,
    leads: 45,
    revenue: 0
  },
  channels: {
    email: { enabled: true, tier: 'growth', budget: 99, volume: 2000 },
    calls: { enabled: true, tier: 'starter', budget: 99, volume: 50 },
    social_media: { enabled: true, tier: 'growth', budget: 149, volume: 90, automationLevel: 'semi_automated', platforms: ['instagram', 'linkedin', 'twitter'] },
    paid_ads: { enabled: true, tier: 'starter', budget: 99, volume: 500 },
    press: null,
    surveys: null,
    influencer: null
  },
  synergies: [
    { channels: ['email', 'calls'], boost: '+40%' },
    { channels: ['social_media', 'paid_ads'], boost: '+25%' }
  ],
  iterations: [
    {
      id: 'iter-1',
      date: '2024-01-18',
      type: 'copy_change',
      description: 'Updated email subject line from "Transform your resume" to "Land interviews 3x faster"',
      impact: '+15% open rate'
    },
    {
      id: 'iter-2',
      date: '2024-01-22',
      type: 'targeting_change',
      description: 'Narrowed targeting to tech industry job seekers only',
      impact: '+22% reply rate'
    }
  ],
  timeline: [
    { date: '2024-01-15', event: 'Experiment started', type: 'milestone' },
    { date: '2024-01-16', event: 'First 500 emails sent', type: 'metric' },
    { date: '2024-01-17', event: 'First lead generated', type: 'milestone' },
    { date: '2024-01-18', event: 'Copy iteration #1 applied', type: 'action' },
    { date: '2024-01-19', event: 'Social media campaign launched', type: 'milestone' },
    { date: '2024-01-20', event: 'Phone outreach began', type: 'milestone' },
    { date: '2024-01-22', event: 'Targeting iteration applied', type: 'action' },
    { date: '2024-01-25', event: '10th meeting booked', type: 'milestone' }
  ]
}

const additionalTestPackages = [
  {
    id: 'email_boost',
    name: 'Email Boost',
    description: 'Add 1,000 emails to your monthly quota',
    price: 150,
    icon: <Mail className="h-5 w-5" />
  },
  {
    id: 'phone_boost',
    name: 'Phone Boost',
    description: 'Add 100 calls with SDR support',
    price: 500,
    icon: <Phone className="h-5 w-5" />
  },
  {
    id: 'social_boost',
    name: 'Social Boost',
    description: 'Upgrade to fully automated social media',
    price: 250,
    icon: <Share2 className="h-5 w-5" />
  },
  {
    id: 'ad_boost',
    name: 'Ad Boost',
    description: 'Add $250 to your ad budget',
    price: 350,
    icon: <Megaphone className="h-5 w-5" />
  },
  {
    id: 'ab_test',
    name: 'A/B Test',
    description: 'Run an A/B test on copy or targeting',
    price: 200,
    icon: <RefreshCw className="h-5 w-5" />
  }
]

export default function ExperimentDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [experiment, setExperiment] = useState<ExperimentData | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'iterations' | 'social' | 'copy' | 'analytics'>('overview')
  const [showAddTest, setShowAddTest] = useState(false)
  const [showIterateModal, setShowIterateModal] = useState(false)
  const [iterationNote, setIterationNote] = useState('')

  useEffect(() => {
    // In production, fetch from API based on params.id
    setExperiment(mockExperiment)
  }, [params.id])

  if (!experiment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading experiment...</p>
        </div>
      </div>
    )
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'text-green-400 bg-green-500/20 border-green-500/30'
      case 'completed': return 'text-blue-400 bg-blue-500/20 border-blue-500/30'
      case 'pending': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30'
      case 'paused': return 'text-orange-400 bg-orange-500/20 border-orange-500/30'
      default: return 'text-muted-foreground bg-secondary border-border'
    }
  }

  const openRate = experiment.metrics.emailsSent > 0
    ? ((experiment.metrics.emailsOpened / experiment.metrics.emailsSent) * 100).toFixed(1)
    : '0'

  const replyRate = experiment.metrics.emailsSent > 0
    ? ((experiment.metrics.emailsReplied / experiment.metrics.emailsSent) * 100).toFixed(1)
    : '0'

  const connectRate = experiment.metrics.callsMade > 0
    ? ((experiment.metrics.callsConnected / experiment.metrics.callsMade) * 100).toFixed(1)
    : '0'

  const adCTR = experiment.metrics.adImpressions > 0
    ? ((experiment.metrics.adClicks / experiment.metrics.adImpressions) * 100).toFixed(2)
    : '0'

  const getEnabledChannels = () => {
    const enabled: { id: ChannelId, config: ChannelConfig | SocialMediaConfig }[] = []
    Object.entries(experiment.channels).forEach(([id, config]) => {
      if (config && config.enabled) {
        enabled.push({ id: id as ChannelId, config })
      }
    })
    return enabled
  }

  const enabledChannels = getEnabledChannels()
  const hasSocialMedia = experiment.channels.social_media !== null

  // Determine which tabs to show based on enabled channels
  const tabs: { id: 'overview' | 'iterations' | 'social' | 'copy' | 'analytics', label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'iterations', label: 'Iterations' },
    ...(hasSocialMedia ? [{ id: 'social' as const, label: 'Social Media' }] : []),
    { id: 'copy', label: 'Copy' },
    { id: 'analytics', label: 'Analytics' }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar - Same as portal */}
      <aside className="fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border/50 flex flex-col">
        <div className="p-6 border-b border-border/50">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
              <span className="text-primary font-bold text-sm">VF</span>
            </div>
            <span className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
              Venture Factory
            </span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <Link href="/portal" className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-colors">
            <LayoutDashboard className="h-5 w-5" />
            <span>Dashboard</span>
          </Link>
          <Link href="/portal" className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary">
            <Target className="h-5 w-5" />
            <span className="font-medium">Experiments</span>
          </Link>
          <Link href="/portal" className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-colors">
            <Users className="h-5 w-5" />
            <span>Leads</span>
          </Link>
          <Link href="/portal" className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-colors">
            <BarChart3 className="h-5 w-5" />
            <span>Analytics</span>
          </Link>
          <Link href="/portal" className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-colors">
            <Settings className="h-5 w-5" />
            <span>Settings</span>
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="ml-64 min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur border-b border-border/50">
          <div className="px-8 py-4">
            <button
              onClick={() => router.push('/portal')}
              className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Dashboard
            </button>
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-bold text-foreground">{experiment.title}</h1>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(experiment.status)}`}>
                    {experiment.status === 'running' && <PlayCircle className="h-4 w-4" />}
                    {experiment.status === 'completed' && <CheckCircle2 className="h-4 w-4" />}
                    {experiment.status === 'pending' && <Clock className="h-4 w-4" />}
                    {experiment.status.charAt(0).toUpperCase() + experiment.status.slice(1)}
                  </span>
                  {experiment.totalCost === 0 ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-500/20 text-slate-400 border border-slate-500/30">
                      <Gift className="h-3 w-3" /> Free Tier
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground">${experiment.totalCost}</span>
                  )}
                </div>
                <p className="text-muted-foreground">{experiment.description}</p>
              </div>
              <div className="flex items-center gap-2">
                {experiment.status === 'running' && (
                  <Button variant="outline" size="sm" className="gap-2 border-orange-500/50 text-orange-400 hover:bg-orange-500/10">
                    <Pause className="h-4 w-4" />
                    Pause
                  </Button>
                )}
                <Button
                  size="sm"
                  className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => setShowIterateModal(true)}
                >
                  <RefreshCw className="h-4 w-4" />
                  Iterate
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-2 border-green-500/50 text-green-400 hover:bg-green-500/10"
                  onClick={() => setShowAddTest(true)}
                >
                  <Plus className="h-4 w-4" />
                  Add Testing
                </Button>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="px-8 flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary text-primary'
                    : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </header>

        <div className="p-8">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* Key Metrics */}
              <div className="grid grid-cols-5 gap-4">
                <Card className="bg-card/80 border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Mail className="h-4 w-4 text-blue-400" />
                      <span className="text-xs text-muted-foreground">Emails</span>
                    </div>
                    <p className="text-2xl font-bold text-foreground">{experiment.metrics.emailsSent.toLocaleString()}</p>
                    <p className="text-xs text-blue-400">{openRate}% open rate</p>
                  </CardContent>
                </Card>
                <Card className="bg-card/80 border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <MessageSquare className="h-4 w-4 text-green-400" />
                      <span className="text-xs text-muted-foreground">Replies</span>
                    </div>
                    <p className="text-2xl font-bold text-foreground">{experiment.metrics.emailsReplied}</p>
                    <p className="text-xs text-green-400">{replyRate}% reply rate</p>
                  </CardContent>
                </Card>
                <Card className="bg-card/80 border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Phone className="h-4 w-4 text-purple-400" />
                      <span className="text-xs text-muted-foreground">Calls</span>
                    </div>
                    <p className="text-2xl font-bold text-foreground">{experiment.metrics.callsMade}</p>
                    <p className="text-xs text-purple-400">{connectRate}% connected</p>
                  </CardContent>
                </Card>
                <Card className="bg-card/80 border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="h-4 w-4 text-yellow-400" />
                      <span className="text-xs text-muted-foreground">Meetings</span>
                    </div>
                    <p className="text-2xl font-bold text-foreground">{experiment.metrics.meetingsBooked}</p>
                    <p className="text-xs text-yellow-400">booked</p>
                  </CardContent>
                </Card>
                <Card className="bg-card/80 border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Users className="h-4 w-4 text-primary" />
                      <span className="text-xs text-muted-foreground">Leads</span>
                    </div>
                    <p className="text-2xl font-bold text-foreground">{experiment.metrics.leads}</p>
                    <p className="text-xs text-primary">qualified</p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-3 gap-6">
                {/* Experiment Info */}
                <Card className="bg-card/80 border-border/50 col-span-2">
                  <CardHeader>
                    <CardTitle className="text-lg">Experiment Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Target Market</p>
                        <p className="text-sm text-foreground">{experiment.targetMarket}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Value Proposition</p>
                        <p className="text-sm text-foreground">{experiment.valueProposition}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Total Cost</p>
                        <p className="text-sm text-foreground">${experiment.totalCost}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Started</p>
                        <p className="text-sm text-foreground">{experiment.startDate}</p>
                      </div>
                    </div>

                    {/* Active Channels with Tiers */}
                    <div className="pt-4 border-t border-border/30">
                      <p className="text-xs text-muted-foreground mb-3">Active Channels</p>
                      <div className="flex flex-wrap gap-3">
                        {enabledChannels.map(({ id, config }) => {
                          const meta = CHANNEL_META[id]
                          const Icon = meta.icon
                          return (
                            <div key={id} className={`flex items-center gap-2 px-3 py-2 rounded-lg ${meta.bgColor}`}>
                              <Icon className={`h-4 w-4 ${meta.color}`} />
                              <span className="text-sm text-foreground">{meta.name}</span>
                              <span className={`text-xs px-2 py-0.5 rounded border ${getTierBadgeStyle(config.tier)}`}>
                                {config.tier.charAt(0).toUpperCase() + config.tier.slice(1)}
                              </span>
                              {id === 'social_media' && 'automationLevel' in config && (
                                <span className={`text-xs px-2 py-0.5 rounded ${getAutomationLevelDisplay(config.automationLevel).bgColor} ${getAutomationLevelDisplay(config.automationLevel).color}`}>
                                  {getAutomationLevelDisplay(config.automationLevel).label}
                                </span>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Synergies */}
                    {experiment.synergies.length > 0 && (
                      <div className="pt-4 border-t border-border/30">
                        <p className="text-xs text-muted-foreground mb-3">Active Synergies</p>
                        <div className="flex flex-wrap gap-3">
                          {experiment.synergies.map((syn, i) => (
                            <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                              <Zap className="h-4 w-4 text-yellow-400" />
                              <span className="text-sm text-foreground">
                                {syn.channels.map(c => CHANNEL_META[c as ChannelId]?.name || c).join(' + ')}
                              </span>
                              <span className="text-sm font-medium text-yellow-400">{syn.boost}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Timeline */}
                <Card className="bg-card/80 border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg">Activity Timeline</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {experiment.timeline.slice(0, 6).map((item, index) => (
                        <div key={index} className="flex gap-3">
                          <div className={`w-2 h-2 rounded-full mt-2 ${
                            item.type === 'milestone' ? 'bg-primary' :
                            item.type === 'action' ? 'bg-yellow-400' : 'bg-muted-foreground'
                          }`} />
                          <div>
                            <p className="text-sm text-foreground">{item.event}</p>
                            <p className="text-xs text-muted-foreground">{item.date}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Channel-specific metrics cards */}
              <div className="grid grid-cols-2 gap-6">
                {/* Ad Performance (if enabled) */}
                {experiment.channels.paid_ads && (
                  <Card className="bg-card/80 border-border/50">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Megaphone className="h-5 w-5 text-purple-400" />
                        Ad Performance
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-4 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Impressions</p>
                          <p className="text-xl font-bold text-foreground">{experiment.metrics.adImpressions.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Clicks</p>
                          <p className="text-xl font-bold text-foreground">{experiment.metrics.adClicks.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">CTR</p>
                          <p className="text-xl font-bold text-foreground">{adCTR}%</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Spend</p>
                          <p className="text-xl font-bold text-foreground">${experiment.metrics.adSpend}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Social Media Overview (if enabled) */}
                {experiment.channels.social_media && (
                  <Card className="bg-card/80 border-border/50">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Share2 className="h-5 w-5 text-pink-400" />
                        Social Media Overview
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-4 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Posts</p>
                          <p className="text-xl font-bold text-foreground">{experiment.metrics.postsPublished}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Engagement</p>
                          <p className="text-xl font-bold text-foreground">{experiment.metrics.socialEngagement.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">New Followers</p>
                          <p className="text-xl font-bold text-foreground">+{experiment.metrics.followersGained}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Automation</p>
                          <p className={`text-sm font-medium ${getAutomationLevelDisplay(experiment.channels.social_media.automationLevel).color}`}>
                            {getAutomationLevelDisplay(experiment.channels.social_media.automationLevel).label}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}

          {/* Iterations Tab */}
          {activeTab === 'iterations' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Iteration History</h2>
                  <p className="text-sm text-muted-foreground">Track changes and their impact on performance</p>
                </div>
                <Button
                  className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => setShowIterateModal(true)}
                >
                  <Plus className="h-4 w-4" />
                  New Iteration
                </Button>
              </div>

              {experiment.iterations.length > 0 ? (
                <div className="space-y-4">
                  {experiment.iterations.map((iteration) => (
                    <Card key={iteration.id} className="bg-card/80 border-border/50">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex gap-4">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                              iteration.type === 'copy_change' ? 'bg-blue-500/20' :
                              iteration.type === 'targeting_change' ? 'bg-purple-500/20' :
                              iteration.type === 'package_upgrade' ? 'bg-green-500/20' :
                              'bg-yellow-500/20'
                            }`}>
                              {iteration.type === 'copy_change' && <Edit3 className="h-5 w-5 text-blue-400" />}
                              {iteration.type === 'targeting_change' && <Target className="h-5 w-5 text-purple-400" />}
                              {iteration.type === 'package_upgrade' && <Zap className="h-5 w-5 text-green-400" />}
                              {iteration.type === 'ab_test' && <RefreshCw className="h-5 w-5 text-yellow-400" />}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-medium text-foreground">
                                  {iteration.type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                                </h3>
                                <span className="text-xs text-muted-foreground">{iteration.date}</span>
                              </div>
                              <p className="text-sm text-muted-foreground">{iteration.description}</p>
                            </div>
                          </div>
                          {iteration.impact && (
                            <div className="flex items-center gap-1 text-green-400 bg-green-500/10 px-3 py-1 rounded-full">
                              <TrendingUp className="h-4 w-4" />
                              <span className="text-sm font-medium">{iteration.impact}</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="bg-card/80 border-border/50">
                  <CardContent className="p-12 text-center">
                    <RefreshCw className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No iterations yet</h3>
                    <p className="text-muted-foreground mb-6">
                      Start iterating to improve your experiment's performance
                    </p>
                    <Button
                      className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={() => setShowIterateModal(true)}
                    >
                      <Plus className="h-4 w-4" />
                      Create First Iteration
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Social Media Tab */}
          {activeTab === 'social' && experiment.channels.social_media && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Social Media Performance</h2>
                  <p className="text-sm text-muted-foreground">
                    {getAutomationLevelDisplay(experiment.channels.social_media.automationLevel).label} automation across {experiment.channels.social_media.platforms.length} platforms
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1.5 rounded-lg text-sm font-medium ${getAutomationLevelDisplay(experiment.channels.social_media.automationLevel).bgColor} ${getAutomationLevelDisplay(experiment.channels.social_media.automationLevel).color}`}>
                    {getAutomationLevelDisplay(experiment.channels.social_media.automationLevel).label} Mode
                  </span>
                  <span className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${getTierBadgeStyle(experiment.channels.social_media.tier)}`}>
                    {experiment.channels.social_media.tier.charAt(0).toUpperCase() + experiment.channels.social_media.tier.slice(1)} Tier
                  </span>
                </div>
              </div>

              {/* Social Metrics */}
              <div className="grid grid-cols-4 gap-4">
                <Card className="bg-card/80 border-border/50">
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">Posts Published</p>
                    <p className="text-2xl font-bold text-foreground">{experiment.metrics.postsPublished}</p>
                    <p className="text-xs text-pink-400">of {experiment.channels.social_media.volume}/mo</p>
                  </CardContent>
                </Card>
                <Card className="bg-card/80 border-border/50">
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">Total Engagement</p>
                    <p className="text-2xl font-bold text-foreground">{experiment.metrics.socialEngagement.toLocaleString()}</p>
                    <p className="text-xs text-green-400">likes, comments, shares</p>
                  </CardContent>
                </Card>
                <Card className="bg-card/80 border-border/50">
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">New Followers</p>
                    <p className="text-2xl font-bold text-foreground">+{experiment.metrics.followersGained}</p>
                    <p className="text-xs text-blue-400">across all platforms</p>
                  </CardContent>
                </Card>
                <Card className="bg-card/80 border-border/50">
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground mb-1">Engagement Rate</p>
                    <p className="text-2xl font-bold text-foreground">
                      {experiment.metrics.postsPublished > 0 ? (experiment.metrics.socialEngagement / experiment.metrics.postsPublished).toFixed(0) : 0}
                    </p>
                    <p className="text-xs text-purple-400">avg per post</p>
                  </CardContent>
                </Card>
              </div>

              {/* Platform Breakdown */}
              <Card className="bg-card/80 border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg">Platform Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-5 gap-4">
                    {experiment.channels.social_media.platforms.map((platform) => {
                      const platformIcons: Record<string, { icon: typeof Instagram, color: string }> = {
                        instagram: { icon: Instagram, color: 'text-pink-500' },
                        linkedin: { icon: Linkedin, color: 'text-blue-600' },
                        twitter: { icon: Twitter, color: 'text-sky-500' },
                        youtube: { icon: Youtube, color: 'text-red-500' },
                        tiktok: { icon: Share2, color: 'text-white' }
                      }
                      const pData = platformIcons[platform] || { icon: Share2, color: 'text-muted-foreground' }
                      const PIcon = pData.icon
                      return (
                        <div key={platform} className="p-4 rounded-lg bg-secondary/30 text-center">
                          <PIcon className={`h-8 w-8 mx-auto mb-2 ${pData.color}`} />
                          <p className="text-sm font-medium text-foreground capitalize">{platform}</p>
                          <p className="text-xs text-muted-foreground">Active</p>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Content Calendar Preview */}
              <Card className="bg-card/80 border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg">Recent Posts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-secondary/30">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center">
                          <Share2 className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-foreground">
                            {i === 1 ? 'Career tips for 2024...' : i === 2 ? 'How AI is changing job search...' : 'Success story spotlight...'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Instagram, LinkedIn • {i === 1 ? '2 hours ago' : i === 2 ? '1 day ago' : '3 days ago'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-foreground">{(Math.random() * 500 + 100).toFixed(0)}</p>
                          <p className="text-xs text-muted-foreground">engagements</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Copy Tab */}
          {activeTab === 'copy' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">Campaign Copy</h2>
                  <p className="text-sm text-muted-foreground">View and edit your email sequences and landing page</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="gap-2">
                    <Eye className="h-4 w-4" />
                    Preview Landing Page
                  </Button>
                  <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                    <Edit3 className="h-4 w-4" />
                    Edit Copy
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                {/* Email Sequence */}
                <Card className="bg-card/80 border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Mail className="h-5 w-5 text-blue-400" />
                      Email Sequence
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[1, 2, 3, 4].map((num) => (
                      <div key={num} className="p-4 bg-secondary/30 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-foreground">Email {num}</span>
                          <span className="text-xs text-muted-foreground">Day {num === 1 ? 1 : num === 2 ? 3 : num === 3 ? 5 : 7}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {num === 1 ? 'Initial outreach with value proposition' :
                           num === 2 ? 'Follow-up with case study' :
                           num === 3 ? 'Social proof and testimonials' :
                           'Final follow-up with offer'}
                        </p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Landing Page */}
                <Card className="bg-card/80 border-border/50">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Globe className="h-5 w-5 text-green-400" />
                      Landing Page
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="aspect-video bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg flex items-center justify-center mb-4">
                      <div className="text-center">
                        <div className="w-16 h-16 rounded-xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
                          <Globe className="h-8 w-8 text-primary" />
                        </div>
                        <p className="text-sm text-muted-foreground">Landing Page Preview</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Page views</span>
                        <span className="text-foreground">1,247</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Conversions</span>
                        <span className="text-foreground">89 (7.1%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Avg. time on page</span>
                        <span className="text-foreground">2m 34s</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Performance Analytics</h2>
                <p className="text-sm text-muted-foreground">Detailed metrics and conversion funnel</p>
              </div>

              {/* Funnel */}
              <Card className="bg-card/80 border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg">Conversion Funnel</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between gap-4 h-64">
                    {[
                      { label: 'Emails Sent', value: experiment.metrics.emailsSent, color: 'bg-blue-500' },
                      { label: 'Opened', value: experiment.metrics.emailsOpened, color: 'bg-blue-400' },
                      { label: 'Replied', value: experiment.metrics.emailsReplied, color: 'bg-green-500' },
                      { label: 'Calls Connected', value: experiment.metrics.callsConnected, color: 'bg-purple-500' },
                      { label: 'Meetings', value: experiment.metrics.meetingsBooked, color: 'bg-yellow-500' },
                      { label: 'Leads', value: experiment.metrics.leads, color: 'bg-primary' }
                    ].map((item, index) => {
                      const maxValue = experiment.metrics.emailsSent
                      const height = maxValue > 0 ? (item.value / maxValue) * 100 : 0
                      return (
                        <div key={index} className="flex-1 flex flex-col items-center">
                          <p className="text-lg font-bold text-foreground mb-2">{item.value.toLocaleString()}</p>
                          <div className="w-full bg-secondary/30 rounded-t-lg relative" style={{ height: '180px' }}>
                            <div
                              className={`absolute bottom-0 left-0 right-0 ${item.color} rounded-t-lg transition-all`}
                              style={{ height: `${Math.max(height, 5)}%` }}
                            />
                          </div>
                          <p className="text-xs text-muted-foreground mt-2 text-center">{item.label}</p>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Detailed Metrics Grid */}
              <div className="grid grid-cols-4 gap-4">
                <Card className="bg-card/80 border-border/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Mail className="h-4 w-4 text-blue-400" />
                      Email Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total Sent</span>
                      <span className="text-sm font-medium text-foreground">{experiment.metrics.emailsSent.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Opened</span>
                      <span className="text-sm font-medium text-foreground">{experiment.metrics.emailsOpened} ({openRate}%)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Replied</span>
                      <span className="text-sm font-medium text-foreground">{experiment.metrics.emailsReplied} ({replyRate}%)</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card/80 border-border/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Phone className="h-4 w-4 text-green-400" />
                      Phone Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Calls Made</span>
                      <span className="text-sm font-medium text-foreground">{experiment.metrics.callsMade}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Connected</span>
                      <span className="text-sm font-medium text-foreground">{experiment.metrics.callsConnected} ({connectRate}%)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Meetings</span>
                      <span className="text-sm font-medium text-foreground">{experiment.metrics.meetingsBooked}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card/80 border-border/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Megaphone className="h-4 w-4 text-purple-400" />
                      Ad Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Impressions</span>
                      <span className="text-sm font-medium text-foreground">{experiment.metrics.adImpressions.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Clicks</span>
                      <span className="text-sm font-medium text-foreground">{experiment.metrics.adClicks} ({adCTR}%)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Spend</span>
                      <span className="text-sm font-medium text-foreground">${experiment.metrics.adSpend}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card/80 border-border/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Share2 className="h-4 w-4 text-pink-400" />
                      Social Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Posts</span>
                      <span className="text-sm font-medium text-foreground">{experiment.metrics.postsPublished}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Engagement</span>
                      <span className="text-sm font-medium text-foreground">{experiment.metrics.socialEngagement.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Followers</span>
                      <span className="text-sm font-medium text-foreground">+{experiment.metrics.followersGained}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Add Testing Modal */}
      {showAddTest && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl bg-card border-border/50">
            <CardHeader className="border-b border-border/30">
              <div className="flex items-center justify-between">
                <CardTitle>Add Additional Testing</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowAddTest(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <p className="text-muted-foreground mb-6">
                Boost your experiment with additional testing capacity
              </p>
              <div className="grid grid-cols-2 gap-4">
                {additionalTestPackages.map((pkg) => (
                  <button
                    key={pkg.id}
                    className="p-4 rounded-xl border-2 border-border/50 hover:border-primary/50 bg-secondary/20 text-left transition-all"
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center mb-3 text-primary">
                      {pkg.icon}
                    </div>
                    <h4 className="font-semibold text-foreground mb-1">{pkg.name}</h4>
                    <p className="text-xs text-muted-foreground mb-3">{pkg.description}</p>
                    <p className="text-lg font-bold text-primary">${pkg.price}</p>
                  </button>
                ))}
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-border/30">
                <Button variant="outline" onClick={() => setShowAddTest(false)}>
                  Cancel
                </Button>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Add to Experiment
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Iterate Modal */}
      {showIterateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="w-full max-w-lg bg-card border-border/50">
            <CardHeader className="border-b border-border/30">
              <div className="flex items-center justify-between">
                <CardTitle>Create New Iteration</CardTitle>
                <Button variant="ghost" size="icon" onClick={() => setShowIterateModal(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground/70 mb-1.5 block">
                    Iteration Type
                  </label>
                  <select className="w-full bg-secondary/50 border border-border/50 rounded-lg px-3 py-2 text-foreground">
                    <option value="copy_change">Copy Change</option>
                    <option value="targeting_change">Targeting Change</option>
                    <option value="ab_test">A/B Test</option>
                    <option value="package_upgrade">Package Upgrade</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground/70 mb-1.5 block">
                    Description
                  </label>
                  <Textarea
                    value={iterationNote}
                    onChange={(e) => setIterationNote(e.target.value)}
                    placeholder="Describe the changes you're making..."
                    className="bg-secondary/50 border-border/50 min-h-[100px]"
                  />
                </div>
                <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-400 mt-0.5" />
                    <p className="text-sm text-yellow-400">
                      Iterations may take 24-48 hours to reflect in metrics
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-border/30">
                <Button variant="outline" onClick={() => setShowIterateModal(false)}>
                  Cancel
                </Button>
                <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  <Check className="h-4 w-4" />
                  Apply Iteration
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
