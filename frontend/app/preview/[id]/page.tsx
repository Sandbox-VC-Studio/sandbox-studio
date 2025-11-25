'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Check, Zap, Shield, HeadphonesIcon, ChevronDown, ChevronUp, Edit3 } from 'lucide-react'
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

export default function PreviewPage() {
  const params = useParams()
  const router = useRouter()
  const [idea, setIdea] = useState<BusinessIdea | null>(null)
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(null)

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
      // In production, this would send to an API
    }
  }

  if (!idea) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center text-white">
          <p className="text-xl mb-4">Landing page not found</p>
          <Link href="/launch">
            <Button>Back to Launch</Button>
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
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      {/* Edit Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur border-b border-white/10">
        <div className="container mx-auto px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="text-white/70 hover:text-white flex items-center gap-1 text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Editor
            </button>
            <span className="text-white/50">|</span>
            <span className="text-white font-medium">{idea.title}</span>
            <span className="px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400 text-xs">Preview Mode</span>
          </div>
          <Link href="/launch">
            <Button size="sm" variant="outline" className="gap-2 border-white/20 text-white hover:bg-white/10">
              <Edit3 className="h-3.5 w-3.5" />
              Edit Copy
            </Button>
          </Link>
        </div>
      </div>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          {/* Social Proof Badge */}
          {idea.social_proof_1 && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
              <div className="flex -space-x-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-purple-500" />
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-green-400 to-blue-500" />
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-orange-400 to-pink-500" />
              </div>
              <span className="text-white/70 text-sm">{idea.social_proof_1}</span>
            </div>
          )}

          {/* Headline */}
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
            {idea.hero_headline || idea.title}
          </h1>

          {/* Subheadline */}
          <p className="text-xl text-white/70 mb-10 max-w-2xl mx-auto">
            {idea.hero_subheadline || idea.description}
          </p>

          {/* CTA Form */}
          {!submitted ? (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-white/50 h-12"
                required
              />
              <Button type="submit" size="lg" className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0 h-12 px-8">
                {idea.final_cta_button || 'Get Started'}
              </Button>
            </form>
          ) : (
            <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-4 max-w-md mx-auto">
              <div className="flex items-center justify-center gap-2 text-green-400">
                <Check className="h-5 w-5" />
                <span>Thanks! We'll be in touch soon.</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 px-4 bg-white/5">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Why Choose {idea.title}?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {idea.benefit_1_headline && (
              <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{idea.benefit_1_headline}</h3>
                <p className="text-white/60">{idea.benefit_1_description}</p>
              </div>
            )}
            {idea.benefit_2_headline && (
              <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{idea.benefit_2_headline}</h3>
                <p className="text-white/60">{idea.benefit_2_description}</p>
              </div>
            )}
            {idea.benefit_3_headline && (
              <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-pink-600 flex items-center justify-center mb-4">
                  <HeadphonesIcon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">{idea.benefit_3_headline}</h3>
                <p className="text-white/60">{idea.benefit_3_description}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      {idea.testimonial_text && (
        <section className="py-20 px-4">
          <div className="container mx-auto max-w-3xl text-center">
            <div className="bg-gradient-to-br from-white/10 to-white/5 rounded-3xl p-8 md:p-12 border border-white/10">
              <svg className="w-12 h-12 text-white/20 mx-auto mb-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
              </svg>
              <p className="text-xl md:text-2xl text-white/90 mb-6 italic">
                "{idea.testimonial_text}"
              </p>
              <p className="text-white/50">{idea.testimonial_author}</p>
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      {faqs.length > 0 && (
        <section className="py-20 px-4 bg-white/5">
          <div className="container mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold text-white text-center mb-12">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div
                  key={index}
                  className="bg-white/5 rounded-xl border border-white/10 overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full px-6 py-4 flex items-center justify-between text-left"
                  >
                    <span className="text-white font-medium">{faq.question}</span>
                    {openFaq === index ? (
                      <ChevronUp className="h-5 w-5 text-white/50" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-white/50" />
                    )}
                  </button>
                  {openFaq === index && (
                    <div className="px-6 pb-4">
                      <p className="text-white/60">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Final CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            {idea.final_cta_headline || `Ready to get started with ${idea.title}?`}
          </h2>
          <p className="text-white/60 mb-8">
            Join thousands of businesses already using {idea.title} to transform their operations.
          </p>
          {!submitted ? (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-white/50 h-12"
                required
              />
              <Button type="submit" size="lg" className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0 h-12 px-8">
                {idea.final_cta_button || 'Get Started'}
              </Button>
            </form>
          ) : (
            <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-4 max-w-md mx-auto">
              <div className="flex items-center justify-center gap-2 text-green-400">
                <Check className="h-5 w-5" />
                <span>You're on the list!</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-white/10">
        <div className="container mx-auto text-center">
          <p className="text-white/40 text-sm">
            &copy; {new Date().getFullYear()} {idea.title}. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
