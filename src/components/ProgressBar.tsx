import type { DubStatus } from '@/lib/api'

interface ProgressBarProps {
  progress: number
  status: DubStatus
  showLabel?: boolean
}

const STATUS_COLORS: Record<DubStatus, string> = {
  queued: 'bg-zinc-600',
  transcribing: 'bg-blue-500',
  translating: 'bg-yellow-500',
  synthesizing: 'bg-violet-500',
  done: 'bg-green-500',
  error: 'bg-red-500',
}

const STATUS_LABELS: Record<DubStatus, string> = {
  queued: 'In queue',
  transcribing: 'Transcribing audio',
  translating: 'Translating text',
  synthesizing: 'Synthesizing voice',
  done: 'Done',
  error: 'Failed',
}

export default function ProgressBar({
  progress,
  status,
  showLabel = false,
}: ProgressBarProps) {
  const barColor = STATUS_COLORS[status]
  const label = STATUS_LABELS[status]
  const clampedProgress = Math.min(100, Math.max(0, progress))

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-zinc-500">{label}</span>
          {status !== 'done' && status !== 'queued' && (
            <span className="text-xs tabular-nums text-zinc-500">{clampedProgress}%</span>
          )}
        </div>
      )}
      <div className="h-1 w-full bg-zinc-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor} ${
            status === 'queued' ? 'w-0' : ''
          }`}
          style={{ width: status === 'queued' ? '0%' : `${clampedProgress}%` }}
        />
      </div>
    </div>
  )
}
