import { CalendarClock, CheckCircle2, Inbox, Sparkles, UserPlus } from 'lucide-react'
import { StatCard, StatCardSkeleton } from '../components/layout/StatCard'
import { LeadStatusBadge, PageHeader, PriorityBadge } from '../components/shared'
import type { AuditLog, FollowUp, Lead } from '../types/crm'
import type { StatCardData } from '../types/layout'

export interface DashboardPageProps {
  leads: Lead[]
  followUps: FollowUp[]
  auditLogs: AuditLog[]
  isLoading: boolean
  onToggleLoading: () => void
  onOpenInbox: () => void
}

const WEEKLY_BARS = [
  { day: 'Sat', count: 14 },
  { day: 'Sun', count: 19 },
  { day: 'Mon', count: 26 },
  { day: 'Tue', count: 22 },
  { day: 'Wed', count: 31 },
  { day: 'Thu', count: 24 },
  { day: 'Fri', count: 12 },
]

export function DashboardPage({
  leads,
  followUps,
  auditLogs,
  isLoading,
  onToggleLoading,
  onOpenInbox,
}: DashboardPageProps) {
  const newCount = leads.filter((l) => l.status === 'New').length
  const interestedCount = leads.filter((l) => l.status === 'Interested').length
  const paidCount = leads.filter((l) => l.status === 'Paid').length
  const dueFollowUpsCount = followUps.filter((f) => f.status === 'due').length
  const highPriorityLeads = leads.filter((l) => l.priorityBand === 'high').slice(0, 4)

  const stats: StatCardData[] = [
    {
      id: 'total-enquiries',
      label: 'Total Enquiries',
      value: String(leads.length),
      changeLabel: `${newCount} new waiting`,
      trend: 'up',
      icon: Inbox,
    },
    {
      id: 'interested-leads',
      label: 'Interested Leads',
      value: String(interestedCount),
      changeLabel: 'Active sales queue',
      trend: 'up',
      icon: Sparkles,
    },
    {
      id: 'paid-customers',
      label: 'Paid Customers',
      value: String(paidCount),
      changeLabel: `${Math.round((paidCount / Math.max(leads.length, 1)) * 100)}% of total`,
      trend: 'neutral',
      icon: CheckCircle2,
    },
    {
      id: 'follow-ups-due',
      label: 'Follow-ups Due',
      value: String(dueFollowUpsCount),
      changeLabel: '48h SLA queue',
      trend: dueFollowUpsCount > 0 ? 'down' : 'neutral',
      icon: CalendarClock,
    },
  ]

  const maxBar = Math.max(...WEEKLY_BARS.map((b) => b.count), 1)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle="Overview of multichannel enquiries, priority leads, follow-ups, and recent human decisions."
        actions={
          <>
            <button
              type="button"
              onClick={onToggleLoading}
              aria-pressed={isLoading}
              className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              {isLoading ? 'Show Loaded Cards' : 'Preview Skeletons'}
            </button>
            <button
              type="button"
              onClick={onOpenInbox}
              className="px-3.5 py-2 rounded-lg bg-indigo-600 text-xs font-medium text-white hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2"
            >
              Review Inbox Queue
            </button>
          </>
        }
      />

      {/* Responsive 4-column -> 2-column -> 1-column zero-shift stat grid */}
      <section aria-label="Key CRM metrics">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoading
            ? stats.map((stat) => (
                <StatCardSkeleton key={stat.id} label={`Loading ${stat.label}`} />
              ))
            : stats.map((stat) => <StatCard key={stat.id} stat={stat} />)}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Enquiry Chart */}
        <section
          aria-label="Weekly enquiry trend"
          className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Weekly Enquiries</h2>
              <p className="text-xs text-slate-500">Enquiries across WhatsApp, Messenger, Website &amp; Phone</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              {newCount} New
            </span>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 sm:gap-4 pt-4">
            {WEEKLY_BARS.map((bar) => (
              <div key={bar.day} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-xs font-semibold text-slate-700 tabular-nums">
                  {bar.count}
                </span>
                <div className="w-full max-w-[40px] bg-slate-100 rounded-t-lg h-32 flex items-end overflow-hidden">
                  <div
                    className="w-full bg-indigo-600 rounded-t-lg transition-all"
                    style={{ height: `${Math.round((bar.count / maxBar) * 100)}%` }}
                  />
                </div>
                <span className="text-xs text-slate-500">{bar.day}</span>
              </div>
            ))}
          </div>
        </section>

        {/* High-Priority Leads */}
        <section
          aria-label="High-priority leads"
          className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
        >
          <h2 className="text-base font-semibold text-slate-900">High-Priority Leads</h2>
          <ul className="space-y-2.5">
            {highPriorityLeads.map((lead) => (
              <li
                key={lead.id}
                className="rounded-lg border border-slate-100 bg-slate-50 p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate bangla-prose">
                    {lead.name ?? 'Unknown Contact'}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {lead.interest ?? lead.source}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <PriorityBadge band={lead.priorityBand} score={lead.priorityScore} />
                  <LeadStatusBadge status={lead.status} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Recent Activity */}
      <section
        aria-label="Recent activity"
        className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
      >
        <h2 className="text-base font-semibold text-slate-900">Recent Audit Activity</h2>
        <ul className="divide-y divide-slate-100">
          {auditLogs.slice(0, 5).map((log) => (
            <li key={log.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <span className="font-semibold text-slate-900">{log.actorName}</span>{' '}
                <span className="text-slate-600">{log.details}</span>
              </div>
              <time className="text-slate-400 shrink-0" dateTime={log.createdAt}>
                {log.createdAt.slice(0, 10)}
              </time>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
