'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import {
  ArrowLeft, ArrowRight, LayoutDashboard, Mail, Phone, Megaphone,
  Newspaper, ClipboardList, Users, Check, Loader2, Sparkles,
  Target, TrendingUp, AlertCircle, ChevronDown, ChevronUp,
  RefreshCw, Zap, ChevronLeft, ChevronRight, Share2, Gift
} from 'lucide-react'
import Link from 'next/link'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface BusinessIdea {
  id: string
  title: string
  description: string
  target_market: string
  value_proposition: string
  revenue_model: string
  differentiator: string
}

// Per-idea GTM state
interface IdeaGTMState {
  targetMarket: string
  originalTargetMarket: string
  targetMarketAnalysis: TargetMarketAnalysis | null
  channelRecommendations: ChannelRecommendation[]
  synergies: ChannelSynergy[]
  selectedChannels: Record<string, ChannelConfig>
  competitors: CompetitorInfo[]
  strategicRecommendations: StrategicRecommendations | null
  marketOverview: MarketOverview | null
  showCompetitors: boolean
  isAnalyzed: boolean
}

interface ChannelRecommendation {
  channel_id: 'email' | 'calls' | 'paid_ads' | 'press' | 'surveys' | 'influencer' | 'social_media'
  channel_name: string
  fit_score: number
  reasoning: string
  suggested_budget: string
  expected_timeline: string
  priority: 'high' | 'medium' | 'low'
}

interface ChannelSynergy {
  channels: string[]
  boost: string
  description: string
}

interface TargetMarketAnalysis {
  buyer_journey: string[]
  decision_makers: string[]
  buying_triggers: string[]
  preferred_channels: string[]
}

interface CompetitorInfo {
  name: string
  description: string
  website?: string
  funding_stage?: string
  pricing_model: string
  price_range: string
  marketing_channels: string[]
  strengths: string[]
  weaknesses: string[]
}

interface StrategicRecommendations {
  differentiation_opportunities: string[]
  pricing_positioning: string
  gtm_channel_gaps: string[]
  messaging_angles: string[]
}

interface MarketOverview {
  market_maturity: string
  consolidation_risk: string
  key_trends: string[]
}

interface ChannelConfig {
  enabled: boolean
  budget: number
  volume?: number
  tier?: 'free' | 'starter' | 'growth' | 'scale'
  config?: Record<string, unknown>
  content?: Record<string, unknown>
}

// Pricing tiers for each channel
interface ChannelTier {
  name: string
  price: number
  volume: number
  features: string[]
}

// Channel metadata with freemium tiers
const CHANNELS: Record<string, {
  id: string
  name: string
  description: string
  icon: typeof Mail
  color: string
  bgColor: string
  hasFree: boolean
  tiers: ChannelTier[]
  unit: string
}> = {
  email: {
    id: 'email',
    name: 'Email Outbound',
    description: 'Cold email sequences to prospects',
    icon: Mail,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/20',
    hasFree: true,
    unit: 'email',
    tiers: [
      { name: 'Free', price: 0, volume: 50, features: ['50 emails', 'Basic templates', 'Manual sending'] },
      { name: 'Starter', price: 9, volume: 250, features: ['250 emails', 'AI-written sequences', 'Automated follow-ups'] },
      { name: 'Growth', price: 29, volume: 1000, features: ['1,000 emails', 'A/B testing', 'Advanced analytics'] },
      { name: 'Scale', price: 79, volume: 5000, features: ['5,000 emails', 'Unlimited sequences', 'Priority support'] }
    ]
  },
  calls: {
    id: 'calls',
    name: 'Cold Calling',
    description: 'SDR phone outreach',
    icon: Phone,
    color: 'text-green-400',
    bgColor: 'bg-green-500/20',
    hasFree: true,
    unit: 'call',
    tiers: [
      { name: 'Free', price: 0, volume: 10, features: ['10 calls', 'Call scripts', 'Manual dialing'] },
      { name: 'Starter', price: 19, volume: 50, features: ['50 calls', 'AI call coaching', 'Recording & transcripts'] },
      { name: 'Growth', price: 49, volume: 150, features: ['150 calls', 'Power dialer', 'CRM integration'] },
      { name: 'Scale', price: 99, volume: 400, features: ['400 calls', 'Dedicated SDR time', 'Custom scripts'] }
    ]
  },
  social_media: {
    id: 'social_media',
    name: 'Social Media',
    description: 'Content strategy & brand building',
    icon: Share2,
    color: 'text-rose-400',
    bgColor: 'bg-rose-500/20',
    hasFree: true,
    unit: 'post',
    tiers: [
      { name: 'Free', price: 0, volume: 15, features: ['15 posts', 'Content templates', 'DIY posting'] },
      { name: 'Starter', price: 15, volume: 40, features: ['40 posts', 'AI-generated content', 'Scheduling'] },
      { name: 'Growth', price: 39, volume: 100, features: ['100 posts', 'Multi-platform', 'Video scripts'] },
      { name: 'Scale', price: 99, volume: 250, features: ['250 posts', 'Full automation', 'Engagement mgmt'] }
    ]
  },
  paid_ads: {
    id: 'paid_ads',
    name: 'Paid Ads',
    description: 'Meta/LinkedIn/Google advertising',
    icon: Megaphone,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/20',
    hasFree: true,
    unit: 'budget',
    tiers: [
      { name: 'Free', price: 0, volume: 25, features: ['$25 ad credit', 'Ad copy generation', 'Basic targeting'] },
      { name: 'Starter', price: 25, volume: 100, features: ['$100 ad spend', 'A/B creative testing', 'Audience insights'] },
      { name: 'Growth', price: 75, volume: 500, features: ['$500 ad spend', 'Retargeting', 'Multi-platform'] },
      { name: 'Scale', price: 199, volume: 2000, features: ['$2,000 ad spend', 'Full optimization', 'Advanced analytics'] }
    ]
  },
  press: {
    id: 'press',
    name: 'Press/PR',
    description: 'Media outreach & press releases',
    icon: Newspaper,
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/20',
    hasFree: false,
    unit: 'outlet',
    tiers: [
      { name: 'Starter', price: 299, volume: 5, features: ['5 media pitches', 'Press release draft', 'Media list'] },
      { name: 'Growth', price: 799, volume: 20, features: ['20 media pitches', 'Guaranteed coverage', 'Media training'] },
      { name: 'Scale', price: 1999, volume: 50, features: ['50 media pitches', 'Tier 1 outlets', 'Ongoing PR'] }
    ]
  },
  surveys: {
    id: 'surveys',
    name: 'Market Surveys',
    description: 'Market validation surveys',
    icon: ClipboardList,
    color: 'text-cyan-400',
    bgColor: 'bg-cyan-500/20',
    hasFree: true,
    unit: 'response',
    tiers: [
      { name: 'Free', price: 0, volume: 50, features: ['50 responses', 'Basic questions', 'Manual analysis'] },
      { name: 'Starter', price: 15, volume: 150, features: ['150 responses', 'AI analysis', 'Target audience'] },
      { name: 'Growth', price: 39, volume: 500, features: ['500 responses', 'Advanced segmentation', 'Insight reports'] },
      { name: 'Scale', price: 99, volume: 2000, features: ['2,000 responses', 'Panel access', 'Custom segments'] }
    ]
  },
  influencer: {
    id: 'influencer',
    name: 'Influencer',
    description: 'Industry influencer partnerships',
    icon: Users,
    color: 'text-pink-400',
    bgColor: 'bg-pink-500/20',
    hasFree: false,
    unit: 'influencer',
    tiers: [
      { name: 'Starter', price: 199, volume: 1, features: ['1 micro-influencer', 'Content brief', 'Basic analytics'] },
      { name: 'Growth', price: 499, volume: 3, features: ['3 influencers', 'Campaign mgmt', 'Performance tracking'] },
      { name: 'Scale', price: 1499, volume: 10, features: ['10 influencers', 'Full management', 'ROI optimization'] }
    ]
  }
}

// Synergy definitions
const SYNERGIES = [
  { channels: ['email', 'calls'], boost: '+40%', description: 'Email + Calls: Higher response rate' },
  { channels: ['paid_ads', 'email'], boost: '+30%', description: 'Ads + Email: Better conversion' },
  { channels: ['press', 'paid_ads'], boost: '+25%', description: 'Press + Ads: Improved CTR' },
  { channels: ['social_media', 'paid_ads'], boost: '+35%', description: 'Social + Ads: Brand lift' },
  { channels: ['social_media', 'influencer'], boost: '+50%', description: 'Social + Influencer: Amplified reach' },
  { channels: ['email', 'social_media'], boost: '+20%', description: 'Email + Social: Multi-touch nurture' }
]

export default function GTMStrategyPage() {
  const router = useRouter()

  // Multiple ideas support
  const [allIdeas, setAllIdeas] = useState<BusinessIdea[]>([])
  const [currentIdeaIndex, setCurrentIdeaIndex] = useState(0)
  const [ideaGTMStates, setIdeaGTMStates] = useState<Record<string, IdeaGTMState>>({})

  // AI Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisError, setAnalysisError] = useState<string | null>(null)

  // UI State
  const [expandedSection, setExpandedSection] = useState<string | null>('recommendations')

  const hasLoadedRef = useRef(false)

  // Get current idea and its state
  const currentIdea = allIdeas[currentIdeaIndex] || null
  const currentState = currentIdea ? ideaGTMStates[currentIdea.id] : null

  // Helper to initialize GTM state for an idea
  const initializeIdeaState = (idea: BusinessIdea): IdeaGTMState => ({
    targetMarket: idea.target_market || '',
    originalTargetMarket: idea.target_market || '',
    targetMarketAnalysis: null,
    channelRecommendations: [],
    synergies: [],
    selectedChannels: {},
    competitors: [],
    strategicRecommendations: null,
    marketOverview: null,
    showCompetitors: false,
    isAnalyzed: false
  })

  // Helper to update current idea's state
  const updateCurrentState = (updates: Partial<IdeaGTMState>) => {
    if (!currentIdea) return
    setIdeaGTMStates(prev => ({
      ...prev,
      [currentIdea.id]: {
        ...prev[currentIdea.id],
        ...updates
      }
    }))
  }

  // Load all ideas from session storage
  useEffect(() => {
    if (hasLoadedRef.current) return
    hasLoadedRef.current = true

    const stored = sessionStorage.getItem('selectedIdeas')
    if (stored) {
      const ideas: BusinessIdea[] = JSON.parse(stored)
      if (ideas.length > 0) {
        setAllIdeas(ideas)

        // Initialize state for all ideas
        const initialStates: Record<string, IdeaGTMState> = {}
        ideas.forEach(idea => {
          initialStates[idea.id] = initializeIdeaState(idea)
        })
        setIdeaGTMStates(initialStates)

        // Analyze first idea
        analyzeGTMStrategyForIdea(ideas[0], initialStates)
      }
    }
  }, [])

  // Analyze GTM strategy for a specific idea
  const analyzeGTMStrategyForIdea = async (idea: BusinessIdea, existingStates?: Record<string, IdeaGTMState>) => {
    setIsAnalyzing(true)
    setAnalysisError(null)

    try {
      const response = await fetch(`${API_URL}/api/gtm/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to analyze GTM strategy')
      }

      const data = await response.json()

      // Auto-enable high priority channels with free tier if available
      const initialChannels: Record<string, ChannelConfig> = {}
      data.channel_recommendations.forEach((rec: ChannelRecommendation) => {
        if (rec.priority === 'high' || rec.fit_score >= 70) {
          const channel = CHANNELS[rec.channel_id]
          if (!channel) return
          // Use free tier if available, otherwise first paid tier
          const tier = channel.tiers[0]
          initialChannels[rec.channel_id] = {
            enabled: true,
            budget: tier.price,
            volume: tier.volume,
            tier: tier.name.toLowerCase() as 'free' | 'starter' | 'growth' | 'scale'
          }
        }
      })

      // Update this idea's state
      const newState: Partial<IdeaGTMState> = {
        targetMarketAnalysis: data.target_market_analysis,
        channelRecommendations: data.channel_recommendations,
        synergies: data.synergies || [],
        selectedChannels: initialChannels,
        isAnalyzed: true
      }

      if (existingStates) {
        // During initialization
        setIdeaGTMStates(prev => ({
          ...prev,
          [idea.id]: { ...existingStates[idea.id], ...newState }
        }))
      } else {
        // After initialization
        setIdeaGTMStates(prev => ({
          ...prev,
          [idea.id]: { ...prev[idea.id], ...newState }
        }))
      }

    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Failed to analyze GTM strategy')
    } finally {
      setIsAnalyzing(false)
    }
  }

  // When switching ideas, analyze if not already analyzed
  const switchToIdea = (index: number) => {
    setCurrentIdeaIndex(index)
    const idea = allIdeas[index]
    const state = ideaGTMStates[idea.id]
    if (!state?.isAnalyzed) {
      analyzeGTMStrategyForIdea(idea)
    }
  }

  const refineTargetMarket = async () => {
    if (!currentIdea || !currentState) return
    if (currentState.targetMarket === currentState.originalTargetMarket) return
    setIsAnalyzing(true)

    try {
      const response = await fetch(`${API_URL}/api/gtm/refine-market`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idea: { ...currentIdea, target_market: currentState.targetMarket },
          original_target_market: currentState.originalTargetMarket,
          new_target_market: currentState.targetMarket,
          current_selections: currentState.selectedChannels
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to refine GTM strategy')
      }

      const data = await response.json()
      updateCurrentState({
        targetMarketAnalysis: data.target_market_analysis,
        channelRecommendations: data.channel_recommendations,
        synergies: data.synergies || [],
        originalTargetMarket: currentState.targetMarket
      })

      // Update the idea in session storage
      const stored = sessionStorage.getItem('selectedIdeas')
      if (stored) {
        const ideas = JSON.parse(stored)
        const ideaIdx = ideas.findIndex((i: BusinessIdea) => i.id === currentIdea.id)
        if (ideaIdx !== -1) {
          ideas[ideaIdx] = { ...ideas[ideaIdx], target_market: currentState.targetMarket }
          sessionStorage.setItem('selectedIdeas', JSON.stringify(ideas))
        }
      }

    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Failed to refine GTM strategy')
    } finally {
      setIsAnalyzing(false)
    }
  }

  const toggleChannel = (channelId: string, tierIndex?: number) => {
    if (!currentState) return
    const current = currentState.selectedChannels[channelId]
    const channel = CHANNELS[channelId]

    if (current?.enabled && tierIndex === undefined) {
      // Disable channel
      const { [channelId]: _, ...rest } = currentState.selectedChannels
      updateCurrentState({ selectedChannels: rest })
    } else {
      // Enable or change tier
      const selectedTierIndex = tierIndex ?? (channel.hasFree ? 0 : 0) // Default to first tier (free if available)
      const tier = channel.tiers[selectedTierIndex]
      updateCurrentState({
        selectedChannels: {
          ...currentState.selectedChannels,
          [channelId]: {
            enabled: true,
            budget: tier.price,
            volume: tier.volume,
            tier: tier.name.toLowerCase() as 'free' | 'starter' | 'growth' | 'scale'
          }
        }
      })
    }
  }

  const setChannelTier = (channelId: string, tierIndex: number) => {
    if (!currentState) return
    const channel = CHANNELS[channelId]
    const tier = channel.tiers[tierIndex]
    updateCurrentState({
      selectedChannels: {
        ...currentState.selectedChannels,
        [channelId]: {
          enabled: true,
          budget: tier.price,
          volume: tier.volume,
          tier: tier.name.toLowerCase() as 'free' | 'starter' | 'growth' | 'scale'
        }
      }
    })
  }

  const enableRecommendedChannels = () => {
    if (!currentState) return
    const recommended: Record<string, ChannelConfig> = {}
    currentState.channelRecommendations
      .filter(rec => rec.priority === 'high' || rec.fit_score >= 70)
      .forEach(rec => {
        const channel = CHANNELS[rec.channel_id]
        if (!channel) return
        // Default to free tier if available, otherwise first paid tier
        const tier = channel.tiers[0]
        recommended[rec.channel_id] = {
          enabled: true,
          budget: tier.price,
          volume: tier.volume,
          tier: tier.name.toLowerCase() as 'free' | 'starter' | 'growth' | 'scale'
        }
      })
    updateCurrentState({ selectedChannels: recommended })
  }

  const enableFreeChannels = () => {
    if (!currentState) return
    const freeChannels: Record<string, ChannelConfig> = {}
    Object.entries(CHANNELS)
      .filter(([_, channel]) => channel.hasFree)
      .forEach(([channelId, channel]) => {
        const freeTier = channel.tiers[0] // Free tier is always first
        freeChannels[channelId] = {
          enabled: true,
          budget: 0,
          volume: freeTier.volume,
          tier: 'free'
        }
      })
    updateCurrentState({ selectedChannels: freeChannels })
  }

  const setTargetMarket = (value: string) => {
    updateCurrentState({ targetMarket: value })
  }

  // Calculate totals across ALL ideas
  const getTotalBudgetForIdea = (state: IdeaGTMState) => {
    return Object.entries(state.selectedChannels).reduce((total, [_, config]) => {
      if (!config.enabled) return total
      return total + (config.budget || 0)
    }, 0)
  }

  const getActiveChannelCountForIdea = (state: IdeaGTMState) => {
    return Object.values(state.selectedChannels).filter(c => c.enabled).length
  }

  const getTotalBudget = () => {
    return Object.values(ideaGTMStates).reduce((total, state) => {
      return total + getTotalBudgetForIdea(state)
    }, 0)
  }

  const getTotalActiveChannels = () => {
    return Object.values(ideaGTMStates).reduce((total, state) => {
      return total + getActiveChannelCountForIdea(state)
    }, 0)
  }

  const getActiveSynergies = () => {
    if (!currentState) return []
    const activeChannelIds = Object.entries(currentState.selectedChannels)
      .filter(([_, config]) => config.enabled)
      .map(([id]) => id)

    return SYNERGIES.filter(synergy =>
      synergy.channels.every(ch => activeChannelIds.includes(ch))
    )
  }

  const getDiscount = () => {
    const count = getTotalActiveChannels()
    if (count >= 5) return 0.20
    if (count >= 3) return 0.10
    return 0
  }

  // Count free channels across all ideas
  const getFreeChannelCount = () => {
    return Object.values(ideaGTMStates).reduce((total, state) => {
      return total + Object.values(state.selectedChannels).filter(c => c.enabled && c.budget === 0).length
    }, 0)
  }

  const getPaidChannelCount = () => {
    return getTotalActiveChannels() - getFreeChannelCount()
  }

  const handleProceed = () => {
    // Save ALL GTM strategies to session storage
    const gtmStrategies = allIdeas.map(idea => {
      const state = ideaGTMStates[idea.id]
      return {
        ideaId: idea.id,
        ideaTitle: idea.title,
        targetMarket: state.targetMarket,
        channelRecommendations: state.channelRecommendations,
        selectedChannels: state.selectedChannels,
        competitiveAnalysis: state.competitors,
        strategicRecommendations: state.strategicRecommendations,
        totalBudget: getTotalBudgetForIdea(state),
        synergies: getActiveSynergiesForState(state)
      }
    })

    sessionStorage.setItem('gtmStrategies', JSON.stringify(gtmStrategies))
    // Also keep single gtmStrategy for backward compatibility
    if (gtmStrategies.length > 0) {
      sessionStorage.setItem('gtmStrategy', JSON.stringify(gtmStrategies[0]))
    }
    router.push('/checkout')
  }

  const getActiveSynergiesForState = (state: IdeaGTMState) => {
    const activeChannelIds = Object.entries(state.selectedChannels)
      .filter(([_, config]) => config.enabled)
      .map(([id]) => id)

    return SYNERGIES.filter(synergy =>
      synergy.channels.every(ch => activeChannelIds.includes(ch))
    )
  }

  // Count ideas with GTM configured
  const getConfiguredIdeasCount = () => {
    return Object.values(ideaGTMStates).filter(
      state => getActiveChannelCountForIdea(state) > 0
    ).length
  }

  // Header component
  const Header = () => (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
              <span className="text-primary font-bold text-sm">VF</span>
            </div>
            <span className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
              Venture Factory
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/portal">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground hover:bg-white/5">
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Operator Portal</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  )

  // Loading state - only show full-screen loader on initial load
  if (isAnalyzing && allIdeas.length > 0 && !currentState?.isAnalyzed) {
    return (
      <div className="min-h-screen aurora-bg flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Analyzing Your Market</h2>
            <p className="text-muted-foreground">AI is evaluating the best GTM channels for {currentIdea?.title || 'your business'}...</p>
          </div>
        </div>
      </div>
    )
  }

  if (allIdeas.length === 0) {
    return (
      <div className="min-h-screen aurora-bg flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-foreground mb-4">No ideas selected</h2>
            <p className="text-muted-foreground mb-6">Please go back and select business ideas first.</p>
            <Link href="/">
              <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                <ArrowLeft className="h-4 w-4" />
                Start Over
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen aurora-bg">
      <Header />
      <div className="container mx-auto px-4 py-8 max-w-6xl pt-24">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Website
          </button>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-foreground">Go-to-Market Strategy</h1>
                  <p className="text-sm text-muted-foreground">
                    {getConfiguredIdeasCount()} of {allIdeas.length} ideas configured
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Idea Selector Tabs */}
        {allIdeas.length > 1 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm text-muted-foreground">Select Business:</span>
              {currentIdeaIndex > 0 && (
                <button
                  onClick={() => switchToIdea(currentIdeaIndex - 1)}
                  className="p-1 rounded hover:bg-white/10 transition-colors"
                >
                  <ChevronLeft className="h-4 w-4 text-muted-foreground" />
                </button>
              )}
              {currentIdeaIndex < allIdeas.length - 1 && (
                <button
                  onClick={() => switchToIdea(currentIdeaIndex + 1)}
                  className="p-1 rounded hover:bg-white/10 transition-colors"
                >
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </button>
              )}
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {allIdeas.map((idea, index) => {
                const state = ideaGTMStates[idea.id]
                const channelCount = state ? getActiveChannelCountForIdea(state) : 0
                const isActive = index === currentIdeaIndex

                return (
                  <button
                    key={idea.id}
                    onClick={() => switchToIdea(index)}
                    className={`flex-shrink-0 px-4 py-3 rounded-lg border-2 transition-all text-left ${
                      isActive
                        ? 'border-primary bg-primary/10'
                        : 'border-border/50 bg-secondary/20 hover:border-primary/50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {idea.title}
                      </span>
                      {channelCount > 0 && (
                        <span className="px-1.5 py-0.5 text-xs rounded-full bg-primary/20 text-primary">
                          {channelCount}
                        </span>
                      )}
                      {state?.isAnalyzed && channelCount === 0 && (
                        <span className="px-1.5 py-0.5 text-xs rounded-full bg-yellow-500/20 text-yellow-400">
                          0
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Current Idea Header */}
        {currentIdea && (
          <div className="gradient-border mb-6">
            <Card className="bg-card/80 backdrop-blur border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-foreground">{currentIdea.title}</h2>
                    <p className="text-sm text-muted-foreground mt-1">{currentIdea.description}</p>
                  </div>
                  {isAnalyzing && currentState?.isAnalyzed && (
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Error Message */}
        {analysisError && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 text-destructive rounded-lg flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Analysis Error</p>
              <p className="text-sm mt-1">{analysisError}</p>
            </div>
          </div>
        )}

        {/* Section 1: Target Market Editor */}
        {currentState && (
        <div className="gradient-border mb-6">
          <Card className="bg-card/80 backdrop-blur border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                    <Target className="h-4 w-4 text-primary" />
                  </div>
                  <h2 className="text-lg font-semibold text-foreground">Target Market</h2>
                </div>
                {currentState.targetMarket !== currentState.originalTargetMarket && (
                  <Button
                    onClick={refineTargetMarket}
                    disabled={isAnalyzing}
                    className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    {isAnalyzing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    Re-analyze
                  </Button>
                )}
              </div>

              <div className="mb-4">
                <Textarea
                  value={currentState.targetMarket}
                  onChange={(e) => setTargetMarket(e.target.value)}
                  placeholder="Describe your target market..."
                  className="bg-secondary/50 border-border/50 min-h-[80px]"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Edit your target market to get updated channel recommendations
                </p>
              </div>

              {/* Target Market Analysis */}
              {currentState.targetMarketAnalysis && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 pt-4 border-t border-border/30">
                  <div className="bg-secondary/20 rounded-lg p-3">
                    <p className="text-xs text-primary/70 uppercase tracking-wide mb-2">Buyer Journey</p>
                    <ul className="text-sm text-foreground/80 space-y-1">
                      {currentState.targetMarketAnalysis.buyer_journey.slice(0, 3).map((stage, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="text-primary">{i + 1}.</span> {stage}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-secondary/20 rounded-lg p-3">
                    <p className="text-xs text-primary/70 uppercase tracking-wide mb-2">Decision Makers</p>
                    <ul className="text-sm text-foreground/80 space-y-1">
                      {currentState.targetMarketAnalysis.decision_makers.slice(0, 3).map((dm, i) => (
                        <li key={i}>{dm}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-secondary/20 rounded-lg p-3">
                    <p className="text-xs text-primary/70 uppercase tracking-wide mb-2">Buying Triggers</p>
                    <ul className="text-sm text-foreground/80 space-y-1">
                      {currentState.targetMarketAnalysis.buying_triggers.slice(0, 3).map((trigger, i) => (
                        <li key={i}>{trigger}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-secondary/20 rounded-lg p-3">
                    <p className="text-xs text-primary/70 uppercase tracking-wide mb-2">Preferred Channels</p>
                    <ul className="text-sm text-foreground/80 space-y-1">
                      {currentState.targetMarketAnalysis.preferred_channels.slice(0, 3).map((channel, i) => (
                        <li key={i}>{channel}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        )}

        {/* Section 2: AI Channel Recommendations */}
        {currentState && (
        <div className="gradient-border mb-6">
          <Card className="bg-card/80 backdrop-blur border-0">
            <CardContent className="p-6">
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setExpandedSection(expandedSection === 'recommendations' ? null : 'recommendations')}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                    <Sparkles className="h-4 w-4 text-yellow-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">AI Recommendations</h2>
                    <p className="text-sm text-muted-foreground">Channels ranked by fit score for your market</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={(e) => {
                      e.stopPropagation()
                      enableRecommendedChannels()
                    }}
                    variant="outline"
                    size="sm"
                    className="gap-2 border-primary/50 text-primary hover:bg-primary/10"
                  >
                    <Zap className="h-4 w-4" />
                    Enable Recommended
                  </Button>
                  {expandedSection === 'recommendations' ? <ChevronUp className="h-5 w-5 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 text-muted-foreground" />}
                </div>
              </div>

              {expandedSection === 'recommendations' && currentState.channelRecommendations.length > 0 && (
                <div className="mt-6 space-y-3">
                  {currentState.channelRecommendations
                    .sort((a, b) => b.fit_score - a.fit_score)
                    .map((rec) => {
                      const channel = CHANNELS[rec.channel_id]
                      const Icon = channel.icon
                      const isEnabled = currentState.selectedChannels[rec.channel_id]?.enabled

                      return (
                        <div
                          key={rec.channel_id}
                          className={`p-4 rounded-lg border-2 transition-all ${
                            isEnabled
                              ? 'border-primary bg-primary/10'
                              : 'border-border/30 bg-secondary/20 hover:border-border/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-lg ${channel.bgColor} flex items-center justify-center`}>
                                <Icon className={`h-5 w-5 ${channel.color}`} />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="font-semibold text-foreground">{rec.channel_name}</h3>
                                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                                    rec.priority === 'high'
                                      ? 'bg-green-500/20 text-green-400'
                                      : rec.priority === 'medium'
                                        ? 'bg-yellow-500/20 text-yellow-400'
                                        : 'bg-gray-500/20 text-gray-400'
                                  }`}>
                                    {rec.priority}
                                  </span>
                                </div>
                                <p className="text-sm text-muted-foreground">{rec.reasoning}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              {/* Fit Score */}
                              <div className="text-right">
                                <div className="text-2xl font-bold text-foreground">{rec.fit_score}</div>
                                <div className="text-xs text-muted-foreground">fit score</div>
                              </div>
                              {/* Budget & Timeline */}
                              <div className="text-right text-sm">
                                <div className="text-foreground/80">{rec.suggested_budget}</div>
                                <div className="text-muted-foreground">{rec.expected_timeline}</div>
                              </div>
                              {/* Toggle Button */}
                              <Button
                                onClick={() => toggleChannel(rec.channel_id)}
                                variant={isEnabled ? "default" : "outline"}
                                size="sm"
                                className={isEnabled ? "bg-primary" : ""}
                              >
                                {isEnabled ? <Check className="h-4 w-4" /> : 'Enable'}
                              </Button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        )}

        {/* Section 3: Channel Selection Grid */}
        {currentState && (
        <div className="gradient-border mb-6">
          <Card className="bg-card/80 backdrop-blur border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                    <TrendingUp className="h-4 w-4 text-blue-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">GTM Channels</h2>
                    <p className="text-sm text-muted-foreground">Select channels and choose your tier</p>
                  </div>
                </div>
                <Button
                  onClick={enableFreeChannels}
                  variant="outline"
                  size="sm"
                  className="gap-2 border-green-500/50 text-green-400 hover:bg-green-500/10"
                >
                  <Gift className="h-4 w-4" />
                  Start Free
                </Button>
              </div>

              <div className="space-y-4">
                {Object.entries(CHANNELS).map(([channelId, channel]) => {
                  const Icon = channel.icon
                  const isEnabled = currentState.selectedChannels[channelId]?.enabled
                  const selectedTier = currentState.selectedChannels[channelId]?.tier
                  const recommendation = currentState.channelRecommendations.find(r => r.channel_id === channelId)
                  const selectedTierIndex = channel.tiers.findIndex(t => t.name.toLowerCase() === selectedTier)

                  return (
                    <div
                      key={channelId}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        isEnabled
                          ? 'border-primary bg-primary/5'
                          : 'border-border/50 bg-secondary/20'
                      }`}
                    >
                      {/* Channel Header */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg ${channel.bgColor} flex items-center justify-center`}>
                            <Icon className={`h-5 w-5 ${channel.color}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-foreground">{channel.name}</h4>
                              {channel.hasFree && (
                                <span className="text-xs px-1.5 py-0.5 rounded bg-green-500/20 text-green-400">FREE TIER</span>
                              )}
                              {recommendation && (
                                <span className={`text-xs px-1.5 py-0.5 rounded ${
                                  recommendation.fit_score >= 70 ? 'bg-primary/20 text-primary' : 'bg-secondary/50 text-muted-foreground'
                                }`}>
                                  {recommendation.fit_score}% fit
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">{channel.description}</p>
                          </div>
                        </div>
                        <Button
                          onClick={() => toggleChannel(channelId)}
                          variant={isEnabled ? "default" : "outline"}
                          size="sm"
                          className={isEnabled ? "bg-primary" : ""}
                        >
                          {isEnabled ? <Check className="h-4 w-4" /> : 'Add'}
                        </Button>
                      </div>

                      {/* Tier Selection */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {channel.tiers.map((tier, tierIdx) => {
                          const isTierSelected = isEnabled && selectedTierIndex === tierIdx

                          return (
                            <button
                              key={tier.name}
                              onClick={(e) => {
                                e.stopPropagation()
                                setChannelTier(channelId, tierIdx)
                              }}
                              className={`p-3 rounded-lg border transition-all text-left ${
                                isTierSelected
                                  ? 'border-primary bg-primary/20'
                                  : 'border-border/30 bg-secondary/10 hover:border-border/50'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className={`text-xs font-medium ${isTierSelected ? 'text-primary' : 'text-muted-foreground'}`}>
                                  {tier.name}
                                </span>
                                {tier.price === 0 && (
                                  <Gift className="h-3 w-3 text-green-400" />
                                )}
                              </div>
                              <div className="text-lg font-bold text-foreground">
                                {tier.price === 0 ? 'Free' : `$${tier.price}`}
                              </div>
                              <div className="text-xs text-muted-foreground mt-1">
                                {tier.volume} {channel.unit}s
                              </div>
                              {isTierSelected && (
                                <div className="mt-2 pt-2 border-t border-border/30">
                                  {tier.features.slice(0, 2).map((f, i) => (
                                    <p key={i} className="text-xs text-foreground/70 truncate">{f}</p>
                                  ))}
                                </div>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Synergies Display */}
              {getActiveSynergies().length > 0 && (
                <div className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <p className="text-sm font-medium text-green-400 mb-2 flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    Active Synergies
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {getActiveSynergies().map((synergy, i) => (
                      <span key={i} className="text-sm text-green-300 bg-green-500/20 px-2 py-1 rounded">
                        {synergy.description} <span className="font-bold">{synergy.boost}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        )}

        {/* Fixed Bottom Summary Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur border-t border-border/30 p-4">
          <div className="container mx-auto max-w-6xl flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-sm text-muted-foreground">Ideas Configured</p>
                <p className="text-xl font-bold text-foreground">{getConfiguredIdeasCount()} / {allIdeas.length}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Channels</p>
                <div className="flex items-center gap-2">
                  {getFreeChannelCount() > 0 && (
                    <span className="text-lg font-bold text-green-400">{getFreeChannelCount()} free</span>
                  )}
                  {getFreeChannelCount() > 0 && getPaidChannelCount() > 0 && (
                    <span className="text-muted-foreground">+</span>
                  )}
                  {getPaidChannelCount() > 0 && (
                    <span className="text-xl font-bold text-foreground">{getPaidChannelCount()} paid</span>
                  )}
                  {getTotalActiveChannels() === 0 && (
                    <span className="text-xl font-bold text-muted-foreground">0</span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Cost</p>
                <div className="flex items-baseline gap-2">
                  {getTotalBudget() === 0 ? (
                    <span className="text-xl font-bold text-green-400">Free</span>
                  ) : (
                    <>
                      {getDiscount() > 0 && (
                        <span className="text-sm text-muted-foreground line-through">
                          ${getTotalBudget().toLocaleString()}
                        </span>
                      )}
                      <span className="text-xl font-bold text-foreground">
                        ${Math.round(getTotalBudget() * (1 - getDiscount())).toLocaleString()}
                      </span>
                      {getDiscount() > 0 && (
                        <span className="text-sm text-green-400">-{Math.round(getDiscount() * 100)}%</span>
                      )}
                    </>
                  )}
                </div>
              </div>
              {getActiveSynergies().length > 0 && (
                <div className="flex items-center gap-2 text-sm text-green-400">
                  <Zap className="h-4 w-4" />
                  {getActiveSynergies().length} synergy bonus{getActiveSynergies().length > 1 ? 'es' : ''}
                </div>
              )}
            </div>
            <Button
              size="lg"
              onClick={handleProceed}
              disabled={getConfiguredIdeasCount() === 0}
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Run Experiments
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Spacer for fixed bottom bar */}
        <div className="h-28" />
      </div>
    </div>
  )
}
