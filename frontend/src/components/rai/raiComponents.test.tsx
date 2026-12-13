import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { mockEvidenceChunks, mockLeads, mockMessages } from '../../data/mockCrmData'
import {
  AIBadge,
  AbstentionNotice,
  ApprovalBar,
  ConfidenceIndicator,
  EvidencePanel,
  OverrideDialog,
  RedactedText,
  ReviewerFeedback,
  ScoreBreakdown,
} from './index'

describe('Step 9 Responsible AI Components', () => {
  it('renders AIBadge, ConfidenceIndicator, AbstentionNotice, and EvidencePanel', () => {
    render(
      <div>
        <AIBadge />
        <ConfidenceIndicator level="low" contextLabel="Extraction" />
        <AbstentionNotice reason="No syllabus match found" />
        <EvidencePanel chunks={[mockEvidenceChunks[0]]} />
      </div>,
    )

    expect(screen.getByText('AI Suggested')).toBeInTheDocument()
    expect(screen.getByText(/Low certainty — human review needed/)).toBeInTheDocument()
    expect(screen.getByText('Not enough evidence — staff confirmation needed')).toBeInTheDocument()
    expect(screen.getByText(/3-Day AI Bootcamp Syllabus & Fees/)).toBeInTheDocument()
  })

  it('never pre-selects or auto-focuses Approve button in ApprovalBar', () => {
    const onApprove = vi.fn()
    const onEdit = vi.fn()
    const onReject = vi.fn()

    render(
      <ApprovalBar
        status="pending"
        onEdit={onEdit}
        onReject={onReject}
        onApprove={onApprove}
      />,
    )

    const approveBtn = screen.getByRole('button', { name: /Approve & Queue Send/i })
    expect(document.activeElement).not.toBe(approveBtn)

    // When abstained, Approve is disabled
    render(
      <ApprovalBar
        status="abstained"
        onEdit={onEdit}
        onReject={onReject}
        onApprove={onApprove}
      />,
    )
    const buttons = screen.getAllByRole('button', { name: /Approve & Queue Send/i })
    expect(buttons[1]).toBeDisabled()
  })

  it('masks PII in RedactedText and reveals original only when permitted', () => {
    const msgWithPii = mockMessages[4] // Farzana payment verification with [PAYMENT_ID_1], [PHONE_1]
    const { rerender } = render(
      <RedactedText
        textRedacted={msgWithPii.textRedacted}
        textOriginal={msgWithPii.textOriginal}
        canRevealOriginal={false}
        maskedTokens={msgWithPii.piiMaskedTokens}
      />,
    )

    expect(screen.getAllByText(/\[PAYMENT_ID_1\]/).length).toBeGreaterThanOrEqual(1)
    expect(screen.queryByRole('button', { name: /Reveal original/i })).not.toBeInTheDocument()
    expect(screen.getByText('Original PII restricted')).toBeInTheDocument()

    rerender(
      <RedactedText
        textRedacted={msgWithPii.textRedacted}
        textOriginal={msgWithPii.textOriginal}
        canRevealOriginal={true}
        maskedTokens={msgWithPii.piiMaskedTokens}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /Reveal original/i }))
    expect(screen.getByText(/BKS99887711/)).toBeInTheDocument()
  })

  it('renders ScoreBreakdown, validates OverrideDialog, and triggers ReviewerFeedback', () => {
    const overriddenLead = mockLeads[2]
    const onOverride = vi.fn()
    const onFeedback = vi.fn()
    const onSubmitOverride = vi.fn()
    const onClose = vi.fn()

    render(
      <div>
        <ScoreBreakdown
          score={overriddenLead.priorityScore}
          band={overriddenLead.priorityBand}
          rules={overriddenLead.priorityReason}
          overridden={overriddenLead.priorityOverridden}
          overrideReason={overriddenLead.priorityOverrideReason}
          onRequestOverride={onOverride}
        />
        <ReviewerFeedback selectedReason="wrong_field" onSubmitFeedback={onFeedback} />
        <OverrideDialog
          open={true}
          title="Override Program Interest"
          fieldLabel="Program Interest"
          currentValue="AI Fellowship"
          onClose={onClose}
          onSubmit={onSubmitOverride}
        />
      </div>,
    )

    expect(screen.getByText(/92\/100/)).toBeInTheDocument()
    expect(screen.getByText(/Enterprise 40-seat buyer/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Unsafe' }))
    expect(onFeedback).toHaveBeenCalledWith('unsafe')

    // Submitting without comment shows audit-note error
    fireEvent.click(screen.getByRole('button', { name: 'Save Override' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/provide a short reason/i)

    fireEvent.change(screen.getByLabelText(/Audit note/i), {
      target: { value: 'Customer explicitly asked for 3-day bootcamp' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Override' }))
    expect(onSubmitOverride).toHaveBeenCalledWith({
      newValue: 'AI Fellowship',
      reasonCode: 'wrong_field',
      comment: 'Customer explicitly asked for 3-day bootcamp',
    })
  })
})
