import { Lock, ShieldAlert } from 'lucide-react'
import { StatCard } from '../components/layout/StatCard'
import { DataTable, PageHeader } from '../components/shared'
import type { DataTableColumn } from '../components/shared'
import type { AIQualityMetrics, LanguageQualityMetric, UserRole } from '../types/crm'
import type { StatCardData } from '../types/layout'

export interface AIQualityPageProps {
  userRole: UserRole
  metrics: AIQualityMetrics
}

export function AIQualityPage({ userRole, metrics }: AIQualityPageProps) {
  if (userRole !== 'admin') {
    return (
      <div className="space-y-5">
        <PageHeader
          title="AI Quality & Fairness (Admin Only)"
          subtitle="Restricted to Admin reviewers under RBAC policy."
        />
        <div className="rounded-xl border border-[#fbbf24]/30 bg-[#fbbf24]/10 p-6 flex items-start gap-3">
          <Lock className="h-5 w-5 text-[#fbbf24] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#fbbf24]">Admin role required</p>
            <p className="text-xs text-gray-200">
              Switch to the Admin demo user in the top header or login screen to inspect per-language fairness and override metrics.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const summaryStats: StatCardData[] = [
    {
      id: 'override-rate',
      label: 'Override Rate',
      value: `${metrics.overallOverrideRatePct}%`,
      changeLabel: 'Across all AI tasks',
      trend: 'neutral',
      sparkline: [36, 44, 52, 60, 58],
      icon: ShieldAlert,
    },
    {
      id: 'abstention-rate',
      label: 'Abstention Rate',
      value: `${metrics.overallAbstentionRatePct}%`,
      changeLabel: 'Routed to staff safely',
      trend: 'up',
      sparkline: [40, 55, 62, 70, 74],
      icon: ShieldAlert,
    },
    {
      id: 'correction-rate',
      label: 'Correction Rate',
      value: `${metrics.overallCorrectionRatePct}%`,
      changeLabel: 'Logged via feedback',
      trend: 'neutral',
      sparkline: [65, 58, 52, 46, 42],
      icon: ShieldAlert,
    },
    {
      id: 'flagged-injections',
      label: 'Injections Blocked',
      value: String(metrics.flaggedInjectionCount),
      changeLabel: '0 unauthorized actions',
      trend: 'up',
      sparkline: [30, 35, 50, 70, 90],
      icon: ShieldAlert,
    },
  ]

  const langColumns: DataTableColumn<LanguageQualityMetric>[] = [
    { key: 'lang', header: 'Language', render: (r) => <span className="font-semibold text-white">{r.language}</span> },
    { key: 'acc', header: 'Accuracy', render: (r) => <span className="tabular-nums text-[#4ade80] font-semibold">{r.accuracyPct}%</span> },
    { key: 'edit', header: 'Staff Edit Rate', render: (r) => <span className="tabular-nums text-gray-200">{r.editRatePct}%</span> },
    { key: 'abs', header: 'Abstention Rate', render: (r) => <span className="tabular-nums text-[#fbbf24]">{r.abstentionRatePct}%</span> },
    { key: 'runs', header: 'Total Runs', render: (r) => <span className="tabular-nums text-white">{r.totalRuns}</span> },
  ]

  const mainAccuracies = metrics.byLanguage
    .filter((l) => l.language === 'Bangla' || l.language === 'Banglish' || l.language === 'English')
    .map((l) => l.accuracyPct)
  const languageGap = Math.max(...mainAccuracies) - Math.min(...mainAccuracies)

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Quality & Fairness Monitor"
        subtitle="Admin view tracking per-language accuracy, staff edit rates, abstentions, and Gate 0 fairness gaps (mock metrics)."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {summaryStats.map((stat) => (
          <StatCard key={stat.id} stat={stat} />
        ))}
      </div>

      <div
        className={`rounded-xl border p-4 text-xs ${
          languageGap <= 5
            ? 'border-[#4ade80]/25 bg-[#4ade80]/10 text-[#4ade80]'
            : 'border-[#fbbf24]/25 bg-[#fbbf24]/10 text-[#fbbf24]'
        }`}
      >
        <strong>Gate 0 Fairness Check (Bangla / Banglish / English gap):</strong>{' '}
        Current gap is <strong>{languageGap.toFixed(1)} percentage points</strong> (Target: ≤ 5.0 points).
      </div>

      <DataTable
        columns={langColumns}
        rows={metrics.byLanguage}
        getRowKey={(r) => r.language}
        caption="AI quality metrics by language"
      />

      <section className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-5 space-y-3">
        <h2 className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a]">
          Top Error Categories
        </h2>
        <ul className="space-y-2 text-sm">
          {metrics.topErrorCategories.map((cat) => (
            <li key={cat.reasonCode} className="flex items-center justify-between text-[#9ca3af]">
              <span>{cat.label}</span>
              <span className="font-semibold tabular-nums text-white">{cat.count}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
