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
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900 bangla-prose truncate">
              {lead.name ?? 'Unknown Contact'}
            </h2>
            <p className="text-xs text-slate-500">{lead.intent.replace('_', ' ')}</p>
          </div>
          <LeadStatusBadge status={lead.status} />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <ChannelBadge channel={lead.source} />
          {lead.doNotContact && (
            <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
              <Ban className="h-3 w-3" aria-hidden="true" />
              Do Not Contact
            </span>
          )}
        </div>

        <dl className="space-y-2 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500 flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              Phone
            </dt>
            <dd className="font-medium text-slate-900">{lead.phone ?? 'Not provided'}</dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500 flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Email
            </dt>
            <dd className="font-medium text-slate-900 truncate">{lead.email ?? 'Not provided'}</dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500">Program Interest</dt>
            <dd className="flex items-center gap-1.5 font-medium text-slate-900">
              <span>{lead.interest ?? 'Unspecified'}</span>
              {onEditInterest && (
                <button
                  type="button"
                  onClick={onEditInterest}
                  className="text-indigo-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded"
                >
                  Edit
                </button>
              )}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-500 flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              Retention
            </dt>
            <dd className="text-slate-700">Until {lead.retentionUntil}</dd>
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
