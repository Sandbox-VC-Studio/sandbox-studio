'use client'

import { ArrowRight, Users, Target, Code, Package, FileCheck, Headphones, Lightbulb, Briefcase, Cloud } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function OperatorsPage() {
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
              <Link href="/operators" className="text-sm font-medium text-primary">For Operators</Link>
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
            Operator <span className="text-primary">enablement</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            We solve the "I don't know what to do next" problem that kills most early-stage ventures.
          </p>
        </div>
      </section>

      {/* Roadmap Section */}
      <section className="py-20 px-6 border-t border-border/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-foreground mb-4 text-center">Operators receive a clear roadmap</h2>
          <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
            Everything you need to go from validated idea to cash-flowing business.
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Specialized customer list</h3>
                <p className="text-muted-foreground">Targeted prospect lists with complete outreach roadmap and messaging templates.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Code className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Development resources</h3>
                <p className="text-muted-foreground">Access to vetted developers, contractors, and technical resources for building your product.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Vendor sourcing</h3>
                <p className="text-muted-foreground">Connections to suppliers, manufacturers, and service providers for your specific vertical.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Briefcase className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Prototype sourcing</h3>
                <p className="text-muted-foreground">BOM sourcing and prototype development for physical products.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <FileCheck className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Regulatory workflows</h3>
                <p className="text-muted-foreground">Permitting, licensing, and compliance guidance for your industry and geography.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <Headphones className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Coaching & monitoring</h3>
                <p className="text-muted-foreground">Expert coaching plus automated progress monitoring to keep you on track.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Marketplace Section */}
      <section className="py-20 px-6 border-t border-border/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-foreground mb-4 text-center">The Sandbox marketplace</h2>
          <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
            A complete ecosystem connecting validated ideas with skilled operators, services, and capital.
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-card/50 rounded-2xl p-8 border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <Lightbulb className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-4">Validated ideas</h3>
              <p className="text-muted-foreground text-lg">
                Operators browse proven concepts with real market traction and demand validation. Skip the guesswork.
              </p>
            </div>

            <div className="bg-card/50 rounded-2xl p-8 border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-4">Skilled operators</h3>
              <p className="text-muted-foreground text-lg">
                Matched by skills, interests, and geography to maximize execution probability and operator-idea fit.
              </p>
            </div>

            <div className="bg-card/50 rounded-2xl p-8 border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <Cloud className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-4">Services layer</h3>
              <p className="text-muted-foreground text-lg">
                Contractors, developers, designers, manufacturers, and suppliers on demand. Build your team instantly.
              </p>
            </div>

            <div className="bg-card/50 rounded-2xl p-8 border border-border/50">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                <ArrowRight className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-foreground mb-4">Capital deployment</h3>
              <p className="text-muted-foreground text-lg">
                Connects early stage cash-flowing businesses and skilled operators with investors ready to deploy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Who Is This For */}
      <section className="py-20 px-6 border-t border-border/30">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold text-foreground mb-4 text-center">Who is this for?</h2>
          <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
            Sandbox is built for operators who want to build real businesses.
          </p>

          <div className="space-y-6">
            {[
              {
                title: 'Side hustlers',
                description: 'Test business ideas while keeping your day job. Validate before you leap.'
              },
              {
                title: 'Aspiring founders',
                description: 'Skip the common mistakes. Start with validated demand and a clear roadmap.'
              },
              {
                title: 'Serial entrepreneurs',
                description: 'Test multiple ideas simultaneously. Find your next winner faster.'
              },
              {
                title: 'Search fund operators',
                description: 'Validate acquisition targets and expansion opportunities with real data.'
              },
              {
                title: 'Corporate innovators',
                description: 'Test new business lines and market opportunities before committing resources.'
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
          <h2 className="text-3xl font-bold text-foreground mb-6">Ready to operate?</h2>
          <p className="text-muted-foreground mb-8">
            Start building your business with validated ideas and a clear roadmap.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/">
              <Button size="lg" className="gap-2">
                Start Validating <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/portal">
              <Button size="lg" variant="outline" className="gap-2">
                Operator Portal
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
