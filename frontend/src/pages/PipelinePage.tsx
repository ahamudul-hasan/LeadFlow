import { useState } from 'react'
import { OverrideDialog } from '../components/rai'
import type { OverridePayload } from '../components/rai/OverrideDialog'
import {
  CustomerDetailsPanel,
  EmptyState,
  LeadCard,
  PageHeader,
  SearchFilterBar,
} from '../components/shared'
import type { Lead, LeadStatus } from '../types/crm'

const STAGES: LeadStatus[] = ['New', 'Contacted', 'Interested', 'Paid', 'Lost']

export interface PipelinePageProps {
  leads: Lead[]
  onMoveStage: (leadId: string, newStatus: LeadStatus) => void
  onOverrideScore: (
    leadId: string,
    newScore: string,
    reasonCode: OverridePayload['reasonCode'],
    comment: string,
  ) => void
}

export function PipelinePage({ leads, onMoveStage, onOverrideScore }: PipelinePageProps) {
  const [search, setSearch] = useState('')
  const [channelFilter, setChannelFilter] = useState('all')
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(leads[0]?.id ?? null)
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null)
  const [overrideOpen, setOverrideOpen] = useState(false)

  const filtered = leads.filter((lead) => {
    const matchesSearch =
      !search.trim() ||
      (lead.name ?? '').toLowerCase().includes(search.toLowerCase()) ||
      (lead.interest ?? '').toLowerCase().includes(search.toLowerCase())
    const matchesChannel = channelFilter === 'all' || lead.source === channelFilter
    return matchesSearch && matchesChannel
  })

  const selectedLead = leads.find((l) => l.id === selectedLeadId) ?? null

  return (
    <div className="space-y-5">
      <PageHeader
        title="Lead Pipeline (Kanban)"
        subtitle="Drag cards between stages or use keyboard stage selectors. AI never moves leads to Paid or Lost."
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search lead name or interest..."
        filters={[
          {
            id: 'pipeline-channel-filter',
            label: 'Filter by channel',
            value: channelFilter,
            onChange: setChannelFilter,
            options: [
              { value: 'all', label: 'All channels' },
              { value: 'WhatsApp', label: 'WhatsApp' },
              { value: 'Facebook Messenger', label: 'Facebook Messenger' },
              { value: 'Website', label: 'Website' },
              { value: 'Phone', label: 'Phone' },
            ],
          },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No leads match your filters"
          description="Clear the search box or channel filter to view the full pipeline."
          actionLabel="Reset filters"
          onAction={() => {
            setSearch('')
            setChannelFilter('all')
          }}
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-5 items-start">
          <div className="xl:col-span-3 overflow-x-auto pb-2">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3 min-w-0">
              {STAGES.map((stage) => {
                const stageLeads = filtered.filter((l) => l.status === stage)
                return (
                  <section
                    key={stage}
                    aria-label={`${stage} stage`}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedLeadId) {
                        onMoveStage(draggedLeadId, stage)
                        setDraggedLeadId(null)
                      }
                    }}
                    className="rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] p-3 space-y-3 min-h-[220px]"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a]">
                        {stage}
                      </h2>
                      <span className="rounded-full bg-[#222222] px-2 py-0.5 text-[10px] font-bold text-[#e8822a] border border-[#2a2a2a]">
                        {stageLeads.length}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {stageLeads.map((lead) => (
                        <div
                          key={lead.id}
                          draggable
                          onDragStart={() => setDraggedLeadId(lead.id)}
                          className="space-y-1.5"
                        >
                          <LeadCard
                            lead={lead}
                            onSelect={(clicked) => setSelectedLeadId(clicked.id)}
                          />
                          <label htmlFor={`move-${lead.id}`} className="sr-only">
                            Move {lead.name ?? 'lead'} to stage
                          </label>
                          <select
                            id={`move-${lead.id}`}
                            value={lead.status}
                            onChange={(e) => onMoveStage(lead.id, e.target.value as LeadStatus)}
                            className="w-full h-7 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-2 text-xs text-gray-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
                          >
                            {STAGES.map((opt) => (
                              <option key={opt} value={opt}>
                                Stage: {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </section>
                )
              })}
            </div>
          </div>

          <div className="xl:col-span-1">
            {selectedLead ? (
              <CustomerDetailsPanel
                lead={selectedLead}
                onOverrideScore={() => setOverrideOpen(true)}
              />
            ) : (
              <EmptyState
                title="Select a lead card"
                description="Click Inspect on any card to view details and score breakdown."
              />
            )}
          </div>
        </div>
      )}

      {selectedLead && (
        <OverrideDialog
          open={overrideOpen}
          title={`Override Priority Score — ${selectedLead.name ?? 'Lead'}`}
          fieldLabel="New priority score (0–100)"
          currentValue={String(selectedLead.priorityScore)}
          onClose={() => setOverrideOpen(false)}
          onSubmit={(payload) => {
            onOverrideScore(selectedLead.id, payload.newValue, payload.reasonCode, payload.comment)
            setOverrideOpen(false)
          }}
        />
      )}
    </div>
  )
}
