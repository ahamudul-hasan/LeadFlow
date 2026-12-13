import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'

export interface RedactedTextProps {
  textRedacted: string
  textOriginal: string | null
  canRevealOriginal: boolean
  maskedTokens?: string[]
}

export function RedactedText({
  textRedacted,
  textOriginal,
  canRevealOriginal,
  maskedTokens = [],
}: RedactedTextProps) {
  const [revealed, setRevealed] = useState(false)
  const hasOriginal = Boolean(textOriginal && canRevealOriginal)
  const displayText = revealed && hasOriginal && textOriginal ? textOriginal : textRedacted

  return (
    <div className="space-y-2">
      <p className="text-sm text-gray-200 bangla-prose whitespace-pre-wrap">{displayText}</p>

      {maskedTokens.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <span className="inline-flex items-center gap-1 text-[#9ca3af]">
            <Lock className="h-3 w-3 text-[#e8822a]" aria-hidden="true" />
            <span>AI saw masked tokens: {maskedTokens.join(', ')}</span>
          </span>

          {hasOriginal ? (
            <button
              type="button"
              onClick={() => setRevealed((prev) => !prev)}
              aria-pressed={revealed}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] text-gray-200 hover:text-white font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
            >
              {revealed ? (
                <>
                  <EyeOff className="h-3 w-3" aria-hidden="true" />
                  <span>Hide original PII</span>
                </>
              ) : (
                <>
                  <Eye className="h-3 w-3" aria-hidden="true" />
                  <span>Reveal original</span>
                </>
              )}
            </button>
          ) : (
            <span className="text-[11px] text-[#8a8a8a]">Original PII restricted</span>
          )}
        </div>
      )}
    </div>
  )
}
