import { Upload, Languages, Play } from 'lucide-react'

const STEPS = [
  {
    number: '01',
    icon: Upload,
    title: 'Upload or paste a URL',
    description:
      'Drag a video file onto the upload area, or paste any YouTube, Vimeo, or direct .mp4 link. Supported formats: MP4, MOV, AVI, MKV, WebM up to 10 GB.',
    detail: 'Files never leave your account.',
  },
  {
    number: '02',
    icon: Languages,
    title: 'Pick language and voice',
    description:
      'Choose from 12 target languages. Set the voice style: male, female, or Preserve Original — which clones the source voice timbre, pacing, and emotional character.',
    detail: 'Auto-detects source language.',
  },
  {
    number: '03',
    icon: Play,
    title: 'Watch and download',
    description:
      'Most videos finish in under 3 minutes. Toggle between original and dubbed audio directly in the player, download the MP4, or grab the SRT subtitle file.',
    detail: 'Ready in minutes, not hours.',
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-28 px-4 border-t border-zinc-800/60">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-16">
          <p className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-3">
            How it works
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-zinc-50 tracking-tight">
            Three steps to a dubbed video
          </h2>
        </div>

        {/* Steps — vertical list with left number, right content */}
        <div className="space-y-0 divide-y divide-zinc-800/50">
          {STEPS.map((step, i) => {
            const Icon = step.icon
            return (
              <div
                key={step.number}
                className="grid grid-cols-1 md:grid-cols-[160px_1fr] gap-6 md:gap-16 py-10 items-start"
              >
                {/* Left: number + icon */}
                <div className="flex md:flex-col items-center md:items-start gap-4">
                  <span className="text-5xl font-bold text-zinc-800 leading-none tabular-nums select-none">
                    {step.number}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-violet-900/40 border border-violet-800/30 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-violet-400" strokeWidth={1.5} />
                  </div>
                </div>

                {/* Right: content */}
                <div className="md:max-w-lg">
                  <h3 className="text-lg font-bold text-zinc-100 tracking-tight mb-3">
                    {step.title}
                  </h3>
                  <p className="text-zinc-400 leading-relaxed mb-3">
                    {step.description}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-xs text-zinc-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-700" />
                    {step.detail}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
