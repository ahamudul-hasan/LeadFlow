import { CheckCircle2 } from 'lucide-react'
import { AIBadge } from '../components/rai'
import { PageHeader } from '../components/shared'
import type { WeeklyReportSummary } from '../types/crm'

export interface ReportsPageProps {
  report: WeeklyReportSummary
}

export function ReportsPage({ report }: ReportsPageProps) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Weekly Reports"
        subtitle={`Verified metrics for ${report.weekLabel}. AI explains SQL numbers and never invents figures.`}
      />

      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AIBadge label="AI Weekly Summary" />
            {report.verifiedAgainstSql && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Every number verified against SQL
              </span>
            )}
          </div>
          <span className="text-xs text-slate-500">
            Median response: {report.medianResponseMinutes} mins
          </span>
        </div>
        <p className="text-sm text-slate-800 leading-relaxed">{report.aiNarrative}</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Enquiries by Channel</h2>
          <ul className="space-y-2 text-sm">
            {report.enquiriesByChannel.map((item) => (
              <li key={item.channel} className="flex justify-between text-slate-700">
                <span>{item.channel}</span>
                <span className="font-semibold tabular-nums text-slate-900">{item.count}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Leads by Stage</h2>
          <ul className="space-y-2 text-sm">
            {report.leadsByStage.map((item) => (
              <li key={item.status} className="flex justify-between text-slate-700">
                <span>{item.status}</span>
                <span className="font-semibold tabular-nums text-slate-900">{item.count}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Follow-up Execution</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-600">Completed this week</dt>
              <dd className="font-semibold tabular-nums text-emerald-700">
                {report.followUpsCompleted}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-600">Overdue (&gt;48h)</dt>
              <dd className="font-semibold tabular-nums text-rose-700">
                {report.followUpsOverdue}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  )
}
