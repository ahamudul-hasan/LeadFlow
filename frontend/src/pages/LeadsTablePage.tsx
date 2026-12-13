import { useState } from 'react'
import { ArrowUpDown, Plus, X } from 'lucide-react'
import {
  ChannelBadge,
  DataTable,
  EmptyState,
  LeadStatusBadge,
  PageHeader,
  PriorityBadge,
  SearchFilterBar,
} from '../components/shared'
import type { DataTableColumn } from '../components/shared'
import type { NewLeadInput } from '../hooks/useCrmMockStore'
import type { ChannelType, Lead, LeadStatus } from '../types/crm'

export interface LeadsTablePageProps {
  leads: Lead[]
  onAddLead: (input: NewLeadInput) => void
  onMoveStage: (leadId: string, newStatus: LeadStatus) => void
}

export function LeadsTablePage({ leads, onAddLead, onMoveStage }: LeadsTablePageProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState<'priority' | 'name'>('priority')
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState<NewLeadInput>({
    name: '',
    phone: '',
    email: '',
    source: 'WhatsApp',
    interest: '',
  })

  const filtered = leads
    .filter((lead) => {
      const q = search.trim().toLowerCase()
      const matchesSearch =
        !q ||
        (lead.name ?? '').toLowerCase().includes(q) ||
        (lead.phone ?? '').includes(q) ||
        (lead.interest ?? '').toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'all' || lead.status === statusFilter
      return matchesSearch && matchesStatus
    })
    .sort((a, b) => {
      if (sortBy === 'priority') return b.priorityScore - a.priorityScore
      return (a.name ?? '').localeCompare(b.name ?? '')
    })

  const columns: DataTableColumn<Lead>[] = [
    {
      key: 'name',
      header: 'Lead',
      render: (lead) => (
        <div>
          <p className="font-medium text-white bangla-prose">{lead.name ?? 'Unknown Contact'}</p>
          <p className="text-xs text-[#8a8a8a]">{lead.phone ?? lead.email ?? 'No contact yet'}</p>
        </div>
      ),
    },
    {
      key: 'source',
      header: 'Source',
      render: (lead) => <ChannelBadge channel={lead.source} />,
    },
    {
      key: 'interest',
      header: 'Interest',
      render: (lead) => (
        <span className="text-gray-200">{lead.interest ?? lead.intent.replace('_', ' ')}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (lead) => (
        <div className="flex items-center gap-2">
          <LeadStatusBadge status={lead.status} />
          <select
            aria-label={`Change status for ${lead.name ?? 'lead'}`}
            value={lead.status}
            onChange={(e) => onMoveStage(lead.id, e.target.value as LeadStatus)}
            className="h-7 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-1.5 text-xs text-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
          >
            {(['New', 'Contacted', 'Interested', 'Paid', 'Lost'] as const).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (lead) => <PriorityBadge band={lead.priorityBand} score={lead.priorityScore} />,
    },
    {
      key: 'lastContact',
      header: 'Last Contact',
      render: (lead) => (
        <span className="text-xs text-[#9ca3af]">
          {lead.lastContactAt ? lead.lastContactAt.slice(0, 10) : 'Pending'}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      <PageHeader
        title="Leads Table"
        subtitle="Search, sort, filter, and manage all leads across channels."
        actions={
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#e8822a] text-xs font-semibold text-[#1a1a1a] hover:bg-[#e8822a]/90 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Lead
          </button>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search name, phone, or interest..."
        filters={[
          {
            id: 'leads-status-filter',
            label: 'Filter by status',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'all', label: 'All statuses' },
              { value: 'New', label: 'New' },
              { value: 'Contacted', label: 'Contacted' },
              { value: 'Interested', label: 'Interested' },
              { value: 'Paid', label: 'Paid' },
              { value: 'Lost', label: 'Lost' },
            ],
          },
        ]}
        rightSlot={
          <button
            type="button"
            onClick={() => setSortBy((prev) => (prev === 'priority' ? 'name' : 'priority'))}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] text-xs font-medium text-gray-200 hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-[#e8822a]" aria-hidden="true" />
            Sort: {sortBy === 'priority' ? 'Priority' : 'Name'}
          </button>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching leads"
          description="Adjust your filters or add a new lead manually."
          actionLabel="Clear filters"
          onAction={() => {
            setSearch('')
            setStatusFilter('all')
          }}
        />
      ) : (
        <DataTable columns={columns} rows={filtered} getRowKey={(row) => row.id} caption="Leads directory" />
      )}

      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-lead-title"
        >
          <div className="w-full max-w-md rounded-xl bg-[#222222] border border-[#3a3a3a] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="add-lead-title" className="text-base font-semibold text-white">
                Add New Lead
              </h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Close add lead modal"
                className="p-1.5 rounded-lg text-[#9ca3af] hover:bg-[#2a2a2a] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                onAddLead(form)
                setForm({ name: '', phone: '', email: '', source: 'WhatsApp', interest: '' })
                setAddOpen(false)
              }}
              className="space-y-3"
            >
              <div>
                <label htmlFor="new-lead-name" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1">
                  Name
                </label>
                <input
                  id="new-lead-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full h-9 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-3 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-lead-phone" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1">
                    Phone
                  </label>
                  <input
                    id="new-lead-phone"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="01711000099"
                    className="w-full h-9 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label htmlFor="new-lead-source" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1">
                    Channel
                  </label>
                  <select
                    id="new-lead-source"
                    value={form.source}
                    onChange={(e) => setForm((f) => ({ ...f, source: e.target.value as ChannelType }))}
                    className="w-full h-9 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-2.5 text-sm text-white"
                  >
                    {(['WhatsApp', 'Facebook Messenger', 'Website', 'Phone'] as const).map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="new-lead-interest" className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1">
                  Program Interest
                </label>
                <input
                  id="new-lead-interest"
                  value={form.interest}
                  onChange={(e) => setForm((f) => ({ ...f, interest: e.target.value }))}
                  placeholder="3-day AI Bootcamp / AI Fellowship"
                  className="w-full h-9 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-3 text-sm text-white"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-3.5 py-2 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] text-xs font-medium text-[#9ca3af] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-lg bg-[#e8822a] text-xs font-semibold text-[#1a1a1a] hover:bg-[#e8822a]/90"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
