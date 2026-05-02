import Navbar from '@/components/Navbar'
import VideoPlayer from '@/components/VideoPlayer'
import Link from 'next/link'
import { ArrowLeft, Download, Share2, Clock } from 'lucide-react'

interface MockVideo {
  id: string
  title: string
  originalLang: string
  dubbedLang: string
  duration: string
  thumbnailSeed: string
  uploadedBy: string
  createdAt: string
}

const MOCK_LIBRARY: Record<string, MockVideo> = {
  job_01: {
    id: 'job_01',
    title: 'Jiro Dreams of Sushi — Director Commentary',
    originalLang: 'Japanese',
    dubbedLang: 'English',
    duration: '1:24:17',
    thumbnailSeed: 'jiro-sushi-doc',
    uploadedBy: 'Tomás Reverso',
    createdAt: '2 hours ago',
  },
  job_02: {
    id: 'job_02',
    title: 'La Misión Cósmica — Episodio 4',
    originalLang: 'Spanish',
    dubbedLang: 'English',
    duration: '44:06',
    thumbnailSeed: 'cosmic-mission-ep4',
    uploadedBy: 'Tomás Reverso',
    createdAt: '18 minutes ago',
  },
}

const FALLBACK_VIDEO: MockVideo = {
  id: 'default',
  title: 'Tokyo Morning Routine — Daily Vlog',
  originalLang: 'Japanese',
  dubbedLang: 'English',
  duration: '12:34',
  thumbnailSeed: 'tokyo-morning-vlog',
  uploadedBy: 'Tomás Reverso',
  createdAt: 'just now',
}

export default function WatchPage({ params }: { params: { jobId: string } }) {
  const video = MOCK_LIBRARY[params.jobId] || FALLBACK_VIDEO

  return (
    <>
      <Navbar />
      <main className="min-h-[100dvh] pt-20 pb-24 px-4">
        <div className="max-w-5xl mx-auto pt-8">
          {/* Back */}
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to dashboard
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8 items-start">
            {/* Player */}
            <div>
              <VideoPlayer video={video} />

              {/* Meta below player */}
              <div className="mt-5">
                <h1 className="text-xl md:text-2xl font-bold text-zinc-50 tracking-tight leading-snug mb-2">
                  {video.title}
                </h1>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-500">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {video.duration}
                  </span>
                  <span>
                    {video.originalLang} &rarr; {video.dubbedLang}
                  </span>
                  <span>Uploaded {video.createdAt}</span>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-3">
              {/* Download */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-zinc-300 mb-4">Download</h3>
                <div className="space-y-2">
                  <a
                    href="#"
                    className="flex items-center justify-between px-4 py-3 rounded-xl bg-zinc-800/60 hover:bg-zinc-800 transition-colors group"
                  >
                    <div>
                      <p className="text-sm font-medium text-zinc-200">Dubbed video</p>
                      <p className="text-xs text-zinc-500 mt-0.5">MP4 &middot; {video.dubbedLang}</p>
                    </div>
                    <Download
                      className="w-4 h-4 text-zinc-500 group-hover:text-orange-400 transition-colors"
                      strokeWidth={1.5}
                    />
                  </a>
                  <a
                    href="#"
                    className="flex items-center justify-between px-4 py-3 rounded-xl bg-zinc-800/60 hover:bg-zinc-800 transition-colors group"
                  >
                    <div>
                      <p className="text-sm font-medium text-zinc-200">Subtitle file</p>
                      <p className="text-xs text-zinc-500 mt-0.5">SRT &middot; {video.dubbedLang}</p>
                    </div>
                    <Download
                      className="w-4 h-4 text-zinc-500 group-hover:text-orange-400 transition-colors"
                      strokeWidth={1.5}
                    />
                  </a>
                  <a
                    href="#"
                    className="flex items-center justify-between px-4 py-3 rounded-xl bg-zinc-800/60 hover:bg-zinc-800 transition-colors group"
                  >
                    <div>
                      <p className="text-sm font-medium text-zinc-200">Original video</p>
                      <p className="text-xs text-zinc-500 mt-0.5">MP4 &middot; {video.originalLang}</p>
                    </div>
                    <Download
                      className="w-4 h-4 text-zinc-500 group-hover:text-orange-400 transition-colors"
                      strokeWidth={1.5}
                    />
                  </a>
                </div>
              </div>

              {/* Share */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-zinc-300 mb-3">Share</h3>
                <button className="w-full flex items-center gap-2 px-4 py-3 rounded-xl border border-zinc-700 hover:border-zinc-600 text-sm text-zinc-400 hover:text-zinc-200 transition-all">
                  <Share2 className="w-4 h-4" strokeWidth={1.5} />
                  Copy shareable link
                </button>
              </div>

              {/* Language info */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-zinc-300 mb-3">Details</h3>
                <dl className="space-y-2.5">
                  {[
                    { label: 'Source language', value: video.originalLang },
                    { label: 'Dubbed into', value: video.dubbedLang },
                    { label: 'Duration', value: video.duration },
                    { label: 'Uploaded by', value: video.uploadedBy },
                  ].map((d) => (
                    <div key={d.label} className="flex justify-between">
                      <dt className="text-xs text-zinc-600">{d.label}</dt>
                      <dd className="text-xs text-zinc-400">{d.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
