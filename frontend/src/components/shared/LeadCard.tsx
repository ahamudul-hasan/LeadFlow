import { Ban, Clock } from 'lucide-react'
import type { Lead } from '../../types/crm'
import { ChannelBadge, PriorityBadge } from './Badges'

export interface LeadCardProps {
  lead: Lead
  onSelect?: (lead: Lead) => void
}

export function LeadCard({ lead, onSelect }: LeadCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-2.5 hover:border-indigo-300 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 truncate bangla-prose">
            {lead.name ?? 'Unknown Contact'}
          </h3>
          <p className="text-xs text-slate-600 truncate">
            {lead.interest ?? lead.intent.replace('_', ' ')}
          </p>
        </div>
        <PriorityBadge band={lead.priorityBand} score={lead.priorityScore} />
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <ChannelBadge channel={lead.source} />
        {lead.doNotContact && (
          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700">
            <Ban className="h-3 w-3" aria-hidden="true" />
            Opted Out
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1 truncate">
          <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{lead.lastContactAt ? lead.lastContactAt.slice(0, 10) : 'No reply yet'}</span>
        </span>
        {onSelect && (
          <button
            type="button"
            onClick={() => onSelect(lead)}
            className="font-medium text-indigo-600 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded px-1"
          >
            Inspect
          </button>
        )}
      </div>
    </article>
  )
}
