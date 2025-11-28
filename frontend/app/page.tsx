'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ArrowRight, Target, TrendingUp, LayoutDashboard, DollarSign, BookOpen } from 'lucide-react'
import Link from 'next/link'

const rotatingTexts = [
  "a local landscaping business",
  "an automation workflow",
  "a neighborhood bakery",
  "a B2B SaaS solution",
  "a mobile dog grooming service",
  "a freelance design agency",
  "a subscription snack box",
  "an AI writing assistant",
  "a vintage clothing boutique",
  "a fitness coaching app",
  "a wedding photography business",
  "a meal prep delivery service",
  "a home cleaning company",
  "a podcast production studio",
  "an online tutoring platform",
  "a craft brewery taproom",
  "a coworking space",
  "a personal finance app",
  "a plant nursery",
  "a digital marketing agency",
  "a food truck empire",
  "a children's coding bootcamp",
  "a sustainable fashion brand",
  "a pet sitting network",
  "a virtual event platform",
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
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="group">
            <span className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
              Sandbox Studio
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/how-it-works" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              How It Works
            </Link>
            <Link href="/platform" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Platform
            </Link>
            <Link href="/operators" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Operators
            </Link>
            <Link href="/investors" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Investors
            </Link>
          </nav>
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

  return (
    <div className="min-h-screen aurora-bg flex flex-col relative overflow-hidden">
      <Header />
      <div className="flex-1 flex items-start justify-center pt-32 md:pt-40">
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          {/* Main headline with typewriter effect */}
          <div className="mb-12">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-foreground mb-2">
              Launch
            </h1>
            <div className="h-16 sm:h-20 flex items-center justify-center">
              <span className="text-4xl sm:text-5xl md:text-6xl font-bold text-primary">
                {displayText}
                <span className="animate-pulse">|</span>
              </span>
            </div>
          </div>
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
                    className="w-full px-6 py-5 text-lg bg-transparent border-0 resize-none focus:outline-none focus:ring-0 placeholder:text-muted-foreground/50 text-foreground overflow-y-auto"
                    style={{ height: '100px', minHeight: '100px', maxHeight: '100px' }}
                  />
                  <div className="flex items-center justify-between px-4 py-3 border-t border-border/30 bg-secondary/20">
                    <p className="text-xs text-muted-foreground">
                      Press Enter or click Generate to create businesses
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
              "Mobile car detailing service",
              "AI meal planning app",
              "Local coffee roasting business"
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
                <BookOpen className="h-4 w-4 text-primary" />
                <span className="text-foreground">Execution Playbook</span>
              </div>
              <ArrowRight className="h-4 w-4 text-primary/50 hidden sm:block" />
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/30 border border-border/30">
                <DollarSign className="h-4 w-4 text-primary" />
                <span className="text-foreground">Capital</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  )
}
