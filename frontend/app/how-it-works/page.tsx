'use client'

import { ArrowRight, Lightbulb, Target, Rocket, Bot, Users, DollarSign } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function HowItWorksPage() {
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
              <Link href="/how-it-works" className="text-sm font-medium text-primary">How It Works</Link>
              <Link href="/platform" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Platform</Link>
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
            From idea to <span className="text-primary">cashflow</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            The engine that validates business ideas, matches operators, and provides execution roadmaps to build cash-flowing companies at scale.
          </p>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-20 px-6 border-t border-border/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-foreground mb-4 text-center">Current problems with launching a business</h2>
          <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
            Most businesses fail before they start. Here's why.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-card/50 rounded-2xl p-6 border border-border/50">
              <h3 className="text-xl font-semibold text-foreground mb-3">Passion over data</h3>
              <p className="text-muted-foreground">Ideas chosen based on emotion rather than market evidence.</p>
            </div>
            <div className="bg-card/50 rounded-2xl p-6 border border-border/50">
              <h3 className="text-xl font-semibold text-foreground mb-3">No testing framework</h3>
              <p className="text-muted-foreground">No systematic methods to validate ideas before investing.</p>
            </div>
            <div className="bg-card/50 rounded-2xl p-6 border border-border/50">
              <h3 className="text-xl font-semibold text-foreground mb-3">Guesswork-driven GTM</h3>
              <p className="text-muted-foreground">Slow, inefficient go-to-market cycles with slow pivoting.</p>
            </div>
          </div>

          <div className="bg-card/50 rounded-2xl p-6 border border-border/50 max-w-2xl mx-auto">
            <h3 className="text-xl font-semibold text-foreground mb-3">Businesses fail before they start</h3>
            <p className="text-muted-foreground">Founders lack the know-how, mentorship, and resources to take first actionable steps.</p>
          </div>
        </div>
      </section>

      {/* Why Now Section */}
      <section className="py-20 px-6 border-t border-border/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-foreground mb-4 text-center">Why now is the perfect time</h2>
          <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
            Four converging trends make this the optimal moment to build Sandbox.
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">AI-powered validation</h3>
                <p className="text-muted-foreground">AI enables rapid validation of ideas enabling users to test every idea they have.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Operator demand</h3>
                <p className="text-muted-foreground">Millions of skilled operators around the world want to start businesses and side hustles.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Capital demand</h3>
                <p className="text-muted-foreground">PE, search funds, and corporates need faster validation models to deploy capital with confidence.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Rocket className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Execution edge</h3>
                <p className="text-muted-foreground">AI erodes moats—execution and distribution are now the primary competitive advantages.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-20 px-6 border-t border-border/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-foreground mb-4 text-center">How Sandbox goes from idea to cashflow</h2>
          <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
            A systematic 6-step process that de-risks business creation.
          </p>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '1',
                title: 'Idea intake',
                description: 'AI generates multiple angles and ICP variations for each concept to maximize surface area.',
                icon: Lightbulb
              },
              {
                step: '2',
                title: 'Validation engine',
                description: 'Landing pages plus outbound, ads, and PR validate demand, pricing, and messaging at speed.',
                icon: Target
              },
              {
                step: '3',
                title: 'Execution enablement',
                description: 'Specialized playbooks enable development, contracting, and a clear roadmap to profit.',
                icon: Rocket
              },
              {
                step: '4',
                title: 'GTM automation',
                description: 'Self-learning AI delivers ongoing GTM sequences that improve with every interaction.',
                icon: Bot
              },
              {
                step: '5',
                title: 'Operator matching',
                description: 'Skills-based matching pairs concepts with operators; gaps filled with contractors and cofounders.',
                icon: Users
              },
              {
                step: '6',
                title: 'Capital deployment',
                description: 'Funding deployed only after demand, operator fit, and execution plan are validated and proven.',
                icon: DollarSign
              }
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="bg-card/50 rounded-2xl p-6 border border-border/50 h-full">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                      <span className="text-primary font-bold">{item.step}</span>
                    </div>
                    <item.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">{item.title}</h3>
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
          <h2 className="text-3xl font-bold text-foreground mb-6">Ready to validate your idea?</h2>
          <p className="text-muted-foreground mb-8">
            Start testing your business concept with real market data today.
          </p>
          <Link href="/">
            <Button size="lg" className="gap-2">
              Get Started <ArrowRight className="h-4 w-4" />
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
