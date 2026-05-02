import Navbar from '@/components/Navbar'
import DubJobCard from '@/components/DubJobCard'
import Link from 'next/link'
import { Plus, Video } from 'lucide-react'
import type { DubJob } from '@/lib/api'

const MOCK_JOBS: DubJob[] = [
  {
    id: 'job_01',
    title: 'Jiro Dreams of Sushi — Director Commentary',
    originalLanguage: 'JA',
    targetLanguage: 'EN',
    voiceStyle: 'preserve-original',
    duration: '1:24:17',
    status: 'done',
    progress: 100,
    createdAt: '2 hours ago',
    thumbnailSeed: 'jiro-sushi-doc',
    dubbedUrl: '/watch/job_01',
    originalUrl: '/watch/job_01',
  },
  {
    id: 'job_02',
    title: 'La Misión Cósmica — Episodio 4: El Regreso',
    originalLanguage: 'ES',
    targetLanguage: 'EN',
    voiceStyle: 'female',
    duration: '44:06',
    status: 'synthesizing',
    progress: 78,
    createdAt: '18 minutes ago',
    thumbnailSeed: 'cosmic-mission-ep4',
  },
  {
    id: 'job_03',
    title: 'Les Secrets de la Cuisine Française — Vol. 2',
    originalLanguage: 'FR',
    targetLanguage: 'EN',
    voiceStyle: 'male',
    duration: '52:33',
    status: 'translating',
    progress: 45,
    createdAt: '31 minutes ago',
    thumbnailSeed: 'french-cuisine-vol2',
  },
  {
    id: 'job_04',
    title: 'Wie man ein Buch schreibt — Masterclass',
    originalLanguage: 'DE',
    targetLanguage: 'EN',
    voiceStyle: 'preserve-original',
    duration: '1:08:22',
    status: 'transcribing',
    progress: 23,
    createdAt: '47 minutes ago',
    thumbnailSeed: 'write-book-masterclass',
  },
  {
    id: 'job_05',
    title: 'KBS 다큐: 제주의 봄 — 자연 다큐멘터리',
    originalLanguage: 'KO',
    targetLanguage: 'EN',
    voiceStyle: 'female',
    duration: '58:14',
    status: 'queued',
    progress: 0,
    createdAt: 'just now',
    thumbnailSeed: 'jeju-spring-kbs',
  },
]

export default function DashboardPage() {
  const stats = {
    total: MOCK_JOBS.length,
    done: MOCK_JOBS.filter((j) => j.status === 'done').length,
    active: MOCK_JOBS.filter((j) => j.status !== 'done' && j.status !== 'queued').length,
    queued: MOCK_JOBS.filter((j) => j.status === 'queued').length,
  }

  return (
    <>
      <Navbar />
      <main className="min-h-[100dvh] pt-20 pb-24 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Header row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pt-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-zinc-50 tracking-tight">
                Your videos
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                {stats.total} total &middot; {stats.done} dubbed &middot;{' '}
                {stats.active} processing &middot; {stats.queued} queued
              </p>
            </div>
            <Link
              href="/upload"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-orange-500 hover:bg-orange-400 text-white text-sm font-semibold transition-all duration-200 active:scale-[0.98] shrink-0"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              New dubbing
            </Link>
          </div>

          {/* Stats bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {[
              { label: 'Total videos', value: stats.total },
              { label: 'Dubbed', value: stats.done },
              { label: 'Processing', value: stats.active },
              { label: 'Queued', value: stats.queued },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-zinc-900/60 border border-zinc-800 rounded-xl px-5 py-4"
              >
                <p className="text-2xl font-bold text-zinc-50 tabular-nums">{s.value}</p>
                <p className="text-xs text-zinc-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Job list */}
          {MOCK_JOBS.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-32 text-center">
              <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-5">
                <Video className="w-7 h-7 text-zinc-600" strokeWidth={1.5} />
              </div>
              <h2 className="text-lg font-semibold text-zinc-300 mb-2">No videos yet</h2>
              <p className="text-zinc-600 text-sm max-w-[30ch] mb-6">
                Upload a video or paste a YouTube URL to get started.
              </p>
              <Link
                href="/upload"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-orange-500 hover:bg-orange-400 text-white text-sm font-semibold transition-all duration-200"
              >
                <Plus className="w-4 h-4" />
                Dub your first video
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {MOCK_JOBS.map((job) => (
                <DubJobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  )
}
