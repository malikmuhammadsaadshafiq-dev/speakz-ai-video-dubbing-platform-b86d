'use client'

import { useState } from 'react'
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Subtitles,
} from 'lucide-react'

interface VideoData {
  id: string
  title: string
  originalLang: string
  dubbedLang: string
  duration: string
  thumbnailSeed: string
}

interface VideoPlayerProps {
  video: VideoData
}

type AudioTrack = 'original' | 'dubbed'

export default function VideoPlayer({ video }: VideoPlayerProps) {
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [track, setTrack] = useState<AudioTrack>('dubbed')
  const [subtitlesOn, setSubtitlesOn] = useState(true)
  const [progress] = useState(37)

  const MOCK_SUBTITLE =
    track === 'original'
      ? { lang: video.originalLang, text: 'ラーメンの作り方を一緒に学びましょう' }
      : { lang: video.dubbedLang, text: 'Let us learn how to make ramen together' }

  return (
    <div className="rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800/60 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5)]">
      {/* Video area */}
      <div className="relative aspect-video bg-zinc-800 overflow-hidden group">
        <img
          src={`https://picsum.photos/seed/${video.thumbnailSeed}/1280/720`}
          alt={video.title}
          className="w-full h-full object-cover opacity-70"
        />

        {/* Play overlay */}
        <div
          className={`absolute inset-0 flex items-center justify-center transition-opacity ${
            playing ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
          }`}
        >
          <button
            onClick={() => setPlaying((v) => !v)}
            className="w-16 h-16 rounded-full bg-zinc-950/70 backdrop-blur-sm border border-white/10 flex items-center justify-center hover:bg-zinc-950/90 transition-all active:scale-95 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
          >
            {playing ? (
              <Pause className="w-7 h-7 text-white" strokeWidth={1.5} />
            ) : (
              <Play className="w-7 h-7 text-white ml-1" strokeWidth={1.5} />
            )}
          </button>
        </div>

        {/* Track badge */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-950/80 backdrop-blur-sm border border-white/10 text-xs font-semibold text-zinc-300">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              track === 'dubbed' ? 'bg-violet-400 animate-pulse' : 'bg-zinc-500'
            }`}
          />
          {track === 'dubbed'
            ? `Dubbed — ${video.dubbedLang}`
            : `Original — ${video.originalLang}`}
        </div>

        {/* Subtitles overlay */}
        {subtitlesOn && (
          <div className="absolute bottom-4 left-4 right-4">
            <div className="bg-zinc-950/90 backdrop-blur-sm border border-white/10 rounded-xl px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] max-w-lg mx-auto text-center">
              <p className="text-xs text-zinc-500 mb-1.5 font-medium uppercase tracking-wider">
                {MOCK_SUBTITLE.lang}
              </p>
              <p className="text-sm md:text-base text-zinc-100 leading-snug font-medium">
                {MOCK_SUBTITLE.text}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Controls bar */}
      <div className="px-5 pt-4 pb-5 bg-zinc-900">
        {/* Progress scrubber */}
        <div className="relative h-1.5 bg-zinc-800 rounded-full mb-4 cursor-pointer group/bar">
          <div
            className="h-full bg-orange-500 rounded-full relative"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-md opacity-0 group-hover/bar:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Controls row */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setPlaying((v) => !v)}
            className="text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            {playing ? (
              <Pause className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Play className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>

          <button
            onClick={() => setMuted((v) => !v)}
            className="text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            {muted ? (
              <VolumeX className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Volume2 className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>

          <span className="text-xs text-zinc-500 tabular-nums">
            4:23 / {video.duration}
          </span>

          <div className="flex-1" />

          <button
            onClick={() => setSubtitlesOn((v) => !v)}
            className={`transition-colors ${
              subtitlesOn
                ? 'text-violet-400'
                : 'text-zinc-600 hover:text-zinc-400'
            }`}
            title="Toggle subtitles"
          >
            <Subtitles className="w-5 h-5" strokeWidth={1.5} />
          </button>

          {/* Audio track toggle */}
          <div className="flex items-center gap-1 bg-zinc-800 rounded-full p-1">
            <button
              onClick={() => setTrack('original')}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                track === 'original'
                  ? 'bg-zinc-600 text-zinc-100'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Original
            </button>
            <button
              onClick={() => setTrack('dubbed')}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                track === 'dubbed'
                  ? 'bg-violet-800 text-white'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Dubbed
            </button>
          </div>

          <button className="text-zinc-400 hover:text-zinc-100 transition-colors">
            <Maximize2 className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  )
}
