import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import HowItWorks from '@/components/HowItWorks'
import LanguageSelector from '@/components/LanguageSelector'
import PricingCard from '@/components/PricingCard'
import FaqAccordion from '@/components/FaqAccordion'
import Footer from '@/components/Footer'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const PRICING_TIERS = [
  {
    name: 'Free',
    price: '0',
    period: 'forever',
    description: '10 minutes of dubbing per month. No credit card required.',
    features: [
      '10 min / month',
      '1 target language',
      'Standard voice quality',
      'MP4 download',
    ],
    cta: 'Get started free',
    href: '/login',
    highlighted: false,
  },
  {
    name: 'Family',
    price: '9',
    period: 'per month',
    description: '5 hours per month, shared across up to 5 accounts.',
    features: [
      '5 hrs / month',
      '5 target languages',
      'HD voice quality',
      'Up to 5 accounts',
      'Priority processing',
    ],
    cta: 'Start Family plan',
    href: '/login',
    highlighted: true,
  },
  {
    name: 'Pro',
    price: '29',
    period: 'per month',
    description: 'Unlimited dubbing for creators, researchers, and power users.',
    features: [
      'Unlimited minutes',
      'All 12 languages',
      '4K voice quality',
      'API access',
      'Batch processing',
      'Commercial license',
    ],
    cta: 'Go Pro',
    href: '/login',
    highlighted: false,
  },
]

const FAQ_ITEMS = [
  {
    q: 'Which languages are supported?',
    a: 'Speakz supports 12 languages: English, Spanish, French, German, Italian, Portuguese, Japanese, Korean, Mandarin Chinese, Hindi, Arabic, and Russian. More are added regularly.',
  },
  {
    q: 'How long does dubbing take?',
    a: 'Most videos under 30 minutes complete in under 3 minutes. Longer content scales linearly — a 2-hour film typically finishes in 8 to 12 minutes depending on server load.',
  },
  {
    q: 'Does it preserve the original voice?',
    a: 'Yes. The Preserve Original voice style clones the timbre, pacing, and emotional tone of the source speaker using our proprietary voice adaptation model.',
  },
  {
    q: 'What video formats are accepted?',
    a: 'Speakz accepts MP4, MOV, AVI, MKV, and WebM files up to 10GB. You can also paste any YouTube, Vimeo, or direct video URL.',
  },
  {
    q: 'Can I dub YouTube videos directly?',
    a: 'Yes. Paste any public YouTube URL and Speakz will fetch, transcribe, translate, and dub it automatically — no download required.',
  },
  {
    q: 'Is the Free tier actually free?',
    a: 'Yes. 10 minutes per month with no credit card required. The free tier runs on the same AI pipeline as paid plans, just with a monthly usage cap.',
  },
]

export default function HomePage() {
  return (
    <>
      <Navbar />
      <Hero />

      <HowItWorks />

      {/* Language support */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <p className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-3">
              Language coverage
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-50 tracking-tight">
              12 languages, one pipeline
            </h2>
            <p className="mt-3 text-zinc-400 max-w-[52ch] leading-relaxed">
              From Japanese cooking channels to Spanish-language cinema — Speakz
              handles them all with the same underlying model.
            </p>
          </div>
          <LanguageSelector preview />
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-4 border-t border-zinc-800/60">
        <div className="max-w-7xl mx-auto">
          <div className="mb-14">
            <p className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-3">
              Pricing
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-50 tracking-tight">
              Simple, transparent pricing
            </h2>
            <p className="mt-3 text-zinc-400 max-w-[44ch] leading-relaxed">
              Start free. Scale as you watch.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl">
            {PRICING_TIERS.map((tier) => (
              <PricingCard key={tier.name} {...tier} />
            ))}
          </div>
          <div className="mt-8">
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              View full feature comparison
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-4 border-t border-zinc-800/60">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
          <div>
            <p className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-3">
              FAQ
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-50 tracking-tight leading-tight">
              Questions we
              <br />
              get all the time
            </h2>
            <p className="mt-5 text-zinc-400 leading-relaxed max-w-[38ch]">
              Still have questions? Write to us at{' '}
              <a
                href="mailto:hello@speakz.io"
                className="text-violet-400 hover:text-violet-300 transition-colors"
              >
                hello@speakz.io
              </a>
            </p>
          </div>
          <FaqAccordion items={FAQ_ITEMS} />
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 px-4 border-t border-zinc-800/60">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-6xl font-bold text-zinc-50 tracking-tighter leading-none mb-6 max-w-[14ch]">
            Start watching in your language today
          </h2>
          <p className="text-zinc-400 max-w-[42ch] leading-relaxed mb-10">
            348 people discovered Speakz on Hacker News last week. No credit
            card. 10 minutes free.
          </p>
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-orange-500 hover:bg-orange-400 text-white font-semibold text-base transition-all duration-200 active:scale-[0.98]"
          >
            Dub your first video
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </>
  )
}
