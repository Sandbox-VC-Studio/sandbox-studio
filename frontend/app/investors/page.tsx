'use client'

import { ArrowRight, Shield, BarChart3, Users, DollarSign, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function InvestorsPage() {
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
              <Link href="/platform" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Platform</Link>
              <Link href="/operators" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">For Operators</Link>
              <Link href="/investors" className="text-sm font-medium text-primary">For Investors</Link>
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
            Capital <span className="text-primary">deployment</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Funding deployed only after demand, operator fit, and execution plan are validated and proven.
          </p>
        </div>
      </section>

      {/* Why Sandbox for Investors */}
      <section className="py-20 px-6 border-t border-border/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-foreground mb-4 text-center">De-risk your investments</h2>
          <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
            Traditional venture investing relies on pattern matching and gut feel. Sandbox provides data-driven validation before capital deployment.
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-card/50 rounded-2xl p-8 border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-4">Validated demand</h3>
              <p className="text-muted-foreground">
                Every opportunity has proven market demand through real customer interactions, not surveys or assumptions.
              </p>
            </div>

            <div className="bg-card/50 rounded-2xl p-8 border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-4">Vetted operators</h3>
              <p className="text-muted-foreground">
                Skills-matched operators with clear execution plans and track records aligned to each opportunity.
              </p>
            </div>

            <div className="bg-card/50 rounded-2xl p-8 border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-4">Clear roadmaps</h3>
              <p className="text-muted-foreground">
                Detailed execution plans with milestones, metrics, and accountability built into every deal.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Investment Thesis */}
      <section className="py-20 px-6 border-t border-border/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-foreground mb-4 text-center">Investment opportunities</h2>
          <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
            Multiple ways to deploy capital through the Sandbox ecosystem.
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-card/50 rounded-2xl p-8 border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-4">Direct investment</h3>
              <p className="text-muted-foreground mb-4">
                Invest directly in validated businesses with proven demand and matched operators.
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Pre-validated market demand
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Matched, vetted operators
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Clear execution roadmaps
                </li>
              </ul>
            </div>

            <div className="bg-card/50 rounded-2xl p-8 border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <BarChart3 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-4">Portfolio approach</h3>
              <p className="text-muted-foreground mb-4">
                Deploy capital across a portfolio of validated opportunities for diversified exposure.
              </p>
              <ul className="space-y-2 text-muted-foreground">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Diversified risk profile
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Data-driven selection
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Active monitoring dashboard
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Who Is This For */}
      <section className="py-20 px-6 border-t border-border/30">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-foreground mb-4 text-center">Built for</h2>
          <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
            Sandbox serves capital allocators who want data-driven deal flow.
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                title: 'Private Equity',
                description: 'Faster validation models for bolt-on acquisitions and new platform opportunities.'
              },
              {
                title: 'Search Funds',
                description: 'De-risk your search with validated opportunities and execution roadmaps.'
              },
              {
                title: 'Family Offices',
                description: 'Direct investment in cash-flowing businesses with proven demand.'
              },
              {
                title: 'Corporate Venture',
                description: 'Test new markets and business lines before full resource commitment.'
              },
              {
                title: 'Angel Investors',
                description: 'Access pre-validated deals with matched operators and clear milestones.'
              },
              {
                title: 'Venture Capital',
                description: 'Early signal on market opportunities before traditional deal flow.'
              }
            ].map((item, index) => (
              <div key={index} className="flex gap-4 items-start bg-card/50 rounded-xl p-6 border border-border/50">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <ArrowRight className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 border-t border-border/30">
        <div className="container mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-foreground mb-6">Ready to deploy capital smarter?</h2>
          <p className="text-muted-foreground mb-8">
            Get access to validated deal flow and matched operators.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/portal">
              <Button size="lg" className="gap-2">
                Access Deal Flow <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/how-it-works">
              <Button size="lg" variant="outline" className="gap-2">
                Learn More
              </Button>
            </Link>
          </div>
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
