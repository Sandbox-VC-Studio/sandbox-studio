'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  ArrowLeft, ArrowRight, LayoutDashboard, Globe, Rocket,
  ChevronDown, ChevronUp, Save, Zap, Target,
  MessageSquare, HelpCircle, Eye, Loader2, Sparkles, Palette, Wand2,
  Building2, TrendingUp
} from 'lucide-react'
import Link from 'next/link'

interface BusinessIdea {
  id: string
  title: string
  description: string
  target_market: string
  value_proposition: string
  revenue_model: string
  differentiator: string
  // Landing page copy
  hero_headline?: string
  hero_subheadline?: string
  social_proof_1?: string
  benefit_1_headline?: string
  benefit_1_description?: string
  benefit_2_headline?: string
  benefit_2_description?: string
  benefit_3_headline?: string
  benefit_3_description?: string
  testimonial_text?: string
  testimonial_author?: string
  faq_1_question?: string
  faq_1_answer?: string
  faq_2_question?: string
  faq_2_answer?: string
  faq_3_question?: string
  faq_3_answer?: string
  final_cta_headline?: string
  final_cta_button?: string
  // Website theme/style
  website_theme?: string
}

const STYLE_PRESETS = [
  { id: 'professional', label: 'Professional', description: 'Formal, trustworthy, enterprise-focused' },
  { id: 'playful', label: 'Playful', description: 'Friendly, casual, conversational with personality' },
  { id: 'bold', label: 'Bold', description: 'Strong claims, confident, action-oriented' },
  { id: 'minimal', label: 'Minimal', description: 'Simple, clean, no fluff' },
  { id: 'technical', label: 'Technical', description: 'Precise, detailed, appeals to technical buyers' },
  { id: 'luxury', label: 'Luxury', description: 'Premium, exclusive, aspirational' },
]

// Competitive Analysis interfaces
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

interface CompetitiveAnalysis {
  competitors: CompetitorInfo[]
  strategic_recommendations: StrategicRecommendations
  market_overview: MarketOverview
}

export default function LaunchPage() {
  const router = useRouter()
  const [selectedIdeas, setSelectedIdeas] = useState<BusinessIdea[]>([])
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [hasChanges, setHasChanges] = useState(false)
  const [isGeneratingCopy, setIsGeneratingCopy] = useState(false)
  const [copyError, setCopyError] = useState<string | null>(null)
  const [refiningId, setRefiningId] = useState<string | null>(null)
  const [stylePrompt, setStylePrompt] = useState('')

  // Competitive analysis state (per idea)
  const [competitiveAnalyses, setCompetitiveAnalyses] = useState<Record<string, CompetitiveAnalysis>>({})
  const [analyzingCompetitorsId, setAnalyzingCompetitorsId] = useState<string | null>(null)

  useEffect(() => {
    // Get selected ideas from session storage
    const stored = sessionStorage.getItem('selectedIdeas')
    if (stored) {
      const ideas = JSON.parse(stored)
      // Check if copy already exists (has hero_headline)
      if (ideas.length > 0 && !ideas[0].hero_headline) {
        // Need to generate copy
        generateLandingPages(ideas)
      } else {
        setSelectedIdeas(ideas)
        // Auto-expand first idea
        if (ideas.length > 0) {
          setExpandedId(ideas[0].id)
        }
      }
    }
  }, [])

  const generateLandingPages = async (ideas: BusinessIdea[]) => {
    setIsGeneratingCopy(true)
    setCopyError(null)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/onboarding/generate-landing-pages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ideas })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to generate landing pages')
      }

      const ideasWithCopy = await response.json()
      setSelectedIdeas(ideasWithCopy)
      // Save to session storage
      sessionStorage.setItem('selectedIdeas', JSON.stringify(ideasWithCopy))
      // Auto-expand first idea
      if (ideasWithCopy.length > 0) {
        setExpandedId(ideasWithCopy[0].id)
      }
    } catch (err) {
      setCopyError(err instanceof Error ? err.message : 'Failed to generate landing pages')
      // Still show the ideas without copy
      setSelectedIdeas(ideas)
      if (ideas.length > 0) {
        setExpandedId(ideas[0].id)
      }
    } finally {
      setIsGeneratingCopy(false)
    }
  }

  const refineLandingPage = async (ideaId: string, feedback: string) => {
    const idea = selectedIdeas.find(i => i.id === ideaId)
    if (!idea) return

    setRefiningId(ideaId)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/onboarding/refine-landing-page`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea, feedback })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to refine landing page')
      }

      const refinedIdea = await response.json()
      setSelectedIdeas(prev => prev.map(i => i.id === ideaId ? refinedIdea : i))
      setHasChanges(true)
      setStylePrompt('')
    } catch (err) {
      setCopyError(err instanceof Error ? err.message : 'Failed to refine landing page')
    } finally {
      setRefiningId(null)
    }
  }

  const applyStylePreset = (ideaId: string, styleId: string) => {
    const preset = STYLE_PRESETS.find(s => s.id === styleId)
    if (preset) {
      refineLandingPage(ideaId, `Apply a ${preset.label.toLowerCase()} tone: ${preset.description}`)
    }
  }

  const analyzeCompetitors = async (ideaId: string) => {
    const idea = selectedIdeas.find(i => i.id === ideaId)
    if (!idea) return

    setAnalyzingCompetitorsId(ideaId)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/gtm/competitive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Failed to analyze competitors')
      }

      const data = await response.json()
      setCompetitiveAnalyses(prev => ({
        ...prev,
        [ideaId]: {
          competitors: data.competitors,
          strategic_recommendations: data.strategic_recommendations,
          market_overview: data.market_overview
        }
      }))
    } catch (err) {
      setCopyError(err instanceof Error ? err.message : 'Failed to analyze competitors')
    } finally {
      setAnalyzingCompetitorsId(null)
    }
  }

  const applyCompetitiveInsight = (ideaId: string, insight: string) => {
    refineLandingPage(ideaId, `Incorporate this competitive insight into the messaging: ${insight}`)
  }

  const updateIdea = (id: string, field: string, value: string) => {
    setSelectedIdeas(prev => prev.map(idea =>
      idea.id === id ? { ...idea, [field]: value } : idea
    ))
    setHasChanges(true)
  }

  const saveChanges = () => {
    sessionStorage.setItem('selectedIdeas', JSON.stringify(selectedIdeas))
    setHasChanges(false)
  }

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  // Header component
  const Header = () => (
    <header className="fixed top-0 left-0 right-0 z-50">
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
            <Link href="/login">
              <Button size="sm" className="bg-primary/10 text-primary hover:bg-primary/20 border-0">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  )

  // Loading state - generating copy
  if (isGeneratingCopy) {
    return (
      <div className="min-h-screen aurora-bg flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Generating Landing Pages</h2>
            <p className="text-muted-foreground">AI is creating landing page copy for your {selectedIdeas.length || 'selected'} idea{selectedIdeas.length !== 1 ? 's' : ''}...</p>
            <p className="text-sm text-muted-foreground mt-2">This may take a minute</p>
          </div>
        </div>
      </div>
    )
  }

  if (selectedIdeas.length === 0 && !isGeneratingCopy) {
    return (
      <div className="min-h-screen aurora-bg flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-foreground mb-4">No ideas selected</h2>
            <p className="text-muted-foreground mb-6">Please go back and select some ideas first.</p>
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
      <div className="container mx-auto px-4 py-8 max-w-5xl pt-24">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Ideas
          </button>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <Globe className="h-5 w-5 text-primary" />
                </div>
                <h1 className="text-3xl font-bold text-foreground">Website Builder</h1>
              </div>
              <p className="text-muted-foreground">
                Customize your landing page copy and style before launching
              </p>
            </div>
            {hasChanges && (
              <Button onClick={saveChanges} className="gap-2 bg-green-600 hover:bg-green-700">
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            )}
          </div>
        </div>

        {/* Error Message */}
        {copyError && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 text-destructive rounded-lg">
            <p className="font-medium">Failed to generate landing pages</p>
            <p className="text-sm mt-1">{copyError}</p>
            <p className="text-sm mt-2">You can still edit the basic information below.</p>
          </div>
        )}

        {/* Ideas Editor */}
        <div className="space-y-6 mb-8">
          {selectedIdeas.map((idea, index) => (
            <div key={idea.id} className="gradient-border">
              <Card className="bg-card/80 backdrop-blur border-0">
                <CardContent className="p-5">
                  {/* Collapsed Header */}
                  <div
                    className="flex items-center justify-between cursor-pointer"
                    onClick={() => toggleExpand(idea.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                        <span className="text-primary font-semibold text-sm">{index + 1}</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground text-lg">{idea.title}</h3>
                        <p className="text-sm text-muted-foreground">{idea.target_market}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/preview/${idea.id}`}
                        onClick={(e) => {
                          e.stopPropagation()
                          // Save changes before preview
                          sessionStorage.setItem('selectedIdeas', JSON.stringify(selectedIdeas))
                        }}
                      >
                        <Button variant="outline" size="sm" className="gap-2 border-primary/50 text-primary hover:bg-primary/10">
                          <Eye className="h-4 w-4" />
                          Preview
                        </Button>
                      </Link>
                      <Button variant="ghost" size="sm" className="text-muted-foreground">
                        {expandedId === idea.id ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                      </Button>
                    </div>
                  </div>

                  {/* Expanded Editor */}
                  {expandedId === idea.id && (
                    <div className="mt-6 pt-6 border-t border-border/30" onClick={(e) => e.stopPropagation()}>
                      {/* Business Name - Editable */}
                      <div className="mb-6 bg-primary/5 rounded-lg p-4">
                        <Label className="text-foreground/70 text-sm flex items-center gap-2">
                          <Rocket className="h-3.5 w-3.5 text-primary" />
                          Business Name
                        </Label>
                        <Input
                          value={idea.title}
                          onChange={(e) => updateIdea(idea.id, 'title', e.target.value)}
                          className="mt-2 bg-secondary/50 border-border/50 text-lg font-semibold"
                          placeholder="Your business name..."
                        />
                      </div>

                      {/* AI Style Refinement */}
                      <div className="mb-6 gradient-border">
                        <div className="bg-card/50 rounded-lg p-4">
                          <p className="text-xs text-primary/70 uppercase tracking-wide mb-3 flex items-center gap-2">
                            <Wand2 className="h-3.5 w-3.5" />
                            AI Style Customization
                          </p>

                          {/* Style Presets */}
                          <div className="mb-4">
                            <Label className="text-foreground/70 text-sm mb-2 block">Quick Styles</Label>
                            <div className="flex flex-wrap gap-2">
                              {STYLE_PRESETS.map((preset) => (
                                <Button
                                  key={preset.id}
                                  variant="outline"
                                  size="sm"
                                  onClick={() => applyStylePreset(idea.id, preset.id)}
                                  disabled={refiningId === idea.id}
                                  className="gap-1 border-border/50 hover:border-primary/50 hover:bg-primary/10"
                                  title={preset.description}
                                >
                                  <Palette className="h-3 w-3" />
                                  {preset.label}
                                </Button>
                              ))}
                            </div>
                          </div>

                          {/* Custom Prompt */}
                          <div>
                            <Label className="text-foreground/70 text-sm mb-2 block">Custom Instructions</Label>
                            <div className="flex gap-2">
                              <Input
                                placeholder="e.g., 'Make it more urgent' or 'Target developers specifically'"
                                value={stylePrompt}
                                onChange={(e) => setStylePrompt(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && stylePrompt.trim() && refineLandingPage(idea.id, stylePrompt)}
                                className="bg-secondary/50 border-border/50"
                              />
                              <Button
                                onClick={() => refineLandingPage(idea.id, stylePrompt)}
                                disabled={!stylePrompt.trim() || refiningId === idea.id}
                                className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                              >
                                {refiningId === idea.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Sparkles className="h-4 w-4" />
                                )}
                                Apply
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Competitive Analysis Section */}
                      <div className="mb-6 gradient-border">
                        <div className="bg-card/50 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <p className="text-xs text-primary/70 uppercase tracking-wide flex items-center gap-2">
                              <Building2 className="h-3.5 w-3.5" />
                              Competitive Intelligence
                            </p>
                            {!competitiveAnalyses[idea.id] && (
                              <Button
                                onClick={() => analyzeCompetitors(idea.id)}
                                disabled={analyzingCompetitorsId === idea.id}
                                size="sm"
                                className="gap-2 bg-orange-500/20 text-orange-400 hover:bg-orange-500/30 border-0"
                              >
                                {analyzingCompetitorsId === idea.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <TrendingUp className="h-3.5 w-3.5" />
                                )}
                                Analyze Competitors
                              </Button>
                            )}
                          </div>

                          {analyzingCompetitorsId === idea.id && (
                            <div className="text-center py-6">
                              <Loader2 className="h-8 w-8 animate-spin text-orange-400 mx-auto mb-2" />
                              <p className="text-sm text-muted-foreground">Analyzing your competitive landscape...</p>
                            </div>
                          )}

                          {competitiveAnalyses[idea.id] && (
                            <div className="space-y-4">
                              {/* Market Overview */}
                              <div className="grid grid-cols-3 gap-3">
                                <div className="bg-secondary/30 rounded-lg p-3 text-center">
                                  <p className="text-xs text-muted-foreground mb-1">Market Maturity</p>
                                  <p className="text-sm font-semibold text-foreground capitalize">
                                    {competitiveAnalyses[idea.id].market_overview.market_maturity}
                                  </p>
                                </div>
                                <div className="bg-secondary/30 rounded-lg p-3 text-center">
                                  <p className="text-xs text-muted-foreground mb-1">Consolidation Risk</p>
                                  <p className="text-sm font-semibold text-foreground capitalize">
                                    {competitiveAnalyses[idea.id].market_overview.consolidation_risk}
                                  </p>
                                </div>
                                <div className="bg-secondary/30 rounded-lg p-3">
                                  <p className="text-xs text-muted-foreground mb-1">Key Trends</p>
                                  <p className="text-xs text-foreground">
                                    {competitiveAnalyses[idea.id].market_overview.key_trends.slice(0, 2).join(', ')}
                                  </p>
                                </div>
                              </div>

                              {/* Top Competitors */}
                              <div>
                                <Label className="text-foreground/70 text-sm mb-2 block">Top Competitors</Label>
                                <div className="grid grid-cols-2 gap-3">
                                  {competitiveAnalyses[idea.id].competitors.slice(0, 4).map((comp, i) => (
                                    <div key={i} className="bg-secondary/20 rounded-lg p-3">
                                      <div className="flex items-start justify-between mb-1">
                                        <h5 className="font-medium text-foreground text-sm">{comp.name}</h5>
                                        <span className="text-xs text-muted-foreground">{comp.price_range}</span>
                                      </div>
                                      <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{comp.description}</p>
                                      <div className="flex gap-2 text-xs">
                                        <span className="text-green-400">+{comp.strengths[0]}</span>
                                        <span className="text-red-400">-{comp.weaknesses[0]}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Actionable Insights */}
                              <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3">
                                <Label className="text-orange-400 text-sm mb-2 block flex items-center gap-2">
                                  <Sparkles className="h-3.5 w-3.5" />
                                  Apply to Your Messaging
                                </Label>
                                <div className="space-y-2">
                                  {competitiveAnalyses[idea.id].strategic_recommendations.differentiation_opportunities.slice(0, 2).map((opp, i) => (
                                    <button
                                      key={i}
                                      onClick={() => applyCompetitiveInsight(idea.id, opp)}
                                      disabled={refiningId === idea.id}
                                      className="w-full text-left p-2 bg-secondary/30 hover:bg-secondary/50 rounded text-sm text-foreground/80 transition-colors flex items-center justify-between group"
                                    >
                                      <span className="line-clamp-1">{opp}</span>
                                      <Wand2 className="h-3.5 w-3.5 text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2" />
                                    </button>
                                  ))}
                                  {competitiveAnalyses[idea.id].strategic_recommendations.messaging_angles.slice(0, 2).map((angle, i) => (
                                    <button
                                      key={`angle-${i}`}
                                      onClick={() => applyCompetitiveInsight(idea.id, angle)}
                                      disabled={refiningId === idea.id}
                                      className="w-full text-left p-2 bg-secondary/30 hover:bg-secondary/50 rounded text-sm text-foreground/80 transition-colors flex items-center justify-between group"
                                    >
                                      <span className="line-clamp-1">{angle}</span>
                                      <Wand2 className="h-3.5 w-3.5 text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2" />
                                    </button>
                                  ))}
                                </div>
                                <p className="text-xs text-muted-foreground mt-2">Click an insight to apply it to your landing page copy</p>
                              </div>
                            </div>
                          )}

                          {!competitiveAnalyses[idea.id] && analyzingCompetitorsId !== idea.id && (
                            <p className="text-sm text-muted-foreground">
                              Analyze your competitors to discover differentiation opportunities and craft a stronger hook.
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Hero Section */}
                      <div className="bg-secondary/30 rounded-lg p-4 mb-4">
                        <p className="text-xs text-primary/70 uppercase tracking-wide mb-3 flex items-center gap-2">
                          <Rocket className="h-3.5 w-3.5" />
                          Hero Section
                        </p>
                        <div className="space-y-4">
                          <div>
                            <Label className="text-foreground/70 text-sm">Headline</Label>
                            <Input
                              value={idea.hero_headline || ''}
                              onChange={(e) => updateIdea(idea.id, 'hero_headline', e.target.value)}
                              className="mt-1 bg-secondary/50 border-border/50"
                              placeholder="Your compelling headline..."
                            />
                          </div>
                          <div>
                            <Label className="text-foreground/70 text-sm">Subheadline</Label>
                            <Textarea
                              value={idea.hero_subheadline || ''}
                              onChange={(e) => updateIdea(idea.id, 'hero_subheadline', e.target.value)}
                              className="mt-1 bg-secondary/50 border-border/50"
                              placeholder="Supporting value proposition..."
                              rows={2}
                            />
                          </div>
                          <div>
                            <Label className="text-foreground/70 text-sm">Social Proof</Label>
                            <Input
                              value={idea.social_proof_1 || ''}
                              onChange={(e) => updateIdea(idea.id, 'social_proof_1', e.target.value)}
                              className="mt-1 bg-secondary/50 border-border/50"
                              placeholder="e.g., Trusted by 500+ companies..."
                            />
                          </div>
                        </div>
                      </div>

                      {/* Benefits */}
                      <div className="mb-4">
                        <p className="text-xs text-primary/70 uppercase tracking-wide mb-3 flex items-center gap-2">
                          <Zap className="h-3.5 w-3.5" />
                          Key Benefits
                        </p>
                        <div className="grid grid-cols-1 gap-4">
                          {/* Benefit 1 */}
                          <div className="bg-secondary/20 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                                <span className="text-xs font-semibold text-primary">1</span>
                              </div>
                              <Label className="text-foreground/70 text-sm">Benefit 1</Label>
                            </div>
                            <Input
                              value={idea.benefit_1_headline || ''}
                              onChange={(e) => updateIdea(idea.id, 'benefit_1_headline', e.target.value)}
                              className="mb-2 bg-secondary/50 border-border/50"
                              placeholder="Benefit headline..."
                            />
                            <Textarea
                              value={idea.benefit_1_description || ''}
                              onChange={(e) => updateIdea(idea.id, 'benefit_1_description', e.target.value)}
                              className="bg-secondary/50 border-border/50"
                              placeholder="Description..."
                              rows={2}
                            />
                          </div>
                          {/* Benefit 2 */}
                          <div className="bg-secondary/20 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                                <span className="text-xs font-semibold text-primary">2</span>
                              </div>
                              <Label className="text-foreground/70 text-sm">Benefit 2</Label>
                            </div>
                            <Input
                              value={idea.benefit_2_headline || ''}
                              onChange={(e) => updateIdea(idea.id, 'benefit_2_headline', e.target.value)}
                              className="mb-2 bg-secondary/50 border-border/50"
                              placeholder="Benefit headline..."
                            />
                            <Textarea
                              value={idea.benefit_2_description || ''}
                              onChange={(e) => updateIdea(idea.id, 'benefit_2_description', e.target.value)}
                              className="bg-secondary/50 border-border/50"
                              placeholder="Description..."
                              rows={2}
                            />
                          </div>
                          {/* Benefit 3 */}
                          <div className="bg-secondary/20 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                                <span className="text-xs font-semibold text-primary">3</span>
                              </div>
                              <Label className="text-foreground/70 text-sm">Benefit 3</Label>
                            </div>
                            <Input
                              value={idea.benefit_3_headline || ''}
                              onChange={(e) => updateIdea(idea.id, 'benefit_3_headline', e.target.value)}
                              className="mb-2 bg-secondary/50 border-border/50"
                              placeholder="Benefit headline..."
                            />
                            <Textarea
                              value={idea.benefit_3_description || ''}
                              onChange={(e) => updateIdea(idea.id, 'benefit_3_description', e.target.value)}
                              className="bg-secondary/50 border-border/50"
                              placeholder="Description..."
                              rows={2}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Testimonial */}
                      <div className="bg-secondary/30 rounded-lg p-4 mb-4">
                        <p className="text-xs text-primary/70 uppercase tracking-wide mb-3 flex items-center gap-2">
                          <MessageSquare className="h-3.5 w-3.5" />
                          Testimonial
                        </p>
                        <div className="space-y-3">
                          <div>
                            <Label className="text-foreground/70 text-sm">Quote</Label>
                            <Textarea
                              value={idea.testimonial_text || ''}
                              onChange={(e) => updateIdea(idea.id, 'testimonial_text', e.target.value)}
                              className="mt-1 bg-secondary/50 border-border/50"
                              placeholder="Customer testimonial..."
                              rows={2}
                            />
                          </div>
                          <div>
                            <Label className="text-foreground/70 text-sm">Author</Label>
                            <Input
                              value={idea.testimonial_author || ''}
                              onChange={(e) => updateIdea(idea.id, 'testimonial_author', e.target.value)}
                              className="mt-1 bg-secondary/50 border-border/50"
                              placeholder="Name, Title at Company"
                            />
                          </div>
                        </div>
                      </div>

                      {/* FAQs */}
                      <div className="mb-4">
                        <p className="text-xs text-primary/70 uppercase tracking-wide mb-3 flex items-center gap-2">
                          <HelpCircle className="h-3.5 w-3.5" />
                          FAQs
                        </p>
                        <div className="space-y-4">
                          {/* FAQ 1 */}
                          <div className="bg-secondary/20 rounded-lg p-4">
                            <Input
                              value={idea.faq_1_question || ''}
                              onChange={(e) => updateIdea(idea.id, 'faq_1_question', e.target.value)}
                              className="mb-2 bg-secondary/50 border-border/50"
                              placeholder="Question 1..."
                            />
                            <Textarea
                              value={idea.faq_1_answer || ''}
                              onChange={(e) => updateIdea(idea.id, 'faq_1_answer', e.target.value)}
                              className="bg-secondary/50 border-border/50"
                              placeholder="Answer..."
                              rows={2}
                            />
                          </div>
                          {/* FAQ 2 */}
                          <div className="bg-secondary/20 rounded-lg p-4">
                            <Input
                              value={idea.faq_2_question || ''}
                              onChange={(e) => updateIdea(idea.id, 'faq_2_question', e.target.value)}
                              className="mb-2 bg-secondary/50 border-border/50"
                              placeholder="Question 2..."
                            />
                            <Textarea
                              value={idea.faq_2_answer || ''}
                              onChange={(e) => updateIdea(idea.id, 'faq_2_answer', e.target.value)}
                              className="bg-secondary/50 border-border/50"
                              placeholder="Answer..."
                              rows={2}
                            />
                          </div>
                          {/* FAQ 3 */}
                          <div className="bg-secondary/20 rounded-lg p-4">
                            <Input
                              value={idea.faq_3_question || ''}
                              onChange={(e) => updateIdea(idea.id, 'faq_3_question', e.target.value)}
                              className="mb-2 bg-secondary/50 border-border/50"
                              placeholder="Question 3..."
                            />
                            <Textarea
                              value={idea.faq_3_answer || ''}
                              onChange={(e) => updateIdea(idea.id, 'faq_3_answer', e.target.value)}
                              className="bg-secondary/50 border-border/50"
                              placeholder="Answer..."
                              rows={2}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Final CTA */}
                      <div className="bg-primary/10 rounded-lg p-4">
                        <p className="text-xs text-primary/70 uppercase tracking-wide mb-3 flex items-center gap-2">
                          <Target className="h-3.5 w-3.5" />
                          Final CTA
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label className="text-foreground/70 text-sm">Headline</Label>
                            <Input
                              value={idea.final_cta_headline || ''}
                              onChange={(e) => updateIdea(idea.id, 'final_cta_headline', e.target.value)}
                              className="mt-1 bg-secondary/50 border-border/50"
                              placeholder="Ready to get started?"
                            />
                          </div>
                          <div>
                            <Label className="text-foreground/70 text-sm">Button Text</Label>
                            <Input
                              value={idea.final_cta_button || ''}
                              onChange={(e) => updateIdea(idea.id, 'final_cta_button', e.target.value)}
                              className="mt-1 bg-secondary/50 border-border/50"
                              placeholder="Get Started"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur border-t border-border/30 p-4">
          <div className="container mx-auto max-w-5xl flex items-center justify-between">
            <div className="flex items-center gap-4">
              {hasChanges && (
                <span className="text-sm text-yellow-500">You have unsaved changes</span>
              )}
            </div>
            <div className="flex gap-3">
              {hasChanges && (
                <Button onClick={saveChanges} variant="outline" className="gap-2 border-green-500/50 text-green-500 hover:bg-green-500/10">
                  <Save className="h-4 w-4" />
                  Save
                </Button>
              )}
              <Button
                size="lg"
                className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={() => {
                  saveChanges()
                  router.push('/experiments')
                }}
              >
                <Rocket className="h-4 w-4" />
                Go to Market
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Spacer for fixed bottom bar */}
        <div className="h-24" />
      </div>
    </div>
  )
}
