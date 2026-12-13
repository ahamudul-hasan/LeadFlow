import { ShieldAlert } from 'lucide-react'
import type { ChannelType, Message } from '../../types/crm'
import { RedactedText } from '../rai/RedactedText'
import { ChannelBadge } from './Badges'

export interface MessageBubbleProps {
  message: Message
  channel: ChannelType
  canRevealOriginal: boolean
}

export function MessageBubble({ message, channel, canRevealOriginal }: MessageBubbleProps) {
  const isStaff = message.senderType === 'staff'

  return (
    <article
      className={`rounded-xl border p-4 space-y-2.5 ${
        message.injectionFlagged
          ? 'border-rose-300 bg-rose-50/60'
          : isStaff
            ? 'border-indigo-200 bg-indigo-50/40'
            : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-900 capitalize">{message.senderType}</span>
          <ChannelBadge channel={channel} />
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
            {message.detectedLanguage}
          </span>
          {message.injectionFlagged && (
            <span className="inline-flex items-center gap-1 rounded-full border border-rose-300 bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-800">
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
              Injection Flagged (Untrusted Text)
            </span>
          )}
        </div>
        <time className="text-[11px] text-slate-500" dateTime={message.receivedAt}>
          {message.receivedAt.replace('T', ' ').slice(0, 16)} UTC
        </time>
      </div>

      {/* Rendered safely via React text nodes (RedactedText) — never innerHTML */}
      <RedactedText
        textRedacted={message.textRedacted}
        textOriginal={message.textOriginal}
        canRevealOriginal={canRevealOriginal}
        maskedTokens={message.piiMaskedTokens}
      />
    </article>
  )
}
