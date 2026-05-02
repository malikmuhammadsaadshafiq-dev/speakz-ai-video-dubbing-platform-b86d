'use client'

import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'

interface FaqItem {
  q: string
  a: string
}

interface FaqAccordionProps {
  items: FaqItem[]
}

export default function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <div className="space-y-0 divide-y divide-zinc-800/60">
      {items.map((item, i) => {
        const isOpen = openIndex === i
        return (
          <div key={i} className="py-5 first:pt-0 last:pb-0">
            <button
              onClick={() => setOpenIndex(isOpen ? null : i)}
              className="w-full flex items-start justify-between gap-4 text-left group"
            >
              <span
                className={`text-sm font-semibold leading-snug transition-colors ${
                  isOpen ? 'text-zinc-100' : 'text-zinc-400 group-hover:text-zinc-200'
                }`}
              >
                {item.q}
              </span>
              <span
                className={`shrink-0 mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                  isOpen
                    ? 'border-violet-600 bg-violet-900/40'
                    : 'border-zinc-700 group-hover:border-zinc-600'
                }`}
              >
                {isOpen ? (
                  <Minus className="w-3 h-3 text-violet-400" strokeWidth={2.5} />
                ) : (
                  <Plus className="w-3 h-3 text-zinc-500" strokeWidth={2.5} />
                )}
              </span>
            </button>

            {isOpen && (
              <p className="mt-3 text-sm text-zinc-500 leading-relaxed pr-8">
                {item.a}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}
