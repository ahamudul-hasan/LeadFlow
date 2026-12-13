import { Ban, Mail, Phone, ShieldCheck } from 'lucide-react'
import type { Lead } from '../../types/crm'
import { ScoreBreakdown } from '../rai/ScoreBreakdown'
import { ChannelBadge, LeadStatusBadge } from './Badges'

export interface CustomerDetailsPanelProps {
  lead: Lead
  onOverrideScore?: () => void
  onEditInterest?: () => void
}

export function CustomerDetailsPanel({
  lead,
  onOverrideScore,
  onEditInterest,
}: CustomerDetailsPanelProps) {
  return (
    <aside aria-label="Customer details" className="space-y-4">
      <div className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-white bangla-prose truncate">
              {lead.name ?? 'Unknown Contact'}
            </h2>
            <p className="text-xs text-[#9ca3af]">{lead.intent.replace('_', ' ')}</p>
          </div>
          <LeadStatusBadge status={lead.status} />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <ChannelBadge channel={lead.source} />
          {lead.doNotContact && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#f87171]/20 bg-[#f87171]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f87171]">
              <Ban className="h-3 w-3" aria-hidden="true" />
              Do Not Contact
            </span>
          )}
        </div>

        <dl className="space-y-2 pt-2 border-t border-[#2a2a2a] text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#8a8a8a] flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              Phone
            </dt>
            <dd className="font-medium text-white">{lead.phone ?? 'Not provided'}</dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#8a8a8a] flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Email
            </dt>
            <dd className="font-medium text-white truncate">{lead.email ?? 'Not provided'}</dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#8a8a8a]">Program Interest</dt>
            <dd className="flex items-center gap-1.5 font-medium text-white">
              <span>{lead.interest ?? 'Unspecified'}</span>
              {onEditInterest && (
                <button
                  type="button"
                  onClick={onEditInterest}
                  className="text-[#e8822a] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a] rounded"
                >
                  Edit
                </button>
              )}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-[#8a8a8a] flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-[#4ade80]" aria-hidden="true" />
              Retention
            </dt>
            <dd className="text-[#9ca3af]">Until {lead.retentionUntil}</dd>
          </div>
        </dl>
      </div>

      <ScoreBreakdown
        score={lead.priorityScore}
        band={lead.priorityBand}
        rules={lead.priorityReason}
        overridden={lead.priorityOverridden}
        overrideReason={lead.priorityOverrideReason}
        onRequestOverride={onOverrideScore}
      />
    </aside>
  )
}
