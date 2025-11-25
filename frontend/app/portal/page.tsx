'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  LayoutDashboard, Plus, Search, Filter, TrendingUp,
  Mail, Phone, Megaphone, Clock, CheckCircle2, AlertCircle, PlayCircle,
  BarChart3, Users, DollarSign, Target, MoreHorizontal,
  Calendar, Zap, Eye, Settings, Bell, LogOut, Share2, Newspaper,
  ClipboardList, Gift, Loader2
} from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase'
import type { ChannelType, TierName, AutomationLevel, ExperimentStatus } from '@/lib/database.types'

// Channel configuration types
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
  ideaId: string | null
  title: string
  description: string
  totalCost: number
  status: ExperimentStatus
  startDate: string
  metrics: ExperimentMetrics
  channels: ExperimentChannels
  synergies: { channels: string[], boost: string }[]
}

// Channel metadata for display
const CHANNEL_META: Record<ChannelType, { name: string, icon: typeof Mail, color: string, bgColor: string }> = {
  email: { name: 'Email', icon: Mail, color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
  calls: { name: 'Calls', icon: Phone, color: 'text-green-400', bgColor: 'bg-green-500/20' },
  social_media: { name: 'Social', icon: Share2, color: 'text-pink-400', bgColor: 'bg-pink-500/20' },
  paid_ads: { name: 'Ads', icon: Megaphone, color: 'text-purple-400', bgColor: 'bg-purple-500/20' },
  press: { name: 'Press', icon: Newspaper, color: 'text-orange-400', bgColor: 'bg-orange-500/20' },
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

export default function PortalPage() {
  const router = useRouter()
  const { user, profile, isLoading: authLoading, signOut } = useAuth()
  const [experiments, setExperiments] = useState<ExperimentData[]>([])
  const [isLoadingExperiments, setIsLoadingExperiments] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const supabase = createClient()

  // Redirect to sign in if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/signin')
    }
  }, [authLoading, user, router])

  // Fetch experiments from Supabase
  useEffect(() => {
    const fetchExperiments = async () => {
      if (!user) return

      setIsLoadingExperiments(true)

      try {
        // Fetch experiments with their channels and synergies
        const { data: experimentsData, error: expError } = await supabase
          .from('experiments')
          .select(`
            *,
            experiment_channels (*),
            experiment_synergies (*)
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (expError) {
          console.error('Error fetching experiments:', expError)
          setIsLoadingExperiments(false)
          return
        }

        // Transform database data to frontend format
        const transformedExperiments: ExperimentData[] = (experimentsData || []).map((exp: any) => {
          // Build channels object
          const channels: ExperimentChannels = {
            email: null, calls: null, social_media: null, paid_ads: null,
            press: null, surveys: null, influencer: null
          }

          (exp.experiment_channels || []).forEach((ch: any) => {
            const channelKey = ch.channel as ChannelType
            if (channelKey === 'social_media') {
              channels[channelKey] = {
                enabled: true,
                tier: ch.tier,
                budget: ch.budget,
                volume: ch.volume,
                automationLevel: ch.automation_level || 'bootstrapped',
                platforms: ch.platforms || []
              }
            } else {
              channels[channelKey] = {
                enabled: true,
                tier: ch.tier,
                budget: ch.budget,
                volume: ch.volume
              }
            }
          })

          // Build synergies array
          const synergies = (exp.experiment_synergies || []).map((syn: any) => ({
            channels: syn.channels,
            boost: syn.boost
          }))

          // Build metrics from channel data (will be populated by actual metrics later)
          const metrics: ExperimentMetrics = {
            emailsSent: 0, emailsOpened: 0, emailsReplied: 0,
            callsMade: 0, callsConnected: 0, meetingsBooked: 0,
            adImpressions: 0, adClicks: 0, adSpend: 0,
            postsPublished: 0, socialEngagement: 0, followersGained: 0,
            pitchesSent: 0, coverageSecured: 0, backlinks: 0,
            surveyResponses: 0, completionRate: 0,
            influencerPartnerships: 0, influencerReach: 0,
            leads: exp.total_leads || 0,
            revenue: exp.total_revenue || 0
          }

          // Extract metrics from channel data if available
          const expChannels = exp.experiment_channels || []
          expChannels.forEach((ch: any) => {
            const m = ch.metrics || {}
            if (ch.channel === 'email') {
              metrics.emailsSent = m.emails_sent || 0
              metrics.emailsOpened = m.emails_opened || 0
              metrics.emailsReplied = m.emails_replied || 0
            } else if (ch.channel === 'calls') {
              metrics.callsMade = m.calls_made || 0
              metrics.callsConnected = m.calls_connected || 0
              metrics.meetingsBooked = m.meetings_booked || 0
            } else if (ch.channel === 'paid_ads') {
              metrics.adImpressions = m.impressions || 0
              metrics.adClicks = m.clicks || 0
              metrics.adSpend = m.ad_spend || 0
            } else if (ch.channel === 'social_media') {
              metrics.postsPublished = m.posts_published || 0
              metrics.socialEngagement = m.engagement || 0
              metrics.followersGained = m.followers_gained || 0
            } else if (ch.channel === 'press') {
              metrics.pitchesSent = m.pitches_sent || 0
              metrics.coverageSecured = m.coverage_secured || 0
              metrics.backlinks = m.backlinks || 0
            } else if (ch.channel === 'surveys') {
              metrics.surveyResponses = m.responses || 0
              metrics.completionRate = m.completion_rate || 0
            } else if (ch.channel === 'influencer') {
              metrics.influencerPartnerships = m.partnerships || 0
              metrics.influencerReach = m.reach || 0
            }
          })

          return {
            id: exp.id,
            ideaId: exp.idea_id,
            title: exp.title,
            description: exp.description || '',
            totalCost: exp.total_cost || 0,
            status: exp.status,
            startDate: exp.start_date || exp.created_at?.split('T')[0],
            metrics,
            channels,
            synergies
          }
        })

        setExperiments(transformedExperiments)
      } catch (err) {
        console.error('Error:', err)
      } finally {
        setIsLoadingExperiments(false)
      }
    }

    if (user) {
      fetchExperiments()
    }
  }, [user, supabase])

  const handleSignOut = async () => {
    await signOut()
    router.push('/')
  }

  const filteredExperiments = experiments.filter(exp => {
    const matchesSearch = exp.title.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || exp.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'text-green-400 bg-green-500/20'
      case 'completed': return 'text-blue-400 bg-blue-500/20'
      case 'pending': return 'text-yellow-400 bg-yellow-500/20'
      case 'paused': return 'text-orange-400 bg-orange-500/20'
      default: return 'text-muted-foreground bg-secondary'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running': return <PlayCircle className="h-3.5 w-3.5" />
      case 'completed': return <CheckCircle2 className="h-3.5 w-3.5" />
      case 'pending': return <Clock className="h-3.5 w-3.5" />
      case 'paused': return <AlertCircle className="h-3.5 w-3.5" />
      default: return null
    }
  }

  const getEnabledChannels = (channels: ExperimentChannels): { id: ChannelType, config: ChannelConfig | SocialMediaConfig }[] => {
    const enabled: { id: ChannelType, config: ChannelConfig | SocialMediaConfig }[] = []
    Object.entries(channels).forEach(([id, config]) => {
      if (config && config.enabled) {
        enabled.push({ id: id as ChannelType, config })
      }
    })
    return enabled
  }

  // Calculate summary metrics
  const totalExperiments = experiments.length
  const activeExperiments = experiments.filter(e => e.status === 'running').length
  const totalLeads = experiments.reduce((sum, e) => sum + e.metrics.leads, 0)
  const totalRevenue = experiments.reduce((sum, e) => sum + e.metrics.revenue, 0)
  const totalCostSpent = experiments.filter(e => e.status === 'running').reduce((sum, e) => sum + e.totalCost, 0)
  const freeExperiments = experiments.filter(e => e.totalCost === 0).length

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  // Not authenticated
  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border/50 flex flex-col">
        {/* Logo */}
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

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          <Link href="/portal" className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary">
            <LayoutDashboard className="h-5 w-5" />
            <span className="font-medium">Dashboard</span>
          </Link>
          <Link href="/portal" className="flex items-center gap-3 px-3 py-2 rounded-lg text-muted-foreground hover:bg-secondary/50 hover:text-foreground transition-colors">
            <Target className="h-5 w-5" />
            <span>Experiments</span>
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

        {/* User Section */}
        <div className="p-4 border-t border-border/50">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center">
              <span className="text-white text-sm font-medium">
                {profile?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase() || user.email?.[0].toUpperCase() || 'U'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{profile?.full_name || 'User'}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={handleSignOut}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur border-b border-border/50">
          <div className="flex items-center justify-between px-8 py-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Operator Dashboard</h1>
              <p className="text-sm text-muted-foreground">Track and manage your GTM experiments</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5 text-muted-foreground" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </Button>
              <Link href="/">
                <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-4 w-4" />
                  New Experiment
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-5 gap-4 mb-8">
            <Card className="bg-card/80 border-border/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <Target className="h-4 w-4 text-blue-400" />
                  </div>
                  <span className="text-xs text-muted-foreground">Total</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{totalExperiments}</p>
                <p className="text-xs text-muted-foreground">Experiments</p>
              </CardContent>
            </Card>

            <Card className="bg-card/80 border-border/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-green-500/20 flex items-center justify-center">
                    <Zap className="h-4 w-4 text-green-400" />
                  </div>
                  <span className="text-xs text-green-400 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" /> Active
                  </span>
                </div>
                <p className="text-2xl font-bold text-foreground">{activeExperiments}</p>
                <p className="text-xs text-muted-foreground">Running Now</p>
              </CardContent>
            </Card>

            <Card className="bg-card/80 border-border/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-purple-500/20 flex items-center justify-center">
                    <Users className="h-4 w-4 text-purple-400" />
                  </div>
                  <span className="text-xs text-muted-foreground">Total</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{totalLeads}</p>
                <p className="text-xs text-muted-foreground">Leads Generated</p>
              </CardContent>
            </Card>

            <Card className="bg-card/80 border-border/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                    <DollarSign className="h-4 w-4 text-yellow-400" />
                  </div>
                  <span className="text-xs text-green-400 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" /> Revenue
                  </span>
                </div>
                <p className="text-2xl font-bold text-foreground">${totalRevenue.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Revenue</p>
              </CardContent>
            </Card>

            <Card className="bg-card/80 border-border/50">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-500/20 flex items-center justify-center">
                    <Gift className="h-4 w-4 text-slate-400" />
                  </div>
                  <span className="text-xs text-muted-foreground">${totalCostSpent} spent</span>
                </div>
                <p className="text-2xl font-bold text-foreground">{freeExperiments}</p>
                <p className="text-xs text-muted-foreground">Free Tier</p>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search experiments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-secondary/50 border-border/50"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-secondary/50 border border-border/50 rounded-lg px-3 py-2 text-sm text-foreground"
              >
                <option value="all">All Status</option>
                <option value="running">Running</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="paused">Paused</option>
              </select>
            </div>
          </div>

          {/* Loading State */}
          {isLoadingExperiments && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          {/* Experiments List */}
          {!isLoadingExperiments && (
            <div className="space-y-4">
              {filteredExperiments.map((experiment) => {
                const enabledChannels = getEnabledChannels(experiment.channels)

                return (
                  <Card key={experiment.id} className="bg-card/80 border-border/50 hover:border-primary/30 transition-colors">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-foreground">{experiment.title}</h3>
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(experiment.status)}`}>
                              {getStatusIcon(experiment.status)}
                              {experiment.status.charAt(0).toUpperCase() + experiment.status.slice(1)}
                            </span>
                            {experiment.totalCost === 0 ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-500/20 text-slate-400 border border-slate-500/30">
                                <Gift className="h-3 w-3" /> Free
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                ${experiment.totalCost}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{experiment.description}</p>

                          {/* Channel badges with tiers */}
                          <div className="flex items-center gap-4 text-xs">
                            <span className="flex items-center gap-1 text-muted-foreground">
                              <Calendar className="h-3.5 w-3.5" />
                              Started {experiment.startDate}
                            </span>
                            <div className="flex items-center gap-2 flex-wrap">
                              {enabledChannels.map(({ id, config }) => {
                                const meta = CHANNEL_META[id]
                                const Icon = meta.icon
                                return (
                                  <span key={id} className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md ${meta.bgColor}`}>
                                    <Icon className={`h-3 w-3 ${meta.color}`} />
                                    <span className={meta.color}>{meta.name}</span>
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${getTierBadgeStyle(config.tier)}`}>
                                      {config.tier.charAt(0).toUpperCase() + config.tier.slice(1)}
                                    </span>
                                  </span>
                                )
                              })}
                            </div>
                          </div>

                          {/* Synergies */}
                          {experiment.synergies.length > 0 && (
                            <div className="flex items-center gap-2 mt-2">
                              <Zap className="h-3 w-3 text-yellow-400" />
                              <span className="text-xs text-yellow-400">
                                {experiment.synergies.length} synerg{experiment.synergies.length === 1 ? 'y' : 'ies'} active
                              </span>
                              {experiment.synergies.slice(0, 2).map((syn, i) => (
                                <span key={i} className="text-xs text-muted-foreground">
                                  ({syn.channels.map(c => CHANNEL_META[c as ChannelType]?.name || c).join(' + ')} {syn.boost})
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Link href={`/portal/experiment/${experiment.id}`}>
                            <Button variant="outline" size="sm" className="gap-2 border-primary/50 text-primary hover:bg-primary/10">
                              <Eye className="h-4 w-4" />
                              View Details
                            </Button>
                          </Link>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </div>
                      </div>

                      {/* Metrics Row */}
                      {experiment.status !== 'pending' && (
                        <div className="grid grid-cols-7 gap-3 pt-4 border-t border-border/30">
                          {experiment.channels.email && (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                                <Mail className="h-3 w-3 text-blue-400" /> Emails
                              </p>
                              <p className="text-base font-semibold text-foreground">{experiment.metrics.emailsSent.toLocaleString()}</p>
                              {experiment.metrics.emailsSent > 0 && (
                                <p className="text-xs text-blue-400">
                                  {((experiment.metrics.emailsOpened / experiment.metrics.emailsSent) * 100).toFixed(0)}% opened
                                </p>
                              )}
                            </div>
                          )}

                          {experiment.channels.calls && (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                                <Phone className="h-3 w-3 text-green-400" /> Calls
                              </p>
                              <p className="text-base font-semibold text-foreground">{experiment.metrics.callsMade}</p>
                              {experiment.metrics.callsMade > 0 && (
                                <p className="text-xs text-green-400">
                                  {experiment.metrics.meetingsBooked} meetings
                                </p>
                              )}
                            </div>
                          )}

                          {experiment.channels.social_media && (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                                <Share2 className="h-3 w-3 text-pink-400" /> Social
                              </p>
                              <p className="text-base font-semibold text-foreground">{experiment.metrics.postsPublished}</p>
                              <p className="text-xs text-pink-400">
                                +{experiment.metrics.followersGained} followers
                              </p>
                            </div>
                          )}

                          {experiment.channels.paid_ads && (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                                <Megaphone className="h-3 w-3 text-purple-400" /> Ads
                              </p>
                              <p className="text-base font-semibold text-foreground">{experiment.metrics.adClicks.toLocaleString()}</p>
                              <p className="text-xs text-purple-400">
                                {experiment.metrics.adImpressions > 0 ? ((experiment.metrics.adClicks / experiment.metrics.adImpressions) * 100).toFixed(1) : 0}% CTR
                              </p>
                            </div>
                          )}

                          {experiment.channels.press && (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                                <Newspaper className="h-3 w-3 text-orange-400" /> Press
                              </p>
                              <p className="text-base font-semibold text-foreground">{experiment.metrics.pitchesSent}</p>
                              <p className="text-xs text-orange-400">
                                {experiment.metrics.coverageSecured} coverage
                              </p>
                            </div>
                          )}

                          {experiment.channels.surveys && (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                                <ClipboardList className="h-3 w-3 text-cyan-400" /> Surveys
                              </p>
                              <p className="text-base font-semibold text-foreground">{experiment.metrics.surveyResponses}</p>
                              <p className="text-xs text-cyan-400">
                                {experiment.metrics.completionRate}% complete
                              </p>
                            </div>
                          )}

                          {experiment.channels.influencer && (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                                <Users className="h-3 w-3 text-amber-400" /> Influencer
                              </p>
                              <p className="text-base font-semibold text-foreground">{experiment.metrics.influencerPartnerships}</p>
                              <p className="text-xs text-amber-400">
                                {(experiment.metrics.influencerReach / 1000).toFixed(0)}k reach
                              </p>
                            </div>
                          )}

                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Leads</p>
                            <p className="text-base font-semibold text-foreground">{experiment.metrics.leads}</p>
                            <p className="text-xs text-yellow-400">qualified</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">Revenue</p>
                            <p className="text-base font-semibold text-green-400">${experiment.metrics.revenue.toLocaleString()}</p>
                            {experiment.metrics.leads > 0 && (
                              <p className="text-xs text-muted-foreground">
                                ${(experiment.metrics.revenue / experiment.metrics.leads).toFixed(0)}/lead
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}

              {filteredExperiments.length === 0 && !isLoadingExperiments && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-secondary/50 flex items-center justify-center mx-auto mb-4">
                    <Target className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium text-foreground mb-2">No experiments found</h3>
                  <p className="text-muted-foreground mb-6">
                    {searchQuery ? 'Try a different search term' : 'Start your first GTM experiment to validate your ideas'}
                  </p>
                  <Link href="/">
                    <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                      <Plus className="h-4 w-4" />
                      Create Experiment
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
