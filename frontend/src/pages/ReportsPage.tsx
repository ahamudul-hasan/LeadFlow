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

      <section className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AIBadge label="AI Weekly Summary" />
            {report.verifiedAgainstSql && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#4ade80]/20 bg-[#4ade80]/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#4ade80]">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Every number verified against SQL
              </span>
            )}
          </div>
          <span className="text-xs text-[#9ca3af]">
            Median response: {report.medianResponseMinutes} mins
          </span>
        </div>
        <p className="text-sm text-gray-200 leading-relaxed">{report.aiNarrative}</p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <section className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-5 space-y-3">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a]">
            Enquiries by Channel
          </h2>
          <ul className="space-y-2 text-sm">
            {report.enquiriesByChannel.map((item) => (
              <li key={item.channel} className="flex justify-between text-[#9ca3af]">
                <span>{item.channel}</span>
                <span className="font-semibold tabular-nums text-white">{item.count}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-5 space-y-3">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a]">
            Leads by Stage
          </h2>
          <ul className="space-y-2 text-sm">
            {report.leadsByStage.map((item) => (
              <li key={item.status} className="flex justify-between text-[#9ca3af]">
                <span>{item.status}</span>
                <span className="font-semibold tabular-nums text-white">{item.count}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-5 space-y-3">
          <h2 className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a]">
            Follow-up Execution
          </h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#9ca3af]">Completed this week</dt>
              <dd className="font-semibold tabular-nums text-[#4ade80]">
                {report.followUpsCompleted}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#9ca3af]">Overdue (&gt;48h)</dt>
              <dd className="font-semibold tabular-nums text-[#f87171]">
                {report.followUpsOverdue}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  )
}
