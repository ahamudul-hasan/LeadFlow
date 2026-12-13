import { Ban, CheckCircle2, Clock } from 'lucide-react'
import { AIBadge } from '../components/rai'
import { ChannelBadge, EmptyState, PageHeader } from '../components/shared'
import type { FollowUp, Lead } from '../types/crm'

export interface FollowUpsPageProps {
  followUps: FollowUp[]
  leads: Lead[]
  onComplete: (followUpId: string) => void
  onSnooze: (followUpId: string) => void
}

export function FollowUpsPage({
  followUps,
  leads,
  onComplete,
  onSnooze,
}: FollowUpsPageProps) {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Follow-up Centre (48h SLA)"
        subtitle="Separates unanswered leads from quiet customers, enforces attempt caps, and blocks opted-out contacts."
      />

      {followUps.length === 0 ? (
        <EmptyState title="No follow-ups due" description="All 48-hour follow-ups are up to date." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {followUps.map((fu) => {
            const lead = leads.find((l) => l.id === fu.leadId)
            const isBlocked = fu.status === 'blocked_opt_out' || lead?.doNotContact
            const isDone = fu.status === 'completed'

            return (
              <article
                key={fu.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900 bangla-prose">
                        {lead?.name ?? 'Unknown Lead'}
                      </h2>
                      <p className="text-xs text-slate-500">
                        {fu.followUpCategory === 'we_never_replied'
                          ? 'Category: We have not replied yet'
                          : 'Category: Customer has not responded'}
                      </p>
                    </div>
                    {lead && <ChannelBadge channel={lead.source} />}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                      Attempt {fu.attemptNumber}/{fu.maxAttempts}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700 capitalize">
                      Status: {fu.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700">{fu.reason}</p>

                  {isBlocked ? (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800 flex items-center gap-2">
                      <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Blocked by do_not_contact opt-out rule. Never message this lead.</span>
                    </div>
                  ) : fu.suggestedDraft ? (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5">
                      <AIBadge label="Suggested Follow-up (Requires Approval)" compact />
                      <p className="text-xs text-slate-800 bangla-prose">{fu.suggestedDraft}</p>
                    </div>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={Boolean(isBlocked || isDone)}
                    onClick={() => onSnooze(fu.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Snooze 24h
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(isBlocked || isDone)}
                    onClick={() => onComplete(fu.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {isDone ? 'Completed' : 'Mark Complete'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
