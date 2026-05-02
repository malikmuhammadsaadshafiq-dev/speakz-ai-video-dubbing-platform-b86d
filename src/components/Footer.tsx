import Link from 'next/link'
import { Languages } from 'lucide-react'

const LINKS = {
  Product: [
    { label: 'How it works', href: '/#how-it-works' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Upload video', href: '/upload' },
  ],
  Languages: [
    { label: 'English', href: '/#languages' },
    { label: 'Spanish', href: '/#languages' },
    { label: 'Japanese', href: '/#languages' },
    { label: 'All 12 languages', href: '/#languages' },
  ],
  Company: [
    { label: 'About', href: '/about' },
    { label: 'Blog', href: '/blog' },
    { label: 'Contact', href: 'mailto:hello@speakz.io' },
    { label: 'API docs', href: '/docs' },
  ],
  Legal: [
    { label: 'Privacy policy', href: '/privacy' },
    { label: 'Terms of service', href: '/terms' },
    { label: 'Cookie policy', href: '/cookies' },
  ],
}

export default function Footer() {
  return (
    <footer className="border-t border-zinc-800/60 bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Top row */}
        <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-12 mb-16">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-violet-800 flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
                <Languages className="w-4 h-4 text-white" strokeWidth={2} />
              </div>
              <span className="font-bold text-[17px] text-zinc-50 tracking-tight">
                Speakz
              </span>
            </Link>
            <p className="text-sm text-zinc-500 leading-relaxed max-w-[24ch]">
              AI dubbing that sounds like the original speaker.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20">
              <div className="w-1.5 h-1.5 rounded-full bg-orange-400" />
              <span className="text-xs text-orange-300 font-medium">
                348 upvotes on Hacker News
              </span>
            </div>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            {Object.entries(LINKS).map(([section, items]) => (
              <div key={section}>
                <p className="text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-4">
                  {section}
                </p>
                <ul className="space-y-2.5">
                  {items.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom row */}
        <div className="pt-8 border-t border-zinc-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-xs text-zinc-600">
            &copy; 2024 Speakz Technologies Inc. All rights reserved.
          </p>
          <p className="text-xs text-zinc-700">
            Built with AI &mdash; dubbing infrastructure by Speakz.
          </p>
        </div>
      </div>
    </footer>
  )
}
