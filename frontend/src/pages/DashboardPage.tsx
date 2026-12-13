import { useState } from 'react'
import {
  CalendarClock,
  CheckCircle2,
  Inbox,
  MoreHorizontal,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react'
import { AIInsightBar } from '../components/layout/AIInsightBar'
import { StatCard, StatCardSkeleton } from '../components/layout/StatCard'
import { LeadStatusBadge, PageHeader } from '../components/shared'
import type { NewLeadInput } from '../hooks/useCrmMockStore'
import type { ChannelType, FollowUp, Lead } from '../types/crm'
import type { StatCardData } from '../types/layout'

export interface DashboardPageProps {
  leads: Lead[]
  followUps: FollowUp[]
  isLoading: boolean
  onToggleLoading: () => void
  onOpenInbox: () => void
  onOpenAIQuality: () => void
  onAddLead: (input: NewLeadInput) => void
}

const MONTHLY_TREND = [
  { label: 'Jul', enquiries: 68, qualified: 34, isCurrent: false },
  { label: 'Aug', enquiries: 82, qualified: 44, isCurrent: false },
  { label: 'Sep', enquiries: 74, qualified: 39, isCurrent: false },
  { label: 'Oct', enquiries: 96, qualified: 58, isCurrent: false },
  { label: 'Nov', enquiries: 118, qualified: 72, isCurrent: true },
  { label: 'Dec', enquiries: 90, qualified: 51, isCurrent: false },
]

const LANGUAGE_FREQUENCY = [
  { label: 'Bangla', count: 40, opacityClass: 'bg-[#e8822a]' },
  { label: 'Banglish', count: 38, opacityClass: 'bg-[#e8822a]/80' },
  { label: 'English', count: 42, opacityClass: 'bg-[#e8822a]/60' },
  { label: 'Mixed', count: 16, opacityClass: 'bg-[#e8822a]/35' },
]

const PROGRAM_VALUE_MAP: Record<string, { unitPrice: string; total: string }> = {
  '3-day AI Bootcamp': { unitPrice: '৳4,500', total: '৳4,500' },
  'AI Fellowship': { unitPrice: '৳18,000', total: '৳18,000' },
  'Corporate AI Training (40 staff)': { unitPrice: '৳3,500', total: '৳140,000' },
}

export function DashboardPage({
  leads,
  followUps,
  isLoading,
  onToggleLoading,
  onOpenInbox,
  onOpenAIQuality,
  onAddLead,
}: DashboardPageProps) {
  const [tableSearch, setTableSearch] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [hoveredMonth, setHoveredMonth] = useState<string>('Nov')
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const [quickName, setQuickName] = useState('')
  const [quickInterest, setQuickInterest] = useState('3-day AI Bootcamp')
  const [quickSource, setQuickSource] = useState<ChannelType>('WhatsApp')

  const newCount = leads.filter((l) => l.status === 'New').length
  const interestedCount = leads.filter((l) => l.status === 'Interested').length
  const paidCount = leads.filter((l) => l.status === 'Paid').length
  const dueFollowUpsCount = followUps.filter((f) => f.status === 'due').length

  const stats: StatCardData[] = [
    {
      id: 'total-enquiries',
      label: 'Total Enquiries',
      value: String(leads.length),
      changeLabel: `+${newCount} new waiting`,
      trend: 'up',
      sparkline: [38, 52, 64, 78, 92],
      icon: Inbox,
    },
    {
      id: 'interested-leads',
      label: 'Interested Leads',
      value: String(interestedCount),
      changeLabel: '+14.2% vs last week',
      trend: 'up',
      sparkline: [42, 48, 60, 74, 88],
      icon: Sparkles,
    },
    {
      id: 'paid-customers',
      label: 'Paid Conversions',
      value: String(paidCount),
      changeLabel: `${Math.round((paidCount / Math.max(leads.length, 1)) * 100)}% conversion rate`,
      trend: 'up',
      sparkline: [32, 45, 58, 72, 84],
      icon: CheckCircle2,
    },
    {
      id: 'follow-ups-due',
      label: 'Follow-ups Due',
      value: String(dueFollowUpsCount),
      changeLabel: '48h SLA queue active',
      trend: dueFollowUpsCount > 0 ? 'neutral' : 'up',
      sparkline: [72, 64, 54, 42, 34],
      icon: CalendarClock,
    },
  ]

  const maxMonthly = Math.max(...MONTHLY_TREND.map((m) => m.enquiries), 1)
  const maxFreq = Math.max(...LANGUAGE_FREQUENCY.map((f) => f.count), 1)
  const activePoint =
    MONTHLY_TREND.find((m) => m.label === hoveredMonth) ?? MONTHLY_TREND[4]

  const tableRows = leads.filter((lead) => {
    const q = tableSearch.trim().toLowerCase()
    if (!q) return true
    return (
      lead.id.toLowerCase().includes(q) ||
      (lead.name ?? '').toLowerCase().includes(q) ||
      (lead.interest ?? '').toLowerCase().includes(q) ||
      lead.source.toLowerCase().includes(q)
    )
  })

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title="Overview"
        subtitle="Multichannel LeadFlow performance across WhatsApp, Messenger, Website & Phone."
        actions={
          <>
            <button
              type="button"
              onClick={onToggleLoading}
              aria-pressed={isLoading}
              className="px-3.5 py-2 rounded-lg border border-[#3a3a3a] bg-[#222222] text-xs font-medium text-[#9ca3af] hover:text-white hover:border-[#4a4a4a] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
            >
              {isLoading ? 'Show Loaded Cards' : 'Preview Skeletons'}
            </button>
            <button
              type="button"
              onClick={onOpenInbox}
              className="px-3.5 py-2 rounded-lg bg-[#e8822a] text-xs font-semibold text-[#1a1a1a] hover:bg-[#e8822a]/90 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
            >
              Open Inbox Queue
            </button>
          </>
        }
      />

      {/* 4-column Metrics Grid (16px gap, sparkline mini-bars, zero layout shift) */}
      <section aria-label="Key CRM metrics">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {isLoading
            ? stats.map((stat) => (
                <StatCardSkeleton key={stat.id} label={`Loading ${stat.label}`} />
              ))
            : stats.map((stat) => <StatCard key={stat.id} stat={stat} />)}
        </div>
      </section>

      {/* 12-column Charts Section (8-col Enquiry Trend + 4-col Breakdown & AI Insight Bar) */}
      <section aria-label="Analytics charts" className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Main Chart (8 cols) */}
        <div className="xl:col-span-8 rounded-xl bg-[#222222] border border-[#2a2a2a] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a]">
                Enquiry &amp; Conversion Trend
              </p>
              <h2 className="text-base font-semibold text-white mt-0.5">
                Monthly Lead Volume vs. Qualified Leads
              </h2>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#9ca3af]">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#e8822a]" aria-hidden="true" />
                Enquiries
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#9ca3af]">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#e8822a]/40" aria-hidden="true" />
                Qualified
              </span>
            </div>
          </div>

          <div className="relative pt-10 pb-2">
            {/* Floating #2a2a2a tooltip */}
            <div className="absolute right-3 top-0 rounded-lg bg-[#2a2a2a] border border-[#3a3a3a] px-3 py-1.5 flex items-center gap-3 text-xs">
              <span className="font-semibold text-[#e8822a]">{activePoint.label} 2026</span>
              <span className="text-white tabular-nums">{activePoint.enquiries} enquiries</span>
              <span className="text-[#4ade80] tabular-nums">{activePoint.qualified} qualified</span>
            </div>

            <div className="h-44 flex items-end justify-between gap-2 sm:gap-4 border-b border-[#2a2a2a] pb-2">
              {MONTHLY_TREND.map((item) => {
                const enqHeight = Math.round((item.enquiries / maxMonthly) * 100)
                const qualHeight = Math.round((item.qualified / maxMonthly) * 100)
                return (
                  <button
                    key={item.label}
                    type="button"
                    onMouseEnter={() => setHoveredMonth(item.label)}
                    onFocus={() => setHoveredMonth(item.label)}
                    aria-label={`${item.label}: ${item.enquiries} enquiries, ${item.qualified} qualified`}
                    className="relative flex-1 h-full flex flex-col justify-end items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a] rounded-lg px-1"
                  >
                    {item.isCurrent && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-1/2 -translate-x-1/2 border-l border-dashed border-[#e8822a]/70 pointer-events-none"
                      />
                    )}
                    <div className="relative z-10 w-full max-w-[44px] h-36 flex items-end justify-center gap-1">
                      <span
                        style={{ height: `${enqHeight}%` }}
                        className="w-3 sm:w-4 rounded-t-sm bg-[#e8822a] transition-all duration-200 group-hover:opacity-90"
                      />
                      <span
                        style={{ height: `${qualHeight}%` }}
                        className="w-3 sm:w-4 rounded-t-sm bg-[#e8822a]/40 transition-all duration-200 group-hover:bg-[#e8822a]/60"
                      />
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="flex justify-between gap-2 sm:gap-4 pt-2">
              {MONTHLY_TREND.map((item) => (
                <span
                  key={item.label}
                  className={`flex-1 text-center text-[11px] font-medium ${
                    item.isCurrent ? 'text-[#e8822a]' : 'text-[#8a8a8a]'
                  }`}
                >
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Secondary Chart (4 cols): AI Insight Bar + Language Frequency Mini-bars */}
        <div className="xl:col-span-4 rounded-xl bg-[#222222] border border-[#2a2a2a] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a]">
                Language Parity &amp; Intake
              </p>
              <h2 className="text-base font-semibold text-white mt-0.5">
                Volume by Language
              </h2>
            </div>

            <AIInsightBar
              text="Bangla & Banglish accuracy within 2.3% of English across 136 AI runs."
              onActionClick={onOpenAIQuality}
              actionLabel="Inspect AI Quality fairness metrics"
            />
          </div>

          <div className="space-y-3 pt-1">
            {LANGUAGE_FREQUENCY.map((lang) => (
              <div key={lang.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-300 font-medium">{lang.label}</span>
                  <span className="text-white font-semibold tabular-nums">{lang.count} runs</span>
                </div>
                <div className="h-2.5 w-full rounded-sm bg-[#1a1a1a] border border-[#2a2a2a] overflow-hidden">
                  <div
                    style={{ width: `${Math.round((lang.count / maxFreq) * 100)}%` }}
                    className={`h-full rounded-sm ${lang.opacityClass}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full-Width Recent Enquiries / Pipeline Table */}
      <section
        aria-label="Recent enquiries table"
        className="rounded-xl bg-[#222222] border border-[#2a2a2a] overflow-hidden"
      >
        <div className="p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">Recent Enquiries</h2>
            <p className="text-xs text-[#9ca3af]">
              Latest multichannel leads and AI-assisted status records
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-48 sm:w-56">
              <label htmlFor="dashboard-table-search" className="sr-only">
                Filter recent enquiries
              </label>
              <Search
                className="h-3.5 w-3.5 text-[#8a8a8a] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="dashboard-table-search"
                type="search"
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Filter table..."
                className="w-full h-8 pl-8 pr-3 rounded-lg bg-[#2a2a2a] border border-[#3a3a3a] text-xs text-white placeholder:text-[#8a8a8a] focus:border-[#e8822a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
              />
            </div>

            <button
              type="button"
              onClick={() => setQuickAddOpen((prev) => !prev)}
              className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg bg-[#e8822a] text-xs font-semibold text-[#1a1a1a] hover:bg-[#e8822a]/90 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Enquiry
            </button>
          </div>
        </div>

        {quickAddOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!quickName.trim()) return
              onAddLead({
                name: quickName,
                phone: '',
                email: '',
                source: quickSource,
                interest: quickInterest,
              })
              setQuickName('')
              setQuickAddOpen(false)
            }}
            className="px-5 py-3 border-t border-[#2a2a2a] bg-[#1a1a1a] flex flex-wrap items-end gap-3"
          >
            <div className="flex-1 min-w-[160px]">
              <label htmlFor="quick-lead-name" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1">
                Customer Name
              </label>
              <input
                id="quick-lead-name"
                required
                value={quickName}
                onChange={(e) => setQuickName(e.target.value)}
                placeholder="e.g. Tariq Hasan"
                className="w-full h-8 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-2.5 text-xs text-white"
              />
            </div>
            <div className="w-44">
              <label htmlFor="quick-lead-source" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1">
                Channel
              </label>
              <select
                id="quick-lead-source"
                value={quickSource}
                onChange={(e) => setQuickSource(e.target.value as ChannelType)}
                className="w-full h-8 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-2 text-xs text-white"
              >
                {(['WhatsApp', 'Facebook Messenger', 'Website', 'Phone'] as const).map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-48">
              <label htmlFor="quick-lead-interest" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1">
                Program
              </label>
              <input
                id="quick-lead-interest"
                value={quickInterest}
                onChange={(e) => setQuickInterest(e.target.value)}
                className="w-full h-8 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-2.5 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              className="h-8 px-3 rounded-lg bg-[#e8822a] text-xs font-semibold text-[#1a1a1a]"
            >
              Save
            </button>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-t border-[#2a2a2a]">
                <th scope="col" className="px-4 py-3 w-10">
                  <span className="sr-only">Select</span>
                </th>
                <th scope="col" className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-[#8a8a8a]">
                  ID
                </th>
                <th scope="col" className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-[#8a8a8a]">
                  Customer
                </th>
                <th scope="col" className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-[#8a8a8a]">
                  Program / Channel
                </th>
                <th scope="col" className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-[#8a8a8a]">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-[#8a8a8a]">
                  Score
                </th>
                <th scope="col" className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-[#8a8a8a]">
                  Unit Fee
                </th>
                <th scope="col" className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-[#8a8a8a]">
                  Est. Total
                </th>
                <th scope="col" className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-[#8a8a8a] text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="text-xs">
              {tableRows.slice(0, 7).map((lead) => {
                const pricing = PROGRAM_VALUE_MAP[lead.interest ?? ''] ?? {
                  unitPrice: '—',
                  total: '—',
                }
                const checked = selectedIds.includes(lead.id)
                return (
                  <tr
                    key={lead.id}
                    className="border-t border-[#2a2a2a] transition-colors duration-200 hover:bg-[#2a2a2a]/50"
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelect(lead.id)}
                        aria-label={`Select ${lead.name ?? lead.id}`}
                        className="h-3.5 w-3.5 rounded border-[#3a3a3a] bg-[#2a2a2a] accent-[#e8822a]"
                      />
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#8a8a8a] uppercase">
                      {lead.id}
                    </td>
                    <td className="px-4 py-3 font-medium text-white bangla-prose">
                      {lead.name ?? 'Unknown Contact'}
                    </td>
                    <td className="px-4 py-3 text-[#9ca3af]">
                      <span className="text-gray-200">{lead.interest ?? lead.intent.replace('_', ' ')}</span>
                      <span className="text-[#8a8a8a]"> · {lead.source}</span>
                    </td>
                    <td className="px-4 py-3">
                      <LeadStatusBadge status={lead.status} />
                    </td>
                    <td className="px-4 py-3 tabular-nums text-white font-medium">
                      {lead.priorityScore}/100
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[#9ca3af]">{pricing.unitPrice}</td>
                    <td className="px-4 py-3 tabular-nums text-white font-medium">{pricing.total}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={onOpenInbox}
                        aria-label={`Inspect ${lead.name ?? lead.id} in inbox`}
                        className="p-1.5 rounded-lg text-[#9ca3af] hover:bg-[#2a2a2a] hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
                      >
                        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
