'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ArrowRight, Lightbulb, Target, TrendingUp, LayoutDashboard, DollarSign, BookOpen } from 'lucide-react'
import Link from 'next/link'

const rotatingTexts = [
  "a SaaS product",
  "a marketplace",
  "a B2B tool",
  "an AI startup",
  "a fintech solution",
  "a health tech app",
]

export default function HomePage() {
  const router = useRouter()
  const [idea, setIdea] = useState('')

  // Typewriter effect state
  const [currentTextIndex, setCurrentTextIndex] = useState(0)
  const [displayText, setDisplayText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  // Typewriter animation effect
  useEffect(() => {
    const currentWord = rotatingTexts[currentTextIndex]

    const timeout = setTimeout(() => {
      if (!isDeleting) {
        if (displayText.length < currentWord.length) {
          setDisplayText(currentWord.slice(0, displayText.length + 1))
        } else {
          setTimeout(() => setIsDeleting(true), 2000)
        }
      } else {
        if (displayText.length > 0) {
          setDisplayText(displayText.slice(0, -1))
        } else {
          setIsDeleting(false)
          setCurrentTextIndex((prev) => (prev + 1) % rotatingTexts.length)
        }
      }
    }, isDeleting ? 50 : 100)

    return () => clearTimeout(timeout)
  }, [displayText, isDeleting, currentTextIndex])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!idea.trim()) return

    // Navigate to ideas page with the idea as a query param
    router.push(`/ideas?idea=${encodeURIComponent(idea)}`)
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

  return (
    <div className="min-h-screen aurora-bg flex flex-col relative overflow-hidden">
      <Header />
      <div className="flex-1 flex items-center justify-center">
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          {/* Main headline with typewriter effect */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-foreground mb-4">
            Build{' '}
            <span className="inline-block min-w-[180px] sm:min-w-[280px] text-left">
              <span className="text-primary">{displayText}</span>
              <span className="text-primary animate-pulse">|</span>
            </span>
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground mb-10 max-w-xl mx-auto">
            From idea to profitable business
          </p>

          {/* Main input area */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative max-w-2xl mx-auto">
              <div className="gradient-border">
                <div className="bg-card/80 backdrop-blur rounded-xl overflow-hidden">
                  <textarea
                    placeholder="Describe your business idea..."
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    rows={3}
                    className="w-full px-6 py-5 text-lg bg-transparent border-0 resize-none focus:outline-none focus:ring-0 placeholder:text-muted-foreground/50 text-foreground"
                  />
                  <div className="flex items-center justify-between px-4 py-3 border-t border-border/30 bg-secondary/20">
                    <p className="text-xs text-muted-foreground">
                      Press Enter or click Generate to create ideas
                    </p>
                    <Button
                      type="submit"
                      disabled={!idea.trim()}
                      className="rounded-lg px-6 gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      Generate
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </form>

          {/* Example prompts */}
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {[
              "AI-powered recruiting tool",
              "Subscription box for pet owners",
              "Freelancer invoicing app"
            ].map((example) => (
              <button
                key={example}
                onClick={() => setIdea(example)}
                className="px-4 py-2 text-sm text-muted-foreground bg-secondary/40 hover:bg-secondary/60 hover:text-primary rounded-full border border-border/40 transition-colors"
              >
                {example}
              </button>
            ))}
          </div>

          {/* Feature highlights - flowing horizontal layout */}
          <div className="mt-20 max-w-4xl mx-auto">
            <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-4 text-sm sm:text-base">
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/30 border border-border/30">
                <Lightbulb className="h-4 w-4 text-primary" />
                <span className="text-foreground">Validate Concepts</span>
              </div>
              <ArrowRight className="h-4 w-4 text-primary/50 hidden sm:block" />
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/30 border border-border/30">
                <Target className="h-4 w-4 text-primary" />
                <span className="text-foreground">Test with Outbound</span>
              </div>
              <ArrowRight className="h-4 w-4 text-primary/50 hidden sm:block" />
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/30 border border-border/30">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span className="text-foreground">Score Demand</span>
              </div>
              <ArrowRight className="h-4 w-4 text-primary/50 hidden sm:block" />
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/30 border border-border/30">
                <DollarSign className="h-4 w-4 text-primary" />
                <span className="text-foreground">Get Capital</span>
              </div>
              <ArrowRight className="h-4 w-4 text-primary/50 hidden sm:block" />
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/30 border border-border/30">
                <BookOpen className="h-4 w-4 text-primary" />
                <span className="text-foreground">GTM Playbook</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}
