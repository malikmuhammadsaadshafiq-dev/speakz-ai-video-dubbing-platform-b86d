'use client'

import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadCloud, FileVideo, X, Link as LinkIcon } from 'lucide-react'

interface VideoUploaderProps {
  onFile: (file: File | null) => void
  onUrl: (url: string) => void
  file: File | null
  url: string
}

const ACCEPTED_FORMATS = {
  'video/mp4': ['.mp4'],
  'video/quicktime': ['.mov'],
  'video/x-msvideo': ['.avi'],
  'video/x-matroska': ['.mkv'],
  'video/webm': ['.webm'],
}

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

export default function VideoUploader({
  onFile,
  onUrl,
  file,
  url,
}: VideoUploaderProps) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted.length > 0) onFile(accepted[0])
    },
    [onFile]
  )

  const { getRootProps, getInputProps, isDragActive, fileRejections } =
    useDropzone({
      onDrop,
      accept: ACCEPTED_FORMATS,
      maxSize: 10 * 1024 * 1024 * 1024,
      maxFiles: 1,
      disabled: !!url,
    })

  const hasRejection = fileRejections.length > 0
  const rejectionMsg =
    hasRejection && fileRejections[0].errors[0]?.code === 'file-too-large'
      ? 'File exceeds the 10 GB limit.'
      : hasRejection
      ? 'Unsupported format. Use MP4, MOV, AVI, MKV, or WebM.'
      : ''

  return (
    <div className="space-y-4">
      {/* Drop zone — hidden once a file is selected */}
      {!file && (
        <div
          {...getRootProps()}
          className={`relative flex flex-col items-center justify-center gap-4 px-6 py-14 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${
            isDragActive
              ? 'border-violet-500 bg-violet-900/10'
              : url
              ? 'border-zinc-800 bg-zinc-900/20 opacity-40 cursor-not-allowed'
              : 'border-zinc-800 bg-zinc-900/30 hover:border-zinc-600 hover:bg-zinc-900/50'
          }`}
        >
          <input {...getInputProps()} />
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
              isDragActive ? 'bg-violet-800/60' : 'bg-zinc-800'
            }`}
          >
            <UploadCloud
              className={`w-7 h-7 transition-colors ${
                isDragActive ? 'text-violet-300' : 'text-zinc-500'
              }`}
              strokeWidth={1.5}
            />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-zinc-300">
              {isDragActive ? 'Drop it here' : 'Drag a video file here'}
            </p>
            <p className="text-xs text-zinc-600 mt-1">
              MP4, MOV, AVI, MKV, WebM &mdash; up to 10 GB
            </p>
          </div>
          <span className="text-xs text-zinc-600">or click to browse files</span>
        </div>
      )}

      {/* File selected */}
      {file && (
        <div className="flex items-center gap-4 px-4 py-4 rounded-2xl bg-zinc-900 border border-zinc-800">
          <div className="w-10 h-10 rounded-xl bg-violet-900/40 border border-violet-800/30 flex items-center justify-center shrink-0">
            <FileVideo className="w-5 h-5 text-violet-400" strokeWidth={1.5} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-zinc-200 truncate">
              {file.name}
            </p>
            <p className="text-xs text-zinc-500 mt-0.5">{formatBytes(file.size)}</p>
          </div>
          <button
            onClick={() => onFile(null)}
            className="p-1.5 rounded-lg text-zinc-600 hover:text-zinc-300 hover:bg-zinc-800 transition-all"
            aria-label="Remove file"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      )}

      {hasRejection && (
        <p className="text-sm text-red-400 px-1">{rejectionMsg}</p>
      )}

      {/* Divider */}
      {!file && (
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-zinc-800" />
          <span className="text-xs text-zinc-600">or paste a URL</span>
          <div className="flex-1 h-px bg-zinc-800" />
        </div>
      )}

      {/* URL input */}
      {!file && (
        <div className="relative">
          <LinkIcon
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600"
            strokeWidth={1.5}
          />
          <input
            type="url"
            value={url}
            onChange={(e) => onUrl(e.target.value)}
            placeholder="https://youtube.com/watch?v=..."
            className="w-full pl-10 pr-10 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 text-sm placeholder-zinc-700 focus:outline-none focus:ring-2 focus:ring-violet-600 focus:border-transparent transition-all"
          />
          {url && (
            <button
              onClick={() => onUrl('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-600 hover:text-zinc-400 transition-colors"
              aria-label="Clear URL"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
