'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ArrowLeft, LayoutDashboard, Check, Lock,
  Mail, Phone, Megaphone, Newspaper, ClipboardList, Users,
  User, Eye, EyeOff, Zap, Loader2, Share2
} from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase'
import type { ChannelType, TierName, AutomationLevel } from '@/lib/database.types'

// Channel icons mapping
const CHANNEL_ICONS: Record<string, typeof Mail> = {
  email: Mail,
  calls: Phone,
  social_media: Share2,
  paid_ads: Megaphone,
  press: Newspaper,
  surveys: ClipboardList,
  influencer: Users
}

const CHANNEL_COLORS: Record<string, { text: string; bg: string }> = {
  email: { text: 'text-blue-400', bg: 'bg-blue-500/10' },
  calls: { text: 'text-green-400', bg: 'bg-green-500/10' },
  social_media: { text: 'text-pink-400', bg: 'bg-pink-500/10' },
  paid_ads: { text: 'text-purple-400', bg: 'bg-purple-500/10' },
  press: { text: 'text-orange-400', bg: 'bg-orange-500/10' },
  surveys: { text: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  influencer: { text: 'text-amber-400', bg: 'bg-amber-500/10' }
}

const CHANNEL_NAMES: Record<string, string> = {
  email: 'Email Outbound',
  calls: 'Cold Calling',
  social_media: 'Social Media',
  paid_ads: 'Paid Ads',
  press: 'Press/PR',
  surveys: 'Market Surveys',
  influencer: 'Influencer'
}

interface GTMStrategy {
  ideaId: string
  ideaTitle?: string
  targetMarket: string
  selectedChannels: Record<string, {
    enabled: boolean
    budget: number
    volume?: number
    tier?: string
  }>
  totalBudget: number
  synergies: Array<{
    channels: string[]
    boost: string
    description: string
  }>
}

interface BusinessIdea {
  id: string
  title: string
  description: string
  target_market: string
  value_proposition?: string
  revenue_model?: string
  differentiator?: string
}

export default function CheckoutPage() {
  const router = useRouter()
  const { user, isLoading: authLoading, signUp, signIn } = useAuth()
  const [gtmStrategies, setGtmStrategies] = useState<GTMStrategy[]>([])
  const [selectedIdeas, setSelectedIdeas] = useState<BusinessIdea[]>([])
  const [step, setStep] = useState<'account' | 'payment'>('account')
  const [authMode, setAuthMode] = useState<'signup' | 'signin'>('signup')
  const [showPassword, setShowPassword] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: ''
  })

  const supabase = createClient()

  useEffect(() => {
    // If user is already logged in, skip to payment/confirmation
    if (user && !authLoading) {
      setStep('payment')
    }
  }, [user, authLoading])

  useEffect(() => {
    // Load GTM strategies (multiple)
    const gtmStoredMultiple = sessionStorage.getItem('gtmStrategies')
    if (gtmStoredMultiple) {
      setGtmStrategies(JSON.parse(gtmStoredMultiple))
    } else {
      // Fallback to single strategy for backward compatibility
      const gtmStored = sessionStorage.getItem('gtmStrategy')
      if (gtmStored) {
        setGtmStrategies([JSON.parse(gtmStored)])
      }
    }

    // Load idea details
    const ideasStored = sessionStorage.getItem('selectedIdeas')
    if (ideasStored) {
      setSelectedIdeas(JSON.parse(ideasStored))
    }
  }, [])

  // Get all enabled channels across all strategies
  const getAllEnabledChannels = () => {
    const allChannels: Array<{ id: string; name: string; budget: number; volume?: number; tier?: string; ideaTitle: string }> = []
    gtmStrategies.forEach((strategy) => {
      const idea = selectedIdeas.find(i => i.id === strategy.ideaId)
      Object.entries(strategy.selectedChannels)
        .filter(([_, config]) => config.enabled)
        .forEach(([channelId, config]) => {
          allChannels.push({
            id: channelId,
            name: CHANNEL_NAMES[channelId] || channelId,
            budget: config.budget,
            volume: config.volume,
            tier: config.tier,
            ideaTitle: strategy.ideaTitle || idea?.title || 'Business Idea'
          })
        })
    })
    return allChannels
  }

  // Get enabled channels grouped by idea
  const getChannelsByIdea = () => {
    return gtmStrategies.map(strategy => {
      const idea = selectedIdeas.find(i => i.id === strategy.ideaId)
      const channels = Object.entries(strategy.selectedChannels)
        .filter(([_, config]) => config.enabled)
        .map(([channelId, config]) => ({
          id: channelId,
          name: CHANNEL_NAMES[channelId] || channelId,
          budget: config.budget,
          volume: config.volume,
          tier: config.tier
        }))
      return {
        ideaId: strategy.ideaId,
        ideaTitle: strategy.ideaTitle || idea?.title || 'Business Idea',
        channels,
        synergies: strategy.synergies || [],
        budget: strategy.totalBudget
      }
    }).filter(g => g.channels.length > 0)
  }

  const getTotalBudget = () => {
    return gtmStrategies.reduce((total, strategy) => total + (strategy.totalBudget || 0), 0)
  }

  const getDiscount = () => {
    const totalChannels = getAllEnabledChannels().length
    if (totalChannels >= 5) return 0.20
    if (totalChannels >= 3) return 0.10
    return 0
  }

  const getFinalTotal = () => {
    return Math.round(getTotalBudget() * (1 - getDiscount()))
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)
    setError(null)

    try {
      if (authMode === 'signup') {
        const { error } = await signUp(formData.email, formData.password, formData.fullName)
        if (error) throw error
      } else {
        const { error } = await signIn(formData.email, formData.password)
        if (error) throw error
      }

      setStep('payment')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed')
    } finally {
      setIsProcessing(false)
    }
  }

  const saveExperimentsToDatabase = async () => {
    if (!user) return

    try {
      // Save each idea and its experiment
      for (const strategy of gtmStrategies) {
        const idea = selectedIdeas.find(i => i.id === strategy.ideaId)
        if (!idea) continue

        // First, save the business idea
        const { data: savedIdea, error: ideaError } = await supabase
          .from('business_ideas')
          .insert({
            user_id: user.id,
            title: idea.title,
            description: idea.description,
            target_market: idea.target_market || strategy.targetMarket,
            value_proposition: idea.value_proposition,
            revenue_model: idea.revenue_model,
            differentiator: idea.differentiator
          })
          .select()
          .single()

        if (ideaError) {
          console.error('Error saving idea:', ideaError)
          continue
        }

        // Calculate total cost for this experiment
        const totalCost = Object.values(strategy.selectedChannels)
          .filter(c => c.enabled)
          .reduce((sum, c) => sum + (c.budget || 0), 0)

        // Create the experiment
        const { data: savedExperiment, error: expError } = await supabase
          .from('experiments')
          .insert({
            user_id: user.id,
            idea_id: savedIdea.id,
            title: idea.title,
            description: idea.description,
            status: 'pending',
            total_cost: totalCost,
            start_date: new Date().toISOString().split('T')[0]
          })
          .select()
          .single()

        if (expError) {
          console.error('Error saving experiment:', expError)
          continue
        }

        // Save experiment channels
        const channelInserts = Object.entries(strategy.selectedChannels)
          .filter(([_, config]) => config.enabled)
          .map(([channelId, config]) => ({
            experiment_id: savedExperiment.id,
            channel: channelId as ChannelType,
            tier: (config.tier || 'free') as TierName,
            budget: config.budget || 0,
            volume: config.volume || 0,
            automation_level: channelId === 'social_media' ? 'bootstrapped' as AutomationLevel : null,
            platforms: channelId === 'social_media' ? ['instagram', 'linkedin'] : null,
            metrics: {}
          }))

        if (channelInserts.length > 0) {
          const { error: channelError } = await supabase
            .from('experiment_channels')
            .insert(channelInserts)

          if (channelError) {
            console.error('Error saving channels:', channelError)
          }
        }

        // Save synergies
        if (strategy.synergies && strategy.synergies.length > 0) {
          const synergyInserts = strategy.synergies.map(syn => ({
            experiment_id: savedExperiment.id,
            channels: syn.channels,
            boost: syn.boost,
            description: syn.description
          }))

          const { error: synergyError } = await supabase
            .from('experiment_synergies')
            .insert(synergyInserts)

          if (synergyError) {
            console.error('Error saving synergies:', synergyError)
          }
        }
      }

      return true
    } catch (err) {
      console.error('Error saving experiments:', err)
      return false
    }
  }

  const handleRunExperiments = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)
    setError(null)

    try {
      // Save experiments to database
      const success = await saveExperimentsToDatabase()
      if (!success) {
        throw new Error('Failed to save experiments')
      }

      // Clear session storage
      sessionStorage.removeItem('gtmStrategies')
      sessionStorage.removeItem('gtmStrategy')
      sessionStorage.removeItem('selectedIdeas')

      // Redirect to portal
      router.push('/portal')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create experiments')
      setIsProcessing(false)
    }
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
            {user ? (
              <Link href="/portal">
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground hover:bg-white/5">
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Button>
              </Link>
            ) : (
              <Link href="/auth/signin">
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground hover:bg-white/5">
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  )

  if (authLoading) {
    return (
      <div className="min-h-screen aurora-bg flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (gtmStrategies.length === 0 || getAllEnabledChannels().length === 0) {
    return (
      <div className="min-h-screen aurora-bg flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-foreground mb-4">No GTM channels selected</h2>
            <p className="text-muted-foreground mb-6">Please go back and select your GTM channels.</p>
            <Link href="/experiments">
              <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                <ArrowLeft className="h-4 w-4" />
                Select GTM Channels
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
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to GTM Strategy
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Forms */}
          <div className="lg:col-span-2 space-y-6">
            {/* Progress Steps */}
            <div className="flex items-center gap-4 mb-8">
              <div className={`flex items-center gap-2 ${step === 'account' ? 'text-primary' : 'text-green-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  user || step === 'payment' ? 'bg-green-500' : step === 'account' ? 'bg-primary' : 'bg-secondary'
                }`}>
                  {user || step === 'payment' ? (
                    <Check className="h-4 w-4 text-white" />
                  ) : (
                    <span className="text-sm font-medium text-white">1</span>
                  )}
                </div>
                <span className="font-medium">{user ? 'Signed In' : 'Account'}</span>
              </div>
              <div className="flex-1 h-0.5 bg-border" />
              <div className={`flex items-center gap-2 ${step === 'payment' ? 'text-primary' : 'text-muted-foreground'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step === 'payment' ? 'bg-primary' : 'bg-secondary'
                }`}>
                  <span className="text-sm font-medium text-white">2</span>
                </div>
                <span className="font-medium">Confirm</span>
              </div>
            </div>

            {/* Account Creation/Sign In Form */}
            {step === 'account' && !user && (
              <Card className="bg-card/80 backdrop-blur border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    {authMode === 'signup' ? 'Create Your Account' : 'Sign In'}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAuth} className="space-y-4">
                    {error && (
                      <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive text-sm rounded-lg">
                        {error}
                      </div>
                    )}

                    {authMode === 'signup' && (
                      <div>
                        <label className="text-sm font-medium text-foreground/70 mb-1.5 block">
                          Full Name
                        </label>
                        <Input
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          placeholder="John Doe"
                          required={authMode === 'signup'}
                          className="bg-secondary/50 border-border/50"
                        />
                      </div>
                    )}

                    <div>
                      <label className="text-sm font-medium text-foreground/70 mb-1.5 block">
                        Email Address
                      </label>
                      <Input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="john@company.com"
                        required
                        className="bg-secondary/50 border-border/50"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-foreground/70 mb-1.5 block">
                        Password
                      </label>
                      <div className="relative">
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          placeholder={authMode === 'signup' ? 'Create a secure password' : 'Enter your password'}
                          required
                          minLength={authMode === 'signup' ? 8 : undefined}
                          className="bg-secondary/50 border-border/50 pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      {authMode === 'signup' && (
                        <p className="text-xs text-muted-foreground mt-1">Minimum 8 characters</p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          {authMode === 'signup' ? 'Creating Account...' : 'Signing In...'}
                        </>
                      ) : (
                        authMode === 'signup' ? 'Create Account & Continue' : 'Sign In & Continue'
                      )}
                    </Button>

                    <div className="text-center text-sm">
                      {authMode === 'signup' ? (
                        <>
                          <span className="text-muted-foreground">Already have an account? </span>
                          <button
                            type="button"
                            onClick={() => setAuthMode('signin')}
                            className="text-primary hover:underline"
                          >
                            Sign in
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="text-muted-foreground">Don't have an account? </span>
                          <button
                            type="button"
                            onClick={() => setAuthMode('signup')}
                            className="text-primary hover:underline"
                          >
                            Sign up
                          </button>
                        </>
                      )}
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Confirmation/Payment Step */}
            {step === 'payment' && (
              <Card className="bg-card/80 backdrop-blur border-border/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-400" />
                    Ready to Run Your Experiments
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleRunExperiments} className="space-y-4">
                    {error && (
                      <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive text-sm rounded-lg">
                        {error}
                      </div>
                    )}

                    {/* Account Summary */}
                    <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg mb-6">
                      <div className="flex items-center gap-2 text-green-400">
                        <Check className="h-4 w-4" />
                        <span className="text-sm font-medium">Signed in as {user?.email}</span>
                      </div>
                    </div>

                    {/* Experiment Summary */}
                    <div className="space-y-3">
                      <h4 className="font-medium text-foreground">Your Experiments</h4>
                      {getChannelsByIdea().map((ideaGroup) => (
                        <div key={ideaGroup.ideaId} className="p-4 bg-secondary/20 rounded-lg">
                          <p className="font-medium text-foreground mb-2">{ideaGroup.ideaTitle}</p>
                          <div className="flex flex-wrap gap-2">
                            {ideaGroup.channels.map((channel) => {
                              const Icon = CHANNEL_ICONS[channel.id] || Mail
                              const colors = CHANNEL_COLORS[channel.id] || { text: 'text-gray-400', bg: 'bg-gray-500/10' }
                              return (
                                <span key={channel.id} className={`inline-flex items-center gap-1.5 text-xs ${colors.text} ${colors.bg} px-2 py-1 rounded`}>
                                  <Icon className="h-3 w-3" />
                                  {channel.name}
                                  <span className="opacity-70">({channel.tier || 'free'})</span>
                                </span>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    {getFinalTotal() > 0 && (
                      <div className="pt-4 border-t border-border/30">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Lock className="h-4 w-4" />
                          <span>Payment will be collected after experiment results are delivered</span>
                        </div>
                      </div>
                    )}

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white"
                      disabled={isProcessing}
                    >
                      {isProcessing ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Creating Experiments...
                        </>
                      ) : (
                        <>Run Experiments{getFinalTotal() > 0 ? ` - $${getFinalTotal()}` : ' (Free)'}</>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Card className="bg-card/80 backdrop-blur border-border/50">
                <CardHeader>
                  <CardTitle className="text-lg">Order Summary</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {getChannelsByIdea().length} experiment{getChannelsByIdea().length > 1 ? 's' : ''} - {getAllEnabledChannels().length} channels
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Business Ideas with Channels */}
                  {getChannelsByIdea().map((ideaGroup, idx) => (
                    <div key={ideaGroup.ideaId} className={`${idx > 0 ? 'pt-4 border-t border-border/30' : ''}`}>
                      <h4 className="font-medium text-foreground text-sm mb-3">{ideaGroup.ideaTitle}</h4>
                      <div className="space-y-2">
                        {ideaGroup.channels.map((channel) => {
                          const Icon = CHANNEL_ICONS[channel.id] || Mail
                          const colors = CHANNEL_COLORS[channel.id] || { text: 'text-gray-400', bg: 'bg-gray-500/10' }

                          return (
                            <div key={channel.id} className="flex justify-between items-center">
                              <div className="flex items-center gap-2">
                                <span className={`inline-flex items-center gap-1.5 text-xs ${colors.text} ${colors.bg} px-2 py-1 rounded`}>
                                  <Icon className="h-3 w-3" />
                                  {channel.name}
                                </span>
                              </div>
                              <span className="text-sm font-medium text-foreground">
                                {channel.budget === 0 ? 'Free' : `$${channel.budget}`}
                              </span>
                            </div>
                          )
                        })}
                      </div>

                      {/* Synergies for this idea */}
                      {ideaGroup.synergies && ideaGroup.synergies.length > 0 && (
                        <div className="mt-3 p-2 bg-green-500/10 rounded">
                          <div className="flex items-center gap-1 text-green-400 text-xs mb-1">
                            <Zap className="h-3 w-3" />
                            <span className="font-medium">Synergies</span>
                          </div>
                          {ideaGroup.synergies.map((synergy, i) => (
                            <p key={i} className="text-xs text-green-300">
                              {synergy.description} <span className="font-bold">{synergy.boost}</span>
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  <div className="pt-4 border-t border-border/30">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="text-foreground">${getTotalBudget()}</span>
                    </div>
                    {getDiscount() > 0 && (
                      <div className="flex justify-between items-center mb-2 text-green-400">
                        <span>Bundle Discount ({Math.round(getDiscount() * 100)}%)</span>
                        <span>-${Math.round(getTotalBudget() * getDiscount())}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span className="text-foreground">Total</span>
                      <span className="text-primary">
                        {getFinalTotal() === 0 ? 'Free' : `$${getFinalTotal()}`}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 space-y-2 text-xs text-muted-foreground">
                    <div className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-green-400 mt-0.5 shrink-0" />
                      <span>Experiments start within 48 hours</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-green-400 mt-0.5 shrink-0" />
                      <span>Real-time analytics dashboard</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-green-400 mt-0.5 shrink-0" />
                      <span>AI-powered optimization</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Check className="h-3.5 w-3.5 text-green-400 mt-0.5 shrink-0" />
                      <span>100% satisfaction guarantee</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
