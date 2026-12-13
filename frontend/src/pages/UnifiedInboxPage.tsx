import { useState } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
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
          {/* Left: Conversation List */}
          <section
            aria-label="Conversation list"
            className="lg:col-span-3 rounded-xl border border-slate-200 bg-white overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Conversations ({conversations.length})
              </h2>
            </div>
            <ul className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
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
                      className={`w-full text-left p-3.5 space-y-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 ${
                        isSelected ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 truncate bangla-prose">
                          {lead?.name ?? 'Unknown Contact'}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500 shrink-0">
                          {conv.language}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <ChannelBadge channel={conv.channel} />
                        {conv.needsHumanReview && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-medium text-amber-800">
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

          {/* Middle: Conversation Thread & AI Reply Assistant */}
          <section aria-label="Conversation thread" className="lg:col-span-5 space-y-4">
            {selectedConv.needsHumanReview && selectedConv.reviewReasons.length > 0 && (
              <div
                role="status"
                className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 flex items-start gap-2.5"
              >
                <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Human review required</p>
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
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AIBadge label="AI Extraction Summary" />
                    <ConfidenceIndicator level={latestRun.confidence} />
                  </div>
                  <span className="text-[11px] text-slate-500">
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
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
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
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <RefreshCw className="h-3 w-3" aria-hidden="true" />
                      Regenerate
                    </button>
                  )}
                </div>

                {activeDraft.abstained && (
                  <AbstentionNotice reason={activeDraft.abstentionReason} />
                )}

                <div>
                  <label htmlFor="inbox-draft-editor" className="block text-xs font-medium text-slate-700 mb-1">
                    Reply draft ({activeDraft.language})
                  </label>
                  <textarea
                    id="inbox-draft-editor"
                    rows={4}
                    value={draftTextValue}
                    onChange={(e) => setEditingDraftText(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 bangla-prose focus:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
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
                title="No AI draft generated"
                description="This conversation is held for direct manual handling by staff."
              />
            )}
          </section>

          {/* Right: Customer & Score Details */}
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
