import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { mockLeads, mockMessages } from '../../data/mockCrmData'
import {
  ConfirmDialog,
  CustomerDetailsPanel,
  DataTable,
  EmptyState,
  LeadCard,
  LeadStatusBadge,
  LoadingSkeleton,
  MessageBubble,
  PageHeader,
  PriorityBadge,
  SearchFilterBar,
  Toast,
} from './index'

describe('Step 9 Shared UI Components', () => {
  it('renders injection payload safely as plain text inside MessageBubble', () => {
    const injectionMsg = mockMessages[6] // Contains <script>alert("xss")</script>
    render(
      <MessageBubble
        message={injectionMsg}
        channel="Facebook Messenger"
        canRevealOriginal={true}
      />,
    )

    expect(screen.getByText('Injection Flagged (Untrusted Text)')).toBeInTheDocument()
    expect(screen.getByText(/<script>alert\("xss"\)<\/script>/)).toBeInTheDocument()
    expect(document.querySelector('script')).toBeNull()
  })

  it('renders PageHeader, Badges, LeadCard, CustomerDetailsPanel, and DataTable', () => {
    const lead = mockLeads[0]
    const onSelect = vi.fn()

    render(
      <div>
        <PageHeader title="Leads" subtitle="Manage enquiries" />
        <LeadStatusBadge status={lead.status} />
        <PriorityBadge band={lead.priorityBand} score={lead.priorityScore} />
        <LeadCard lead={lead} onSelect={onSelect} />
        <CustomerDetailsPanel lead={lead} />
        <DataTable
          rows={[lead]}
          getRowKey={(row) => row.id}
          columns={[
            { key: 'name', header: 'Name', render: (row) => row.name ?? 'Unknown' },
            { key: 'source', header: 'Channel', render: (row) => row.source },
          ]}
        />
      </div>,
    )

    expect(screen.getByRole('heading', { name: 'Leads' })).toBeInTheDocument()
    expect(screen.getAllByText('Rafi Ahmed').length).toBeGreaterThanOrEqual(2)
    fireEvent.click(screen.getByRole('button', { name: 'Inspect' }))
    expect(onSelect).toHaveBeenCalledWith(lead)
  })

  it('renders SearchFilterBar, ConfirmDialog, Toast, EmptyState, and LoadingSkeleton', () => {
    const onSearch = vi.fn()
    const onCancel = vi.fn()
    const onConfirm = vi.fn()
    const onDismiss = vi.fn()

    render(
      <div>
        <SearchFilterBar
          searchValue=""
          onSearchChange={onSearch}
          searchPlaceholder="Filter leads"
        />
        <ConfirmDialog
          open={true}
          title="Delete Lead"
          description="Confirm permanent deletion"
          destructive={true}
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
        <Toast message="Saved successfully" variant="success" onDismiss={onDismiss} />
        <EmptyState title="Nothing here" description="No rows found" />
        <LoadingSkeleton rows={2} label="Loading rows" />
      </div>,
    )

    fireEvent.change(screen.getByPlaceholderText('Filter leads'), { target: { value: 'Rafi' } })
    expect(onSearch).toHaveBeenCalledWith('Rafi')

    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(onConfirm).toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }))
    expect(onDismiss).toHaveBeenCalled()

    expect(screen.getByText('Nothing here')).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Loading rows' })).toBeInTheDocument()
  })
})
