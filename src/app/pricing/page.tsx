import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PricingCard from '@/components/PricingCard'
import Link from 'next/link'
import { Check, Minus } from 'lucide-react'

const TIERS = [
  {
    name: 'Free',
    price: '0',
    period: 'forever',
    description: 'Try Speakz with no commitment.',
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
    description: '5 hours shared across 5 accounts.',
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
    description: 'Unlimited for creators and researchers.',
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

interface FeatureRow {
  label: string
  free: string | boolean
  family: string | boolean
  pro: string | boolean
}

const FEATURE_TABLE: FeatureRow[] = [
  { label: 'Monthly minutes', free: '10 min', family: '5 hrs (300 min)', pro: 'Unlimited' },
  { label: 'Target languages', free: '1', family: '5', pro: 'All 12' },
  { label: 'Voice quality', free: 'Standard', family: 'HD', pro: '4K' },
  { label: 'Preserve original voice', free: false, family: true, pro: true },
  { label: 'Female / Male voice styles', free: true, family: true, pro: true },
  { label: 'MP4 download', free: true, family: true, pro: true },
  { label: 'Subtitle file (.srt)', free: false, family: true, pro: true },
  { label: 'Priority processing queue', free: false, family: true, pro: true },
  { label: 'Up to 5 team accounts', free: false, family: true, pro: false },
  { label: 'API access', free: false, family: false, pro: true },
  { label: 'Batch processing', free: false, family: false, pro: true },
  { label: 'Commercial license', free: false, family: false, pro: true },
  { label: 'Dedicated support', free: false, family: false, pro: true },
]

function FeatureCell({ value }: { value: string | boolean }) {
  if (typeof value === 'boolean') {
    return value ? (
      <Check className="w-4 h-4 text-violet-400 mx-auto" strokeWidth={2.5} />
    ) : (
      <Minus className="w-4 h-4 text-zinc-700 mx-auto" strokeWidth={2} />
    )
  }
  return <span className="text-sm text-zinc-300">{value}</span>
}

export default function PricingPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-[100dvh] pt-24 pb-32 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-16 max-w-lg">
            <p className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-3">
              Pricing
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-zinc-50 tracking-tight leading-none mb-4">
              Simple, honest pricing
            </h1>
            <p className="text-zinc-400 leading-relaxed">
              Start free. No credit card required. Upgrade whenever your
              watching habits demand it.
            </p>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mb-24">
            {TIERS.map((tier) => (
              <PricingCard key={tier.name} {...tier} />
            ))}
          </div>

          {/* Feature comparison table */}
          <div className="max-w-5xl">
            <h2 className="text-xl font-bold text-zinc-100 tracking-tight mb-6">
              Full feature comparison
            </h2>
            <div className="border border-zinc-800 rounded-2xl overflow-hidden">
              {/* Table header */}
              <div className="grid grid-cols-4 bg-zinc-900/60 border-b border-zinc-800">
                <div className="p-4 text-sm text-zinc-500 font-medium">Feature</div>
                {TIERS.map((t) => (
                  <div key={t.name} className="p-4 text-center">
                    <span
                      className={`text-sm font-semibold ${
                        t.highlighted ? 'text-violet-400' : 'text-zinc-300'
                      }`}
                    >
                      {t.name}
                    </span>
                  </div>
                ))}
              </div>

              {/* Rows */}
              {FEATURE_TABLE.map((row, i) => (
                <div
                  key={row.label}
                  className={`grid grid-cols-4 border-b border-zinc-800/50 last:border-0 ${
                    i % 2 === 0 ? 'bg-transparent' : 'bg-zinc-900/30'
                  }`}
                >
                  <div className="p-4 text-sm text-zinc-400">{row.label}</div>
                  <div className="p-4 text-center">
                    <FeatureCell value={row.free} />
                  </div>
                  <div className="p-4 text-center">
                    <FeatureCell value={row.family} />
                  </div>
                  <div className="p-4 text-center">
                    <FeatureCell value={row.pro} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="mt-16 pt-16 border-t border-zinc-800/60">
            <p className="text-zinc-400 mb-4">
              Questions about pricing?{' '}
              <a
                href="mailto:hello@speakz.io"
                className="text-violet-400 hover:text-violet-300 transition-colors"
              >
                Contact us
              </a>
            </p>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-orange-500 hover:bg-orange-400 text-white font-semibold text-sm transition-all duration-200 active:scale-[0.98]"
            >
              Start with Free plan
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
