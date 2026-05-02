import Link from 'next/link'
import ProgressBar from '@/components/ProgressBar'
import type { DubJob, DubStatus } from '@/lib/api'
import { Clock, CheckCircle, AlertCircle, Loader2, ListOrdered } from 'lucide-react'

interface DubJobCardProps {
  job: DubJob
}

const STATUS_META: Record<
  DubStatus,
  { label: string; color: string; bgColor: string; icon: React.ElementType }
> = {
  queued: {
    label: 'In queue',
    color: 'text-zinc-400',
    bgColor: 'bg-zinc-800/60',
    icon: ListOrdered,
  },
  transcribing: {
    label: 'Transcribing',
    color: 'text-blue-400',
    bgColor: 'bg-blue-900/20',
    icon: Loader2,
  },
  translating: {
    label: 'Translating',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-900/20',
    icon: Loader2,
  },
  synthesizing: {
    label: 'Synthesizing',
    color: 'text-violet-400',
    bgColor: 'bg-violet-900/20',
    icon: Loader2,
  },
  done: {
    label: 'Done',
    color: 'text-green-400',
    bgColor: 'bg-green-900/20',
    icon: CheckCircle,
  },
  error: {
    label: 'Failed',
    color: 'text-red-400',
    bgColor: 'bg-red-900/20',
    icon: AlertCircle,
  },
}

const isActive = (status: DubStatus) =>
  ['transcribing', 'translating', 'synthesizing'].includes(status)

export default function DubJobCard({ job }: DubJobCardProps) {
  const meta = STATUS_META[job.status]
  const StatusIcon = meta.icon
  const active = isActive(job.status)

  const card = (
    <div
      className={`group flex items-center gap-4 px-5 py-4 rounded-2xl bg-zinc-900/50 border transition-all ${
        job.status === 'done'
          ? 'border-zinc-800/60 hover:border-zinc-700 cursor-pointer'
          : 'border-zinc-800/60'
      }`}
    >
      {/* Thumbnail */}
      <div className="w-20 h-14 rounded-xl overflow-hidden bg-zinc-800 shrink-0">
        <img
          src={`https://picsum.photos/seed/${job.thumbnailSeed}/160/112`}
          alt={job.title}
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-zinc-200 truncate leading-snug mb-1">
          {job.title}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-600 mb-2">
          <span>
            {job.originalLanguage} &rarr; {job.targetLanguage}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" strokeWidth={1.5} />
            {job.duration}
          </span>
          <span>{job.createdAt}</span>
        </div>

        {/* Progress (only for active jobs) */}
        {(active || job.status === 'queued') && (
          <div className="max-w-xs">
            <ProgressBar
              progress={job.progress}
              status={job.status}
              showLabel={false}
            />
          </div>
        )}
      </div>

      {/* Status badge */}
      <div
        className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold ${meta.bgColor} ${meta.color}`}
      >
        <StatusIcon
          className={`w-3.5 h-3.5 ${active ? 'animate-spin' : ''}`}
          strokeWidth={active ? 2 : 2}
        />
        {meta.label}
        {active && job.progress > 0 && (
          <span className="tabular-nums">{job.progress}%</span>
        )}
      </div>
    </div>
  )

  if (job.status === 'done') {
    return (
      <Link href={`/watch/${job.id}`} className="block">
        {card}
      </Link>
    )
  }

  return card
}
