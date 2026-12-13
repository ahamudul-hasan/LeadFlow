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
          ? 'border-[#f87171]/40 bg-[#f87171]/10'
          : isStaff
            ? 'border-[#e8822a]/30 bg-[#e8822a]/5'
            : 'border-[#2a2a2a] bg-[#222222]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-white capitalize">{message.senderType}</span>
          <ChannelBadge channel={channel} />
          <span className="rounded-full bg-[#2a2a2a] border border-[#3a3a3a] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gray-300">
            {message.detectedLanguage}
          </span>
          {message.injectionFlagged && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#f87171]/30 bg-[#f87171]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f87171]">
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
              Injection Flagged (Untrusted Text)
            </span>
          )}
        </div>
        <time className="text-[11px] text-[#8a8a8a]" dateTime={message.receivedAt}>
          {message.receivedAt.replace('T', ' ').slice(0, 16)} UTC
        </time>
      </div>

      <RedactedText
        textRedacted={message.textRedacted}
        textOriginal={message.textOriginal}
        canRevealOriginal={canRevealOriginal}
        maskedTokens={message.piiMaskedTokens}
      />
    </article>
  )
}
