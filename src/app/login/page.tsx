'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Languages, Mail, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'

type Stage = 'idle' | 'loading' | 'sent' | 'error'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [stage, setStage] = useState<Stage>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setStage('loading')
    setErrorMsg('')
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/auth/magic-link`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim() }),
        }
      )
      setStage('sent')
    } catch {
      setErrorMsg('Could not send magic link. Please try again.')
      setStage('error')
    }
  }

  return (
    <div className="min-h-[100dvh] bg-zinc-950 flex flex-col">
      {/* Top bar */}
      <div className="px-6 py-5 flex items-center justify-between border-b border-zinc-800/60">
        <Link href="/" className="flex items-center gap-2 text-zinc-400 hover:text-zinc-200 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Speakz</span>
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-violet-800 flex items-center justify-center">
            <Languages className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-zinc-100 tracking-tight">Speakz</span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm">
          {stage === 'sent' ? (
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-7 h-7 text-green-400" />
              </div>
              <h1 className="text-2xl font-bold text-zinc-50 tracking-tight mb-3">
                Check your inbox
              </h1>
              <p className="text-zinc-400 leading-relaxed mb-8">
                We sent a magic link to{' '}
                <span className="text-zinc-200 font-medium">{email}</span>.
                Click it to sign in — no password needed.
              </p>
              <button
                onClick={() => { setStage('idle'); setEmail('') }}
                className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                Use a different email
              </button>
            </div>
          ) : (
            <>
              <div className="mb-10">
                <h1 className="text-3xl font-bold text-zinc-50 tracking-tight mb-2">
                  Sign in to Speakz
                </h1>
                <p className="text-zinc-400 leading-relaxed">
                  Enter your email and we will send a magic link. No password required.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="text-sm font-medium text-zinc-300">
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      id="email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-3 bg-zinc-900 border border-zinc-700 rounded-xl text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-violet-600 focus:border-transparent transition-all"
                    />
                  </div>
                  {stage === 'error' && (
                    <div className="flex items-center gap-1.5 text-red-400 text-sm mt-1">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      {errorMsg}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={stage === 'loading' || !email.trim()}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-violet-800 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold transition-all duration-200 active:scale-[0.98]"
                >
                  {stage === 'loading' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending link...
                    </>
                  ) : (
                    'Send magic link'
                  )}
                </button>
              </form>

              <p className="mt-8 text-center text-xs text-zinc-600">
                By signing in you agree to our{' '}
                <Link href="/terms" className="text-zinc-500 hover:text-zinc-300 transition-colors">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="text-zinc-500 hover:text-zinc-300 transition-colors">
                  Privacy Policy
                </Link>
                .
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
