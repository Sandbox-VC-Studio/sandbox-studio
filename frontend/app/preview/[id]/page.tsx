'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Check, ChevronDown, ChevronUp, Edit3, Menu, X } from 'lucide-react'
import Link from 'next/link'

interface BusinessIdea {
  id: string
  title: string
  description: string
  target_market: string
  value_proposition: string
  revenue_model: string
  differentiator: string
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
}

// Bold Minimalism - Crimson Theme Colors
const theme = {
  primary: '#dc2626',
  secondary: '#991b1b',
  accent: '#ef4444',
  background: '#ffffff',
  surface: '#fef2f2',
  text: '#1a1a1a',
  textSecondary: '#525252',
  border: '#fee2e2',
}

export default function PreviewPage() {
  const params = useParams()
  const router = useRouter()
  const [idea, setIdea] = useState<BusinessIdea | null>(null)
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const stored = sessionStorage.getItem('selectedIdeas')
    if (stored) {
      const ideas: BusinessIdea[] = JSON.parse(stored)
      const found = ideas.find(i => i.id === params.id)
      if (found) {
        setIdea(found)
      }
    }
  }, [params.id])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email) {
      setSubmitted(true)
    }
  }

  if (!idea) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: theme.background }}>
        <div className="text-center">
          <p className="text-xl mb-4" style={{ color: theme.text }}>Landing page not found</p>
          <Link href="/launch">
            <button
              className="px-6 py-3 font-bold rounded-lg transition-colors"
              style={{ backgroundColor: theme.primary, color: '#ffffff' }}
            >
              Back to Launch
            </button>
          </Link>
        </div>
      </div>
    )
  }

  const faqs = [
    { question: idea.faq_1_question, answer: idea.faq_1_answer },
    { question: idea.faq_2_question, answer: idea.faq_2_answer },
    { question: idea.faq_3_question, answer: idea.faq_3_answer },
  ].filter(f => f.question && f.answer)

  return (
    <div className="min-h-screen" style={{ backgroundColor: theme.background }}>
      {/* Edit Bar - Only visible in preview mode */}
      <div className="fixed top-0 left-0 right-0 z-[60] border-b" style={{ backgroundColor: theme.text, borderColor: theme.text }}>
        <div className="container mx-auto px-6 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-1 text-sm font-medium transition-colors hover:opacity-70"
              style={{ color: 'rgba(255,255,255,0.7)' }}
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <span style={{ color: 'rgba(255,255,255,0.3)' }}>|</span>
            <span className="px-2 py-0.5 rounded text-xs font-semibold" style={{ backgroundColor: theme.primary, color: '#ffffff' }}>
              Preview Mode
            </span>
          </div>
          <Link href="/launch">
            <button className="flex items-center gap-2 px-3 py-1.5 text-sm font-semibold rounded-lg transition-colors hover:opacity-80" style={{ backgroundColor: 'rgba(255,255,255,0.1)', color: '#ffffff' }}>
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </button>
          </Link>
        </div>
      </div>

      {/* Site Navigation */}
      <nav className="fixed top-[41px] left-0 right-0 z-50 backdrop-blur-sm border-b" style={{ backgroundColor: 'rgba(255,255,255,0.95)', borderColor: theme.border }}>
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo / Brand */}
          <a href="#hero" className="text-xl font-black tracking-tight transition-colors hover:opacity-70" style={{ color: theme.text }}>
            {idea.title}
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#benefits" className="text-sm font-medium transition-colors hover:opacity-70" style={{ color: theme.textSecondary }}>
              Benefits
            </a>
            {idea.testimonial_text && (
              <a href="#testimonial" className="text-sm font-medium transition-colors hover:opacity-70" style={{ color: theme.textSecondary }}>
                Testimonials
              </a>
            )}
            {idea.faq_1_question && (
              <a href="#faq" className="text-sm font-medium transition-colors hover:opacity-70" style={{ color: theme.textSecondary }}>
                FAQ
              </a>
            )}
            <a
              href="#cta"
              className="px-5 py-2 text-sm font-bold rounded-lg transition-colors"
              style={{ backgroundColor: theme.primary, color: '#ffffff' }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = theme.secondary}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = theme.primary}
            >
              Get Started
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ color: theme.text }}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t px-6 py-4 space-y-4" style={{ backgroundColor: theme.background, borderColor: theme.border }}>
            <a
              href="#benefits"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium"
              style={{ color: theme.textSecondary }}
            >
              Benefits
            </a>
            {idea.testimonial_text && (
              <a
                href="#testimonial"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-medium"
                style={{ color: theme.textSecondary }}
              >
                Testimonials
              </a>
            )}
            {idea.faq_1_question && (
              <a
                href="#faq"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-sm font-medium"
                style={{ color: theme.textSecondary }}
              >
                FAQ
              </a>
            )}
            <a
              href="#cta"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center px-5 py-3 text-sm font-bold rounded-lg"
              style={{ backgroundColor: theme.primary, color: '#ffffff' }}
            >
              Get Started
            </a>
          </div>
        )}
      </nav>

      {/* Hero Section - Bold Minimalism */}
      <section id="hero" className="pt-44 pb-24 px-6">
        <div className="container mx-auto max-w-4xl">
          {/* Social Proof */}
          {idea.social_proof_1 && (
            <p className="text-sm font-medium uppercase tracking-widest mb-8" style={{ color: theme.textSecondary }}>
              {idea.social_proof_1}
            </p>
          )}

          {/* Bold Headline */}
          <h1
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[0.95] mb-8"
            style={{ color: theme.text }}
          >
            {idea.hero_headline || idea.title}
          </h1>

          {/* Subheadline - Light weight */}
          <p className="text-xl sm:text-2xl font-light leading-relaxed max-w-2xl mb-16" style={{ color: theme.textSecondary }}>
            {idea.hero_subheadline || idea.description}
          </p>

          {/* CTA Form - Clean & Minimal */}
          {!submitted ? (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-xl">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 px-6 py-4 text-lg rounded-lg border-2 focus:outline-none transition-colors"
                style={{
                  borderColor: theme.border,
                  color: theme.text,
                  backgroundColor: theme.background,
                }}
                onFocus={(e) => e.target.style.borderColor = theme.primary}
                onBlur={(e) => e.target.style.borderColor = theme.border}
              />
              <button
                type="submit"
                className="px-8 py-4 text-lg font-bold rounded-lg transition-colors"
                style={{ backgroundColor: theme.primary, color: '#ffffff' }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = theme.secondary}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = theme.primary}
              >
                {idea.final_cta_button || 'Get Started'}
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2 px-6 py-4 rounded-lg max-w-xl" style={{ backgroundColor: '#dcfce7', color: '#166534' }}>
              <Check className="h-5 w-5" />
              <span className="font-medium">Thanks! We'll be in touch soon.</span>
            </div>
          )}
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-24 px-6 border-t" style={{ borderColor: theme.border }}>
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-sm font-bold uppercase tracking-widest mb-16" style={{ color: theme.textSecondary }}>
            Why Choose Us
          </h2>
          <div className="grid md:grid-cols-3 gap-x-16 gap-y-12">
            {idea.benefit_1_headline && (
              <div>
                <h3 className="text-2xl font-black mb-3" style={{ color: theme.text }}>
                  {idea.benefit_1_headline}
                </h3>
                <p className="text-lg font-light leading-relaxed" style={{ color: theme.textSecondary }}>
                  {idea.benefit_1_description}
                </p>
              </div>
            )}
            {idea.benefit_2_headline && (
              <div>
                <h3 className="text-2xl font-black mb-3" style={{ color: theme.text }}>
                  {idea.benefit_2_headline}
                </h3>
                <p className="text-lg font-light leading-relaxed" style={{ color: theme.textSecondary }}>
                  {idea.benefit_2_description}
                </p>
              </div>
            )}
            {idea.benefit_3_headline && (
              <div>
                <h3 className="text-2xl font-black mb-3" style={{ color: theme.text }}>
                  {idea.benefit_3_headline}
                </h3>
                <p className="text-lg font-light leading-relaxed" style={{ color: theme.textSecondary }}>
                  {idea.benefit_3_description}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      {idea.testimonial_text && (
        <section id="testimonial" className="py-24 px-6 border-t" style={{ borderColor: theme.border }}>
          <div className="container mx-auto max-w-3xl">
            <blockquote>
              <p
                className="text-3xl sm:text-4xl font-black leading-tight mb-8"
                style={{ color: theme.text }}
              >
                "{idea.testimonial_text}"
              </p>
              <cite className="text-lg font-medium not-italic" style={{ color: theme.textSecondary }}>
                — {idea.testimonial_author}
              </cite>
            </blockquote>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      {faqs.length > 0 && (
        <section id="faq" className="py-24 px-6 border-t" style={{ borderColor: theme.border }}>
          <div className="container mx-auto max-w-2xl">
            <h2 className="text-sm font-bold uppercase tracking-widest mb-16" style={{ color: theme.textSecondary }}>
              Questions & Answers
            </h2>
            <div className="space-y-0">
              {faqs.map((faq, index) => (
                <div
                  key={index}
                  className="border-b"
                  style={{ borderColor: theme.border }}
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full py-6 flex items-center justify-between text-left"
                  >
                    <span className="text-xl font-bold pr-4" style={{ color: theme.text }}>
                      {faq.question}
                    </span>
                    {openFaq === index ? (
                      <ChevronUp className="h-5 w-5 flex-shrink-0" style={{ color: theme.textSecondary }} />
                    ) : (
                      <ChevronDown className="h-5 w-5 flex-shrink-0" style={{ color: theme.textSecondary }} />
                    )}
                  </button>
                  {openFaq === index && (
                    <div className="pb-6">
                      <p className="text-lg font-light leading-relaxed" style={{ color: theme.textSecondary }}>
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Final CTA Section */}
      <section id="cta" className="py-24 px-6 border-t" style={{ borderColor: theme.border }}>
        <div className="container mx-auto max-w-4xl">
          <h2
            className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[0.95] mb-8"
            style={{ color: theme.text }}
          >
            {idea.final_cta_headline || 'Ready to get started?'}
          </h2>
          <p className="text-xl font-light mb-12 max-w-2xl" style={{ color: theme.textSecondary }}>
            Join thousands already using {idea.title} to transform their business.
          </p>
          {!submitted ? (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-xl">
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 px-6 py-4 text-lg rounded-lg border-2 focus:outline-none transition-colors"
                style={{
                  borderColor: theme.border,
                  color: theme.text,
                  backgroundColor: theme.background,
                }}
                onFocus={(e) => e.target.style.borderColor = theme.primary}
                onBlur={(e) => e.target.style.borderColor = theme.border}
              />
              <button
                type="submit"
                className="px-8 py-4 text-lg font-bold rounded-lg transition-colors"
                style={{ backgroundColor: theme.primary, color: '#ffffff' }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = theme.secondary}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = theme.primary}
              >
                {idea.final_cta_button || 'Get Started'}
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2 px-6 py-4 rounded-lg max-w-xl" style={{ backgroundColor: '#dcfce7', color: '#166534' }}>
              <Check className="h-5 w-5" />
              <span className="font-medium">You're on the list!</span>
            </div>
          )}
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="py-12 px-6 border-t" style={{ borderColor: theme.border }}>
        <div className="container mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm font-medium" style={{ color: theme.textSecondary }}>
            © {new Date().getFullYear()} {idea.title}
          </p>
          <div className="flex gap-8">
            <a href="#" className="text-sm transition-colors hover:opacity-70" style={{ color: theme.textSecondary }}>
              Privacy
            </a>
            <a href="#" className="text-sm transition-colors hover:opacity-70" style={{ color: theme.textSecondary }}>
              Terms
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
