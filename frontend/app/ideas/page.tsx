'use client'

import { useState, useEffect, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import {
  ArrowRight, Loader2, RefreshCw, ArrowLeft, LayoutDashboard,
  Sparkles, Users, DollarSign, Zap, ChevronDown, ChevronUp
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
  // Email sequence
  email_1_subject?: string
  email_1_body?: string
  email_2_subject?: string
  email_2_body?: string
  email_3_subject?: string
  email_3_body?: string
  email_4_subject?: string
  email_4_body?: string
}

interface IdeasResponse {
  original_input: string
  ideas: BusinessIdea[]
}

export default function IdeasPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const initialIdea = searchParams.get('idea') || ''

  const [isLoading, setIsLoading] = useState(false)
  const [ideasData, setIdeasData] = useState<IdeasResponse | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [refinePrompt, setRefinePrompt] = useState('')
  const [isRefining, setIsRefining] = useState(false)
  const [refineMode, setRefineMode] = useState<'all' | 'selected' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const hasFetchedRef = useRef(false)

  // Progressive reveal state
  const [visibleCount, setVisibleCount] = useState(0)
  const [isRevealing, setIsRevealing] = useState(false)
  const revealIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Fetch ideas on mount if we have an idea param
  // Using a ref to prevent re-fetching on re-renders
  useEffect(() => {
    if (initialIdea && !hasFetchedRef.current) {
      hasFetchedRef.current = true
      generateIdeas(initialIdea)
    }
  }, [initialIdea])

  // Progressive reveal effect - triggers when ideasData arrives
  useEffect(() => {
    // Only start reveal when we have new data and haven't started revealing yet
    if (!ideasData?.ideas.length || isRevealing) return

    const totalIdeas = ideasData.ideas.length
    setIsRevealing(true)

    // Show first card immediately
    setVisibleCount(1)

    // If only one idea, we're done
    if (totalIdeas <= 1) {
      setIsRevealing(false)
      return
    }

    // Reveal remaining ideas one by one with staggered timing
    let currentCount = 1
    revealIntervalRef.current = setInterval(() => {
      currentCount += 1
      setVisibleCount(currentCount)

      if (currentCount >= totalIdeas) {
        if (revealIntervalRef.current) {
          clearInterval(revealIntervalRef.current)
          revealIntervalRef.current = null
        }
        setIsRevealing(false)
      }
    }, 350) // 350ms between each card

    return () => {
      if (revealIntervalRef.current) {
        clearInterval(revealIntervalRef.current)
        revealIntervalRef.current = null
      }
    }
  }, [ideasData]) // Only depend on ideasData - isRevealing is checked but not a dependency

  const generateIdeas = async (idea: string) => {
    setIsLoading(true)
    setError(null)
    // Reset reveal state for new generation
    setVisibleCount(0)
    setIsRevealing(false)
    setIdeasData(null)
    if (revealIntervalRef.current) {
      clearInterval(revealIntervalRef.current)
      revealIntervalRef.current = null
    }

    // Set up a 90 second timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 90000)

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/onboarding/generate-ideas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea }),
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        // Parse error message from API response
        const errorData = await response.json().catch(() => ({}))
        const errorMessage = errorData.detail || `Failed to generate ideas (${response.status})`
        throw new Error(errorMessage)
      }

      const data = await response.json()
      // Validate the response has the expected structure
      if (!data?.ideas || !Array.isArray(data.ideas) || data.ideas.length === 0) {
        throw new Error('Invalid response: No ideas returned from API')
      }
      setIdeasData(data)
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setError('Request timed out. Please try again.')
      } else {
        setError(err instanceof Error ? err.message : 'Something went wrong')
      }
    } finally {
      clearTimeout(timeoutId)
      setIsLoading(false)
    }
  }

  const handleToggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedIds(newSelected)
  }

  const handleSelectAll = () => {
    if (!ideasData) return
    if (selectedIds.size === ideasData.ideas.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(ideasData.ideas.map(i => i.id)))
    }
  }

  const handleRefine = async () => {
    if (!ideasData || !refinePrompt.trim()) return

    setIsRefining(true)
    setError(null)

    try {
      const refineIds = refineMode === 'selected' ? Array.from(selectedIds) : null

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/onboarding/refine-ideas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ideas: ideasData.ideas,
          feedback: refinePrompt,
          refine_ids: refineIds
        })
      })

      if (!response.ok) {
        throw new Error('Failed to refine ideas')
      }

      const refinedIdeas = await response.json()
      setIdeasData({ ...ideasData, ideas: refinedIdeas })
      setRefinePrompt('')
      setRefineMode(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refine')
    } finally {
      setIsRefining(false)
    }
  }

  const handleProceed = () => {
    if (selectedIds.size === 0) return
    const selectedIdeas = ideasData?.ideas.filter(i => selectedIds.has(i.id)) || []
    sessionStorage.setItem('selectedIdeas', JSON.stringify(selectedIdeas))
    router.push('/launch')
  }

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  // Header component
  const Header = () => (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="group">
            <span className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
              Sandbox Studio
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/portal">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground hover:bg-white/5">
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Portal</span>
              </Button>
            </Link>
            <Link href="/auth/signin">
              <Button size="sm" className="bg-primary/10 text-primary hover:bg-primary/20 border-0">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  )

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen aurora-bg flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-foreground mb-2">Analyzing Your Idea</h2>
            <p className="text-muted-foreground mb-2">Creating tailored business concepts...</p>
            <p className="text-sm text-muted-foreground/70">This typically takes 30-60 seconds</p>
          </div>
        </div>
      </div>
    )
  }

  // No ideas yet or error state
  if (!ideasData && !isLoading) {
    return (
      <div className="min-h-screen aurora-bg flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md px-4">
            {error ? (
              <>
                <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-destructive text-xl">!</span>
                </div>
                <h2 className="text-xl font-semibold text-foreground mb-2">Something went wrong</h2>
                <p className="text-muted-foreground mb-6">{error}</p>
              </>
            ) : (
              <h2 className="text-xl font-semibold text-foreground mb-4">No idea provided</h2>
            )}
            <Link href="/">
              <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                <ArrowLeft className="h-4 w-4" />
                Go Back to Start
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
          <Link
            href="/"
            className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Start Over
          </Link>
          <h1 className="text-3xl font-bold text-foreground mb-2">Choose Your Business Ideas</h1>
          <p className="text-muted-foreground">
            Based on: <span className="text-primary">"{ideasData?.original_input}"</span>
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 text-destructive rounded-lg">
            {error}
          </div>
        )}

        {/* AI Refinement Section - Hidden during reveal */}
        {!isRevealing && visibleCount > 0 && (
          <div className="gradient-border mb-6">
            <Card className="bg-card/80 backdrop-blur border-0">
              <CardContent className="py-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <Input
                      placeholder="Ask AI to refine ideas... e.g., 'Make them more focused on enterprise customers'"
                      value={refinePrompt}
                      onChange={(e) => setRefinePrompt(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && refineMode && handleRefine()}
                      className="bg-secondary/50 border-border/50"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => { setRefineMode('all'); if (refinePrompt.trim()) handleRefine(); }}
                      disabled={!refinePrompt.trim() || isRefining}
                      variant="outline"
                      size="sm"
                      className={`gap-2 border-primary/50 text-primary hover:bg-primary/10 ${refineMode === 'all' ? 'bg-primary/20' : ''}`}
                    >
                      {isRefining && refineMode === 'all' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                      Refine All
                    </Button>
                    <Button
                      onClick={() => { setRefineMode('selected'); if (refinePrompt.trim() && selectedIds.size > 0) handleRefine(); }}
                      disabled={!refinePrompt.trim() || isRefining || selectedIds.size === 0}
                      variant="outline"
                      size="sm"
                      className={`gap-2 border-primary/50 text-primary hover:bg-primary/10 ${refineMode === 'selected' ? 'bg-primary/20' : ''}`}
                    >
                      {isRefining && refineMode === 'selected' ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                      Refine Selected ({selectedIds.size})
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Selection Controls - Hidden during reveal */}
        {!isRevealing && visibleCount > 0 && (
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSelectAll}
                className="text-muted-foreground hover:text-foreground"
              >
                {selectedIds.size === ideasData?.ideas.length ? 'Deselect All' : 'Select All'}
              </Button>
              <span className="text-sm text-muted-foreground">
                {selectedIds.size} of {ideasData?.ideas.length || 0} selected
              </span>
            </div>
          </div>
        )}

        {/* Progress indicator during reveal */}
        {isRevealing && (
          <div className="mb-6 flex items-center justify-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <p className="text-muted-foreground">
              Generating business {Math.min(visibleCount + 1, ideasData?.ideas.length || 10)} of {ideasData?.ideas.length || 10}...
            </p>
          </div>
        )}

        {/* Ideas List with Progressive Reveal */}
        <div className="space-y-4 mb-8">
          {ideasData?.ideas.slice(0, visibleCount).map((idea, index) => (
            <div
              key={idea.id}
              className={`gradient-border transition-all animate-fade-slide-up ${selectedIds.has(idea.id) ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`}
            >
              <Card className="bg-card/80 backdrop-blur border-0">
                <CardContent className="p-5">
                  {/* Collapsed View */}
                  <div className="flex items-start gap-3">
                    <Checkbox
                      checked={selectedIds.has(idea.id)}
                      onCheckedChange={() => handleToggleSelect(idea.id)}
                      className="mt-1 border-primary data-[state=checked]:bg-primary"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-foreground text-lg leading-tight">{idea.title}</h3>
                          <p className="text-sm text-muted-foreground mt-1">{idea.description}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleExpand(idea.id)}
                          className="text-muted-foreground hover:text-primary shrink-0"
                        >
                          {expandedId === idea.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                      </div>

                      {/* Quick Stats */}
                      <div className="flex flex-wrap gap-4 mt-3">
                        <div className="flex items-center gap-1.5 text-sm">
                          <Users className="h-3.5 w-3.5 text-primary/70" />
                          <span className="text-foreground/70">{idea.target_market?.split('(')[0]?.trim() || idea.target_market}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-sm">
                          <DollarSign className="h-3.5 w-3.5 text-primary/70" />
                          <span className="text-foreground/70">{idea.revenue_model?.split('$')[0]?.trim() || idea.revenue_model}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Expanded View - Full Details */}
                  {expandedId === idea.id && (
                    <div className="mt-6 pt-6 border-t border-border/30">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-secondary/20 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Zap className="h-4 w-4 text-primary" />
                            <p className="text-xs text-primary/70 uppercase tracking-wide">Value Proposition</p>
                          </div>
                          <p className="text-foreground">{idea.value_proposition}</p>
                        </div>
                        <div className="bg-secondary/20 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <DollarSign className="h-4 w-4 text-primary" />
                            <p className="text-xs text-primary/70 uppercase tracking-wide">Revenue Model</p>
                          </div>
                          <p className="text-foreground">{idea.revenue_model}</p>
                        </div>
                      </div>
                      <div className="mt-4 bg-secondary/20 rounded-lg p-4">
                        <p className="text-xs text-primary/70 uppercase tracking-wide mb-2">Differentiator</p>
                        <p className="text-foreground">{idea.differentiator}</p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-4 italic">
                        Landing page copy and email sequences will be generated after you confirm your selection.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        {/* Proceed Button */}
        <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur border-t border-border/30 p-4">
          <div className="container mx-auto max-w-6xl flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {selectedIds.size > 0
                ? `${selectedIds.size} idea${selectedIds.size > 1 ? 's' : ''} selected`
                : 'Select at least one idea to continue'}
            </p>
            <Button
              size="lg"
              onClick={handleProceed}
              disabled={selectedIds.size === 0}
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Launch Businesses
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Spacer for fixed bottom bar */}
        <div className="h-20" />
      </div>
    </div>
  )
}
