const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(error.detail || 'Request failed')
  }
  return res.json()
}

export type DubStatus =
  | 'queued'
  | 'transcribing'
  | 'translating'
  | 'synthesizing'
  | 'done'
  | 'error'

export interface DubJob {
  id: string
  title: string
  originalLanguage: string
  targetLanguage: string
  voiceStyle: 'male' | 'female' | 'preserve-original'
  duration: string
  status: DubStatus
  progress: number
  createdAt: string
  thumbnailSeed: string
  dubbedUrl?: string
  originalUrl?: string
}

export interface UploadPayload {
  file?: File
  url?: string
  targetLanguage: string
  voiceStyle: 'male' | 'female' | 'preserve-original'
}

export const api = {
  sendMagicLink: (email: string) =>
    request('/auth/magic-link', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  getJobs: () => request<DubJob[]>('/jobs'),

  getJob: (id: string) => request<DubJob>(`/jobs/${id}`),

  uploadVideo: (payload: UploadPayload) => {
    const form = new FormData()
    if (payload.file) form.append('file', payload.file)
    if (payload.url) form.append('url', payload.url)
    form.append('target_language', payload.targetLanguage)
    form.append('voice_style', payload.voiceStyle)
    return request<DubJob>('/jobs', {
      method: 'POST',
      body: form,
      headers: {},
    })
  },
}
