'use client'

const LANGUAGES = [
  { code: 'EN', name: 'English', region: 'Global' },
  { code: 'ES', name: 'Spanish', region: 'Americas / Spain' },
  { code: 'FR', name: 'French', region: 'France / Africa' },
  { code: 'DE', name: 'German', region: 'Germany / Austria' },
  { code: 'IT', name: 'Italian', region: 'Italy' },
  { code: 'PT', name: 'Portuguese', region: 'Brazil / Portugal' },
  { code: 'JA', name: 'Japanese', region: 'Japan' },
  { code: 'KO', name: 'Korean', region: 'South Korea' },
  { code: 'ZH', name: 'Mandarin', region: 'China / Taiwan' },
  { code: 'HI', name: 'Hindi', region: 'India' },
  { code: 'AR', name: 'Arabic', region: 'MENA' },
  { code: 'RU', name: 'Russian', region: 'Russia / CIS' },
]

interface LanguageSelectorProps {
  selected?: string
  onSelect?: (code: string) => void
  preview?: boolean
}

export default function LanguageSelector({
  selected,
  onSelect,
  preview = false,
}: LanguageSelectorProps) {
  if (preview) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {LANGUAGES.map((lang) => (
          <div
            key={lang.code}
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-zinc-900/60 border border-zinc-800/60"
          >
            <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-zinc-300 tracking-wider">
                {lang.code}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-zinc-200 truncate">{lang.name}</p>
              <p className="text-[11px] text-zinc-600 truncate">{lang.region}</p>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
      {LANGUAGES.map((lang) => {
        const active = selected === lang.code
        return (
          <button
            key={lang.code}
            onClick={() => onSelect?.(lang.code)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all duration-150 ${
              active
                ? 'border-violet-600 bg-violet-900/25 ring-1 ring-violet-600/30'
                : 'border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900/60'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                active ? 'bg-violet-800' : 'bg-zinc-800'
              }`}
            >
              <span
                className={`text-xs font-bold tracking-wider transition-colors ${
                  active ? 'text-white' : 'text-zinc-400'
                }`}
              >
                {lang.code}
              </span>
            </div>
            <div className="min-w-0">
              <p
                className={`text-sm font-medium truncate transition-colors ${
                  active ? 'text-violet-200' : 'text-zinc-300'
                }`}
              >
                {lang.name}
              </p>
              <p className="text-[11px] text-zinc-600 truncate">{lang.region}</p>
            </div>
            {active && (
              <div className="ml-auto shrink-0 w-4 h-4 rounded-full bg-violet-600 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}
