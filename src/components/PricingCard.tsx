import Link from 'next/link'
import { Check } from 'lucide-react'

interface PricingCardProps {
  name: string
  price: string
  period: string
  description: string
  features: string[]
  cta: string
  href: string
  highlighted: boolean
}

export default function PricingCard({
  name,
  price,
  period,
  description,
  features,
  cta,
  href,
  highlighted,
}: PricingCardProps) {
  return (
    <div
      className={`relative flex flex-col rounded-2xl p-6 border transition-all ${
        highlighted
          ? 'border-violet-600/60 bg-violet-950/30 shadow-[0_0_0_1px_rgba(139,92,246,0.15),0_20px_40px_-12px_rgba(91,33,182,0.2)]'
          : 'border-zinc-800/60 bg-zinc-900/30'
      }`}
    >
      {highlighted && (
        <div className="absolute -top-3 left-6">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-violet-800 text-[11px] font-semibold text-violet-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
            Most popular
          </span>
        </div>
      )}

      {/* Header */}
      <div className="mb-6">
        <p className="text-sm font-semibold text-zinc-400 mb-3">{name}</p>
        <div className="flex items-baseline gap-1.5 mb-2">
          <span className="text-4xl font-bold text-zinc-50 tracking-tight">
            {price === '0' ? 'Free' : `$${price}`}
          </span>
          {price !== '0' && (
            <span className="text-sm text-zinc-500">{period}</span>
          )}
        </div>
        <p className="text-sm text-zinc-500 leading-relaxed">{description}</p>
      </div>

      {/* Features */}
      <ul className="space-y-2.5 mb-8 flex-1">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5">
            <Check
              className={`w-4 h-4 shrink-0 mt-0.5 ${
                highlighted ? 'text-violet-400' : 'text-zinc-500'
              }`}
              strokeWidth={2.5}
            />
            <span className="text-sm text-zinc-300">{feature}</span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      <Link
        href={href}
        className={`block text-center py-3 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.98] ${
          highlighted
            ? 'bg-orange-500 hover:bg-orange-400 text-white'
            : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
        }`}
      >
        {cta}
      </Link>
    </div>
  )
}
