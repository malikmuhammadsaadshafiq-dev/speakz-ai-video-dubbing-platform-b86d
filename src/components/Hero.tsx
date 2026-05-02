'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, TrendingUp, ArrowLeftRight } from 'lucide-react'

const CYCLING_LANGS = ['Japanese', 'Spanish', 'Korean', 'French', 'German', 'Mandarin', 'Hindi']

const FROM_LANGS: Record<string, string> = {
  Japanese: 'JA',
  Spanish: 'ES',
  Korean: 'KO',
  French: 'FR',
  German: 'DE',
  Mandarin: 'ZH',
  Hindi: 'HI',
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 100, damping: 20 },
  },
}

export default function Hero() {
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setIdx((i) => (i + 1) % CYCLING_LANGS.length)
    }, 2600)
    return () => clearInterval(id)
  }, [])

  const lang = CYCLING_LANGS[idx]

  return (
    <section className="relative min-h-[100dvh] flex items-center overflow-hidden bg-zinc-950">
      {/* Background radial gradient */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 60% at 80% 20%, rgba(91,33,182,0.14) 0%, transparent 70%)',
        }}
      />
      {/* Subtle grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-0 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-center min-h-[100dvh] md:py-28">
          {/* Left: Content */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* HN badge */}
            <motion.div variants={itemVariants} className="mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20">
                <TrendingUp className="w-3.5 h-3.5 text-orange-400" strokeWidth={2} />
                <span className="text-xs text-orange-300 font-medium">
                  348 upvotes on Hacker News
                </span>
              </div>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={itemVariants}
              className="text-4xl md:text-5xl lg:text-6xl font-bold text-zinc-50 tracking-tighter leading-none mb-5"
            >
              Watch any{' '}
              <span className="inline-block relative">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={lang}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22 }}
                    className="text-orange-400 inline-block"
                  >
                    {lang}
                  </motion.span>
                </AnimatePresence>
              </span>
              <br />
              video in your
              <br />
              language
            </motion.h1>

            {/* Subtext */}
            <motion.p
              variants={itemVariants}
              className="text-zinc-400 text-lg leading-relaxed max-w-[42ch] mb-8"
            >
              AI dubbing that sounds like the original speaker — not a robot. Upload a
              file or paste a YouTube URL.
            </motion.p>

            {/* Language pair preview */}
            <motion.div variants={itemVariants} className="mb-8">
              <div className="inline-flex items-center gap-3 bg-zinc-900/80 border border-zinc-800 rounded-2xl px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                <div className="flex items-center gap-2">
                  <div className="px-2.5 py-1 rounded-lg bg-zinc-800 text-xs font-semibold text-zinc-200">
                    {FROM_LANGS[lang]}
                  </div>
                  <span className="text-xs text-zinc-500">{lang}</span>
                </div>
                <ArrowLeftRight className="w-3.5 h-3.5 text-zinc-600" strokeWidth={1.5} />
                <div className="flex items-center gap-2">
                  <div className="px-2.5 py-1 rounded-lg bg-violet-800/70 text-xs font-semibold text-violet-200">
                    EN
                  </div>
                  <span className="text-xs text-zinc-500">English</span>
                </div>
              </div>
            </motion.div>

            {/* CTAs */}
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/upload"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-orange-500 hover:bg-orange-400 text-white font-semibold transition-all duration-200 active:scale-[0.98]"
              >
                Dub your first video
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-zinc-700 hover:border-zinc-500 text-zinc-300 font-semibold transition-all duration-200"
              >
                View demo
              </Link>
            </motion.div>

            {/* Social proof */}
            <motion.div
              variants={itemVariants}
              className="mt-10 flex items-center gap-6"
            >
              {[
                { value: '47,200+', label: 'videos dubbed' },
                { value: '12', label: 'languages' },
                { value: '3 min', label: 'avg. turnaround' },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-sm font-bold text-zinc-200">{s.value}</p>
                  <p className="text-xs text-zinc-600">{s.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right: Video mockup */}
          <div className="hidden md:flex justify-center md:justify-end">
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0, y: [0, -10, 0] }}
              transition={{
                opacity: { duration: 0.6, delay: 0.4 },
                x: { duration: 0.6, delay: 0.4 },
                y: { duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 },
              }}
              className="w-full max-w-[440px] rounded-2xl overflow-hidden bg-zinc-900 border border-white/8 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.07)]"
            >
              {/* Video thumbnail */}
              <div className="relative aspect-video bg-zinc-800 overflow-hidden">
                <img
                  src="https://picsum.photos/seed/speakz-hero-ramen/880/495"
                  alt="Video preview"
                  className="w-full h-full object-cover opacity-60"
                />
                {/* Language badge top-right */}
                <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-800/90 backdrop-blur-sm border border-violet-600/30 text-xs font-semibold text-violet-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-300 animate-pulse" />
                  Dubbed — EN
                </div>
                {/* Subtitle overlay */}
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="bg-zinc-950/90 backdrop-blur-sm border border-white/8 rounded-xl px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                    <p className="text-[11px] text-zinc-500 mb-1 font-medium uppercase tracking-wider">
                      Original — Japanese
                    </p>
                    <p className="text-sm text-zinc-400 mb-1.5 leading-snug">
                      ラーメンの作り方を一緒に学びましょう
                    </p>
                    <p className="text-sm text-zinc-100 font-medium leading-snug">
                      Let us learn how to make ramen together
                    </p>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="px-4 py-4">
                {/* Progress */}
                <div className="h-[3px] bg-zinc-800 rounded-full mb-4 overflow-hidden">
                  <motion.div
                    initial={{ width: '0%' }}
                    animate={{ width: '37%' }}
                    transition={{ duration: 1.2, delay: 1, ease: 'easeOut' }}
                    className="h-full bg-orange-500 rounded-full"
                  />
                </div>
                {/* Time + toggle */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500 font-medium">4:23 / 18:42</span>
                  <div className="flex items-center gap-1.5 bg-zinc-800 rounded-full p-1">
                    <button className="px-3 py-1 rounded-full text-xs text-zinc-500 font-medium">
                      Original
                    </button>
                    <button className="px-3 py-1 rounded-full bg-violet-800 text-xs text-white font-semibold">
                      Dubbed (EN)
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
