'use client'

import { ArrowRight, Layers, BarChart3, RefreshCw, Zap } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function PlatformPage() {
  return (
    <div className="min-h-screen aurora-bg">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border/50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="group">
              <span className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">Sandbox Studio</span>
            </Link>
            <nav className="hidden md:flex items-center gap-8">
              <Link href="/how-it-works" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">How It Works</Link>
              <Link href="/platform" className="text-sm font-medium text-primary">Platform</Link>
              <Link href="/operators" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">For Operators</Link>
              <Link href="/investors" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">For Investors</Link>
            </nav>
            <Link href="/auth/signin">
              <Button size="sm" className="bg-primary/10 text-primary hover:bg-primary/20 border-0">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="container mx-auto max-w-4xl text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            The <span className="text-primary">validation engine</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A fast, systematic funnel that separates signal from noise before investing a dollar in development.
          </p>
        </div>
      </section>

      {/* Validation Engine Features */}
      <section className="py-20 px-6 border-t border-border/30">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-card/50 rounded-2xl p-8 border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <Layers className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-4">Multi-variant testing</h3>
              <p className="text-muted-foreground text-lg">
                Users can easily manage 10+ concepts; testing different value propositions, messaging, and positioning simultaneously.
              </p>
            </div>

            <div className="bg-card/50 rounded-2xl p-8 border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-4">Lead generation</h3>
              <p className="text-muted-foreground text-lg">
                Leads easily sourced and outreached enabling users to test everything and double-down on what converts.
              </p>
            </div>

            <div className="bg-card/50 rounded-2xl p-8 border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-4">Performance KPIs</h3>
              <p className="text-muted-foreground text-lg">
                Track CTR, reply rates, demo bookings, and pricing acceptance with real-time scoring for each idea.
              </p>
            </div>

            <div className="bg-card/50 rounded-2xl p-8 border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <RefreshCw className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-4">Continuous improvement</h3>
              <p className="text-muted-foreground text-lg">
                Every test improves your future results. Learn what works and iterate faster than ever before.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What You Can Do Today */}
      <section className="py-20 px-6 border-t border-border/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-foreground mb-4 text-center">What you can do today</h2>
          <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
            Start validating your ideas right now with Sandbox.Studio
          </p>

          <div className="grid md:grid-cols-4 gap-6 mb-16">
            {[
              'Enter an idea and generate multiple refined variations',
              'Produce full landing page copy (hero, value prop, pricing, CTA)',
              'Target customer breakdown + positioning angles',
              'Export pages + assets for quick GTM tests'
            ].map((item, index) => (
              <div key={index} className="bg-card/50 rounded-xl p-6 border border-border/50 text-center">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-primary font-bold text-sm">{index + 1}</span>
                </div>
                <p className="text-muted-foreground">{item}</p>
              </div>
            ))}
          </div>

          <h3 className="text-2xl font-semibold text-foreground mb-8 text-center">What we're building</h3>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              'One-click landing page publishing to hosted templates',
              'Integrated contact retrieval and email API',
              'Integrated social media creation and tracking',
              'Integrated ad-buy + PR for live market signals',
              'Idea scoring engine combining CTR, conversions, and user feedback',
              'Portfolio-level signal dashboard identifying your top opportunities'
            ].map((item, index) => (
              <div key={index} className="bg-primary/5 rounded-xl p-6 border border-primary/20">
                <p className="text-foreground">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 border-t border-border/30">
        <div className="container mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-foreground mb-6">Start validating today</h2>
          <p className="text-muted-foreground mb-8">
            Test your ideas with real market data before investing in development.
          </p>
          <Link href="/">
            <Button size="lg" className="gap-2">
              Try Sandbox <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border/30">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
          <span>© 2024 Sandbox Studio</span>
          <div className="flex gap-6">
            <Link href="/how-it-works" className="hover:text-foreground transition-colors">How It Works</Link>
            <Link href="/platform" className="hover:text-foreground transition-colors">Platform</Link>
            <Link href="/operators" className="hover:text-foreground transition-colors">Operators</Link>
            <Link href="/investors" className="hover:text-foreground transition-colors">Investors</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
