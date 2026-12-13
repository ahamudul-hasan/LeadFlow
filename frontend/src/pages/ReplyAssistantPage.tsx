import { useState } from 'react'
import { RefreshCw } from 'lucide-react'
import {
  AIBadge,
  AbstentionNotice,
  ApprovalBar,
  ConfidenceIndicator,
  EvidencePanel,
  ReviewerFeedback,
} from '../components/rai'
import { EmptyState, MessageBubble, PageHeader } from '../components/shared'
import type {
  Conversation,
  FeedbackReasonCode,
  Lead,
  Message,
  ReplyDraft,
  UserRole,
} from '../types/crm'

export interface ReplyAssistantPageProps {
  userRole: UserRole
  drafts: ReplyDraft[]
  messages: Message[]
  conversations: Conversation[]
  leads: Lead[]
  onEditDraft: (draftId: string, text: string) => void
  onRegenerateDraft: (draftId: string) => void
  onApproveDraft: (draftId: string) => void
  onRejectDraft: (draftId: string) => void
  onFeedback: (messageId: string, reasonCode: FeedbackReasonCode) => void
}

export function ReplyAssistantPage({
  userRole,
  drafts,
  messages,
  conversations,
  leads,
  onEditDraft,
  onRegenerateDraft,
  onApproveDraft,
  onRejectDraft,
  onFeedback,
}: ReplyAssistantPageProps) {
  const [selectedDraftId, setSelectedDraftId] = useState<string>(drafts[0]?.id ?? '')
  const [editedText, setEditedText] = useState<string | null>(null)
  const [feedbackCode, setFeedbackCode] = useState<FeedbackReasonCode | null>(null)

  const activeDraft = drafts.find((d) => d.id === selectedDraftId) ?? drafts[0] ?? null
  const msg = activeDraft ? messages.find((m) => m.id === activeDraft.messageId) ?? null : null
  const conv = activeDraft
    ? conversations.find((c) => c.id === activeDraft.conversationId) ?? null
    : null
  const lead = conv ? leads.find((l) => l.id === conv.leadId) ?? null : null

  return (
    <div className="space-y-5">
      <PageHeader
        title="AI Reply Assistant"
        subtitle="Compare original message, detected language, source citations, and edit or approve drafts safely."
      />

      {!activeDraft || !msg || !conv ? (
        <EmptyState title="No reply drafts in queue" description="All drafts have been cleared." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Draft Queue ({drafts.length})
              </h2>
            </div>
            <ul className="divide-y divide-slate-100">
              {drafts.map((draft) => {
                const dConv = conversations.find((c) => c.id === draft.conversationId)
                const dLead = dConv ? leads.find((l) => l.id === dConv.leadId) : null
                return (
                  <li key={draft.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDraftId(draft.id)
                        setEditedText(null)
                        setFeedbackCode(null)
                      }}
                      className={`w-full text-left p-3.5 space-y-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 ${
                        draft.id === activeDraft.id ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 truncate">
                          {dLead?.name ?? 'Unknown'}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500">
                          {draft.language}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 truncate">
                        Status: {draft.approvalStatus.replace('_', ' ')}
                      </p>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Customer Message ({lead?.name ?? 'Contact'})
              </h2>
              <MessageBubble
                message={msg}
                channel={conv.channel}
                canRevealOriginal={userRole === 'admin'}
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AIBadge label={`Generated Draft (${activeDraft.language})`} />
                  <ConfidenceIndicator level={activeDraft.confidence} />
                </div>
                {!activeDraft.abstained && (
                  <button
                    type="button"
                    onClick={() => {
                      onRegenerateDraft(activeDraft.id)
                      setEditedText(null)
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    Regenerate
                  </button>
                )}
              </div>

              {activeDraft.abstained && <AbstentionNotice reason={activeDraft.abstentionReason} />}

              <div>
                <label htmlFor="assistant-draft-box" className="block text-xs font-medium text-slate-700 mb-1">
                  Editable reply text
                </label>
                <textarea
                  id="assistant-draft-box"
                  rows={4}
                  value={editedText ?? activeDraft.draftText}
                  onChange={(e) => setEditedText(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 bangla-prose focus:border-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                />
              </div>

              <EvidencePanel chunks={activeDraft.evidenceChunks} />

              <ReviewerFeedback
                selectedReason={feedbackCode}
                onSubmitFeedback={(code) => {
                  setFeedbackCode(code)
                  onFeedback(msg.id, code)
                }}
              />

              <ApprovalBar
                status={activeDraft.approvalStatus}
                onEdit={() => onEditDraft(activeDraft.id, editedText ?? activeDraft.draftText)}
                onReject={() => onRejectDraft(activeDraft.id)}
                onApprove={() => {
                  if (editedText !== null) {
                    onEditDraft(activeDraft.id, editedText)
                  }
                  onApproveDraft(activeDraft.id)
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
