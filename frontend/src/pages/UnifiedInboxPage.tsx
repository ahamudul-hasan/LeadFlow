import { useState } from 'react'
import { AlertTriangle, RefreshCw, Send } from 'lucide-react'
import {
  AIBadge,
  AbstentionNotice,
  ApprovalBar,
  ConfidenceIndicator,
  EvidencePanel,
  OverrideDialog,
  ReviewerFeedback,
} from '../components/rai'
import type { OverridePayload } from '../components/rai/OverrideDialog'
import {
  ChannelBadge,
  CustomerDetailsPanel,
  EmptyState,
  MessageBubble,
  PageHeader,
} from '../components/shared'
import type {
  AIRun,
  Conversation,
  FeedbackReasonCode,
  LanguageType,
  Lead,
  Message,
  ReplyDraft,
  UserRole,
} from '../types/crm'

export interface UnifiedInboxPageProps {
  userRole: UserRole
  leads: Lead[]
  conversations: Conversation[]
  messages: Message[]
  drafts: ReplyDraft[]
  aiRuns: AIRun[]
  onSendManualMessage?: (conversationId: string, text: string, language: LanguageType) => void
  onEditDraft: (draftId: string, text: string) => void
  onRegenerateDraft: (draftId: string) => void
  onApproveDraft: (draftId: string) => void
  onRejectDraft: (draftId: string) => void
  onFeedback: (messageId: string, reasonCode: FeedbackReasonCode) => void
  onOverrideScore: (
    leadId: string,
    newScore: string,
    reasonCode: OverridePayload['reasonCode'],
    comment: string,
  ) => void
  onCorrectInterest: (
    leadId: string,
    interest: string,
    reasonCode: OverridePayload['reasonCode'],
    comment: string,
  ) => void
}

export function UnifiedInboxPage({
  userRole,
  leads,
  conversations,
  messages,
  drafts,
  aiRuns,
  onSendManualMessage,
  onEditDraft,
  onRegenerateDraft,
  onApproveDraft,
  onRejectDraft,
  onFeedback,
  onOverrideScore,
  onCorrectInterest,
}: UnifiedInboxPageProps) {
  const [selectedConvId, setSelectedConvId] = useState<string>(conversations[0]?.id ?? '')
  const [editingDraftText, setEditingDraftText] = useState<string | null>(null)
  const [manualText, setManualText] = useState('')
  const [selectedFeedback, setSelectedFeedback] = useState<FeedbackReasonCode | null>(null)
  const [overrideMode, setOverrideMode] = useState<'score' | 'interest' | null>(null)

  const selectedConv = conversations.find((c) => c.id === selectedConvId) ?? conversations[0]
  const selectedLead = leads.find((l) => l.id === selectedConv?.leadId) ?? null
  const convMessages = messages.filter((m) => m.conversationId === selectedConv?.id)
  const latestMsg = convMessages[convMessages.length - 1] ?? null
  const activeDraft = drafts.find((d) => d.conversationId === selectedConv?.id) ?? null
  const latestRun = latestMsg ? aiRuns.find((r) => r.messageId === latestMsg.id) ?? null : null

  const draftTextValue = editingDraftText ?? activeDraft?.draftText ?? ''

  return (
    <div className="space-y-5">
      <PageHeader
        title="Unified Inbox"
        subtitle="Inspect incoming Bangla, Banglish & English threads, AI evidence, masked PII, and approve replies."
      />

      {!selectedConv ? (
        <EmptyState title="No conversations yet" description="Incoming enquiries will appear here." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section
            aria-label="Conversation list"
            className="lg:col-span-3 rounded-xl border border-[#2a2a2a] bg-[#222222] overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-[#2a2a2a]">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a]">
                Conversations ({conversations.length})
              </h2>
            </div>
            <ul className="divide-y divide-[#2a2a2a] max-h-[640px] overflow-y-auto">
              {conversations.map((conv) => {
                const lead = leads.find((l) => l.id === conv.leadId)
                const isSelected = conv.id === selectedConv.id
                return (
                  <li key={conv.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedConvId(conv.id)
                        setEditingDraftText(null)
                        setSelectedFeedback(null)
                      }}
                      className={`w-full text-left p-3.5 space-y-1.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#e8822a] ${
                        isSelected ? 'bg-[#e8822a]/15' : 'hover:bg-[#2a2a2a]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-medium truncate bangla-prose ${
                            isSelected ? 'text-[#e8822a]' : 'text-white'
                          }`}
                        >
                          {lead?.name ?? 'Unknown Contact'}
                        </span>
                        <span className="text-[11px] font-medium text-[#8a8a8a] shrink-0">
                          {conv.language}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <ChannelBadge channel={conv.channel} />
                        {conv.needsHumanReview && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#fbbf24]/10 border border-[#fbbf24]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#fbbf24]">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            Review
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          <section aria-label="Conversation thread" className="lg:col-span-5 space-y-4">
            {selectedConv.needsHumanReview && selectedConv.reviewReasons.length > 0 && (
              <div
                role="status"
                className="rounded-xl border border-[#fbbf24]/30 bg-[#fbbf24]/10 p-3.5 text-xs text-amber-100 flex items-start gap-2.5"
              >
                <AlertTriangle className="h-4 w-4 text-[#fbbf24] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#fbbf24]">Human review required</p>
                  <p>{selectedConv.reviewReasons.join(' · ')}</p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {convMessages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  channel={selectedConv.channel}
                  canRevealOriginal={userRole === 'admin'}
                />
              ))}
            </div>

            {latestRun && (
              <div className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AIBadge label="AI Extraction Summary" />
                    <ConfidenceIndicator level={latestRun.confidence} />
                  </div>
                  <span className="text-[11px] text-[#8a8a8a]">
                    {latestRun.modelName} · {latestRun.promptVersion}
                  </span>
                </div>
                <ReviewerFeedback
                  selectedReason={selectedFeedback}
                  onSubmitFeedback={(code) => {
                    setSelectedFeedback(code)
                    if (latestMsg) onFeedback(latestMsg.id, code)
                  }}
                />
              </div>
            )}

            {activeDraft ? (
              <div className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AIBadge label="AI Reply Draft" />
                    <ConfidenceIndicator level={activeDraft.confidence} />
                  </div>
                  {!activeDraft.abstained && (
                    <button
                      type="button"
                      onClick={() => {
                        onRegenerateDraft(activeDraft.id)
                        setEditingDraftText(null)
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] text-xs font-medium text-gray-200 hover:text-white"
                    >
                      <RefreshCw className="h-3 w-3 text-[#e8822a]" aria-hidden="true" />
                      Regenerate
                    </button>
                  )}
                </div>

                {activeDraft.abstained && (
                  <AbstentionNotice reason={activeDraft.abstentionReason} />
                )}

                <div>
                  <label
                    htmlFor="inbox-draft-editor"
                    className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a] mb-1.5"
                  >
                    Reply draft ({activeDraft.language})
                  </label>
                  <textarea
                    id="inbox-draft-editor"
                    rows={4}
                    value={draftTextValue}
                    onChange={(e) => setEditingDraftText(e.target.value)}
                    className="w-full rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] p-3 text-sm text-white bangla-prose focus:border-[#e8822a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
                  />
                </div>

                <EvidencePanel chunks={activeDraft.evidenceChunks} />

                <ApprovalBar
                  status={activeDraft.approvalStatus}
                  onEdit={() => onEditDraft(activeDraft.id, draftTextValue)}
                  onReject={() => onRejectDraft(activeDraft.id)}
                  onApprove={() => {
                    if (editingDraftText !== null) {
                      onEditDraft(activeDraft.id, editingDraftText)
                    }
                    onApproveDraft(activeDraft.id)
                  }}
                />
              </div>
            ) : (
              <EmptyState
                title="No AI draft generated yet"
                description="Live AI drafting connects in Phases 4–8. You can send a manual staff reply below."
              />
            )}

            {onSendManualMessage && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (!manualText.trim()) return
                  onSendManualMessage(selectedConv.id, manualText, selectedConv.language)
                  setManualText('')
                }}
                className="rounded-xl border border-[#2a2a2a] bg-[#222222] p-4 space-y-2.5"
              >
                <label
                  htmlFor="manual-staff-reply"
                  className="block text-[10px] font-bold uppercase tracking-[0.1em] text-[#8a8a8a]"
                >
                  Manual Staff Note / Reply
                </label>
                <div className="flex gap-2">
                  <input
                    id="manual-staff-reply"
                    value={manualText}
                    onChange={(e) => setManualText(e.target.value)}
                    placeholder="Write a manual staff note or reply..."
                    className="flex-1 h-9 rounded-lg border border-[#3a3a3a] bg-[#2a2a2a] px-3 text-sm text-white placeholder:text-[#666666] focus:border-[#e8822a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8822a]"
                  />
                  <button
                    type="submit"
                    className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-[#e8822a] text-xs font-semibold text-[#1a1a1a] hover:bg-[#e8822a]/90 shrink-0"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    Send
                  </button>
                </div>
              </form>
            )}
          </section>

          <div className="lg:col-span-4">
            {selectedLead && (
              <CustomerDetailsPanel
                lead={selectedLead}
                onOverrideScore={() => setOverrideMode('score')}
                onEditInterest={() => setOverrideMode('interest')}
              />
            )}
          </div>
        </div>
      )}

      {selectedLead && overrideMode === 'score' && (
        <OverrideDialog
          open={true}
          title={`Override Priority Score — ${selectedLead.name ?? 'Lead'}`}
          fieldLabel="New priority score (0–100)"
          currentValue={String(selectedLead.priorityScore)}
          onClose={() => setOverrideMode(null)}
          onSubmit={(payload) => {
            onOverrideScore(selectedLead.id, payload.newValue, payload.reasonCode, payload.comment)
            setOverrideMode(null)
          }}
        />
      )}

      {selectedLead && overrideMode === 'interest' && (
        <OverrideDialog
          open={true}
          title={`Correct Program Interest — ${selectedLead.name ?? 'Lead'}`}
          fieldLabel="Program Interest"
          currentValue={selectedLead.interest ?? ''}
          onClose={() => setOverrideMode(null)}
          onSubmit={(payload) => {
            onCorrectInterest(selectedLead.id, payload.newValue, payload.reasonCode, payload.comment)
            setOverrideMode(null)
          }}
        />
      )}
    </div>
  )
}
