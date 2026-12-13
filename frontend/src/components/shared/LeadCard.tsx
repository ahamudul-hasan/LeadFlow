import { Ban, Clock } from 'lucide-react'
import type { Lead } from '../../types/crm'
import { ChannelBadge, PriorityBadge } from './Badges'

export interface LeadCardProps {
  lead: Lead
  onSelect?: (lead: Lead) => void
}

export function LeadCard({ lead, onSelect }: LeadCardProps) {
  return (
    <article className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-3.5 space-y-2.5 transition-colors duration-200 hover:border-[#e8822a]/50">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-medium text-white truncate bangla-prose">
            {lead.name ?? 'Unknown Contact'}
          </h3>
          <p className="text-xs text-[#9ca3af] truncate">
            {lead.interest ?? lead.intent.replace('_', ' ')}
          </p>
        </div>
        <PriorityBadge band={lead.priorityBand} score={lead.priorityScore} />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <ChannelBadge channel={lead.source} />
        {lead.doNotContact && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#f87171]/20 bg-[#f87171]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f87171]">
            <Ban className="h-3 w-3" aria-hidden="true" />
            Opted Out
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2a2a2a] text-[11px] text-[#8a8a8a]">
        <span className="inline-flex items-center gap-1 truncate">
          <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{lead.lastContactAt ? lead.lastContactAt.slice(0, 10) : 'No reply yet'}</span>
        </span>
        {onSelect && (
          <button
            type="button"
            onClick={() => onSelect(lead)}
            className="font-semibold text-[#e8822a] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a] rounded px-1"
          >
            Inspect
          </button>
        )}
      </div>
    </article>
  )
}
