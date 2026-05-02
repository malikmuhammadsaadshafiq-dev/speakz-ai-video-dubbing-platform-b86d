'use client'

import { useState } from 'react'
import Navbar from '@/components/Navbar'
import VideoUploader from '@/components/VideoUploader'
import LanguageSelector from '@/components/LanguageSelector'
import { ArrowLeft, ArrowRight, Mic, User, AudioWaveform, Loader2, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { api } from '@/lib/api'

type VoiceStyle = 'male' | 'female' | 'preserve-original'
type Step = 1 | 2 | 3

const VOICE_OPTIONS: { id: VoiceStyle; label: string; description: string; icon: React.ElementType }[] = [
  {
    id: 'preserve-original',
    label: 'Preserve original',
    description: 'Clones the source voice — tone, pacing, and character intact.',
    icon: AudioWaveform,
  },
  {
    id: 'female',
    label: 'Female voice',
    description: 'Natural female narrator voice adapted to the content.',
    icon: User,
  },
  {
    id: 'male',
    label: 'Male voice',
    description: 'Natural male narrator voice adapted to the content.',
    icon: Mic,
  },
]

export default function UploadPage() {
  const [step, setStep] = useState<Step>(1)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [pastedUrl, setPastedUrl] = useState('')
  const [targetLanguage, setTargetLanguage] = useState('EN')
  const [voiceStyle, setVoiceStyle] = useState<VoiceStyle>('preserve-original')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const hasSource = !!uploadedFile || pastedUrl.trim().length > 0

  async function handleSubmit() {
    setSubmitting(true)
    setError('')
    try {
      await api.uploadVideo({
        file: uploadedFile || undefined,
        url: pastedUrl.trim() || undefined,
        targetLanguage,
        voiceStyle,
      })
      setSubmitted(true)
      setStep(3)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <>
      <Navbar />
      <main className="min-h-[100dvh] pt-20 pb-24 px-4">
        <div className="max-w-2xl mx-auto pt-10">
          {/* Back */}
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to dashboard
          </Link>

          {/* Step indicators */}
          <div className="flex items-center gap-3 mb-10">
            {([1, 2] as const).map((s) => (
              <div key={s} className="flex items-center gap-3">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    step >= s
                      ? 'bg-violet-800 text-white'
                      : 'bg-zinc-800 text-zinc-500'
                  }`}
                >
                  {s}
                </div>
                <span
                  className={`text-sm ${
                    step >= s ? 'text-zinc-300' : 'text-zinc-600'
                  }`}
                >
                  {s === 1 ? 'Upload video' : 'Configure dubbing'}
                </span>
                {s < 2 && <div className="w-8 h-px bg-zinc-800" />}
              </div>
            ))}
          </div>

          {/* Step 1: Upload */}
          {step === 1 && (
            <div>
              <h1 className="text-2xl font-bold text-zinc-50 tracking-tight mb-2">
                Add your video
              </h1>
              <p className="text-zinc-400 text-sm mb-8">
                Drag and drop a file, or paste a YouTube or Vimeo URL below.
              </p>

              <VideoUploader
                onFile={(f) => { setUploadedFile(f); setPastedUrl('') }}
                onUrl={(u) => { setPastedUrl(u); setUploadedFile(null) }}
                file={uploadedFile}
                url={pastedUrl}
              />

              <button
                onClick={() => setStep(2)}
                disabled={!hasSource}
                className="mt-8 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-violet-800 hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold transition-all duration-200 active:scale-[0.98]"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Step 2: Configure */}
          {step === 2 && (
            <div>
              <h1 className="text-2xl font-bold text-zinc-50 tracking-tight mb-2">
                Configure dubbing
              </h1>
              <p className="text-zinc-400 text-sm mb-10">
                Choose the target language and how the dubbed voice should sound.
              </p>

              {/* Target language */}
              <div className="mb-10">
                <label className="block text-sm font-medium text-zinc-300 mb-4">
                  Target language
                </label>
                <LanguageSelector
                  selected={targetLanguage}
                  onSelect={setTargetLanguage}
                />
              </div>

              {/* Voice style */}
              <div className="mb-10">
                <label className="block text-sm font-medium text-zinc-300 mb-4">
                  Voice style
                </label>
                <div className="space-y-3">
                  {VOICE_OPTIONS.map((opt) => {
                    const Icon = opt.icon
                    const active = voiceStyle === opt.id
                    return (
                      <button
                        key={opt.id}
                        onClick={() => setVoiceStyle(opt.id)}
                        className={`w-full flex items-start gap-4 p-4 rounded-xl border transition-all text-left ${
                          active
                            ? 'border-violet-600 bg-violet-900/20'
                            : 'border-zinc-800 bg-zinc-900/40 hover:border-zinc-700'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            active ? 'bg-violet-800' : 'bg-zinc-800'
                          }`}
                        >
                          <Icon className="w-4.5 h-4.5 text-zinc-200" strokeWidth={1.5} />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-zinc-200">{opt.label}</p>
                          <p className="text-xs text-zinc-500 mt-0.5">{opt.description}</p>
                        </div>
                        <div
                          className={`ml-auto mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            active ? 'border-violet-500' : 'border-zinc-700'
                          }`}
                        >
                          {active && (
                            <div className="w-2 h-2 rounded-full bg-violet-400" />
                          )}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {error && (
                <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 mb-6">
                  {error}
                </p>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl border border-zinc-700 text-zinc-300 text-sm font-medium hover:border-zinc-600 transition-all"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-white font-semibold transition-all duration-200 active:scale-[0.98]"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    'Start dubbing'
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Success */}
          {step === 3 && submitted && (
            <div className="text-center py-12">
              <div className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <h2 className="text-2xl font-bold text-zinc-50 tracking-tight mb-3">
                Dubbing started
              </h2>
              <p className="text-zinc-400 leading-relaxed mb-8 max-w-[36ch] mx-auto">
                Your video is in the queue. Most jobs complete in under 3 minutes.
                Check the dashboard for live progress.
              </p>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-violet-800 hover:bg-violet-700 text-white font-semibold transition-all duration-200"
              >
                Go to dashboard
              </Link>
            </div>
          )}
        </div>
      </main>
    </>
  )
}
