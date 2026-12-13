import { useCallback, useState } from 'react'
import {
  mockAIQualityMetrics,
  mockAIRuns,
  mockAuditLogs,
  mockConversations,
  mockFollowUps,
  mockKnowledgeDocuments,
  mockLeads,
  mockMessages,
  mockReplyDrafts,
  mockReviewerFeedback,
  mockUsers,
  mockWeeklyReportSummary,
} from '../data/mockCrmData'
import type {
  AIQualityMetrics,
  AIRun,
  AuditLog,
  ChannelType,
  Conversation,
  FeedbackReasonCode,
  FollowUp,
  KnowledgeDocument,
  Lead,
  LeadStatus,
  Message,
  ReplyDraft,
  ReviewerFeedback,
  User,
  WeeklyReportSummary,
} from '../types/crm'
import type { ToastVariant } from '../components/shared'

export interface ToastState {
  message: string
  variant: ToastVariant
}

export interface NewLeadInput {
  name: string
  phone: string
  email: string
  source: ChannelType
  interest: string
}

export interface NewDocumentInput {
  title: string
  filename: string
  language: 'Bangla' | 'English' | 'Bilingual'
  version: string
}

export function useCrmMockStore() {
  const [currentUser, setCurrentUser] = useState<User | null>(mockUsers[0]) // Start logged in for fast preview; logout tests LoginPage
  const [users, setUsers] = useState<User[]>(mockUsers)
  const [leads, setLeads] = useState<Lead[]>(mockLeads)
  const [conversations] = useState<Conversation[]>(mockConversations)
  const [messages] = useState<Message[]>(mockMessages)
  const [drafts, setDrafts] = useState<ReplyDraft[]>(mockReplyDrafts)
  const [followUps, setFollowUps] = useState<FollowUp[]>(mockFollowUps)
  const [documents, setDocuments] = useState<KnowledgeDocument[]>(mockKnowledgeDocuments)
  const [aiRuns] = useState<AIRun[]>(mockAIRuns)
  const [feedbackList, setFeedbackList] = useState<ReviewerFeedback[]>(mockReviewerFeedback)
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(mockAuditLogs)
  const [aiQuality] = useState<AIQualityMetrics>(mockAIQualityMetrics)
  const [weeklyReport] = useState<WeeklyReportSummary>(mockWeeklyReportSummary)
  const [toast, setToast] = useState<ToastState | null>(null)

  const showToast = useCallback((message: string, variant: ToastVariant = 'success') => {
    setToast({ message, variant })
  }, [])

  const appendAudit = useCallback(
    (
      action: string,
      entityType: AuditLog['entityType'],
      entityId: string,
      details: string,
      actor: User | null = currentUser,
    ) => {
      const entry: AuditLog = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userId: actor?.id ?? null,
        actorName: actor?.name ?? 'System',
        action,
        entityType,
        entityId,
        details,
        createdAt: new Date().toISOString(),
      }
      setAuditLogs((prev) => [entry, ...prev])
    },
    [currentUser],
  )

  const login = useCallback(
    (email: string): { ok: boolean; error?: string } => {
      const matched = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
      if (!matched) {
        return {
          ok: false,
          error: 'No mock account matched that email. Try tariqul.admin@leadflow.local or nadia.rahman@leadflow.local.',
        }
      }
      setCurrentUser(matched)
      appendAudit('user.login', 'user', matched.id, `Signed in as ${matched.role}`, matched)
      showToast(`Signed in as ${matched.name} (${matched.role})`, 'info')
      return { ok: true }
    },
    [users, appendAudit, showToast],
  )

  const logout = useCallback(() => {
    if (currentUser) {
      appendAudit('user.logout', 'user', currentUser.id, 'User signed out', currentUser)
    }
    setCurrentUser(null)
  }, [currentUser, appendAudit])

  const switchDemoRole = useCallback(
    (role: 'admin' | 'staff') => {
      const target = users.find((u) => u.role === role)
      if (!target) return
      setCurrentUser(target)
      showToast(`Switched preview role to ${target.name} (${target.role})`, 'info')
    },
    [users, showToast],
  )

  const moveLeadStage = useCallback(
    (leadId: string, newStatus: LeadStatus) => {
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === leadId
            ? { ...lead, status: newStatus, updatedAt: new Date().toISOString() }
            : lead,
        ),
      )
      appendAudit('lead.stage_changed', 'lead', leadId, `Moved lead to stage "${newStatus}".`)
      showToast(`Lead moved to ${newStatus}`, 'success')
    },
    [appendAudit, showToast],
  )

  const addLead = useCallback(
    (input: NewLeadInput) => {
      const now = new Date().toISOString()
      const newId = `lead-${Date.now()}`
      const created: Lead = {
        id: newId,
        name: input.name.trim() || null,
        phone: input.phone.trim() || null,
        email: input.email.trim() || null,
        source: input.source,
        interest: input.interest.trim() || null,
        intent: 'course_information',
        isNonSales: false,
        status: 'New',
        priorityScore: input.phone.trim() ? 45 : 20,
        priorityBand: input.phone.trim() ? 'medium' : 'low',
        priorityReason: [
          {
            rule: 'manual_entry',
            label: 'Manually added by staff',
            points: input.phone.trim() ? 45 : 20,
            matched: true,
          },
        ],
        priorityOverridden: false,
        priorityOverrideReason: null,
        assignedTo: currentUser?.id ?? null,
        doNotContact: false,
        consentSource: 'Manual CRM entry',
        retentionUntil: '2027-12-13',
        createdAt: now,
        updatedAt: now,
        lastContactAt: null,
      }
      setLeads((prev) => [created, ...prev])
      appendAudit('lead.created', 'lead', newId, `Created lead "${input.name || 'Unknown'}".`)
      showToast('Lead added to pipeline', 'success')
    },
    [currentUser, appendAudit, showToast],
  )

  const updateLeadInterest = useCallback(
    (leadId: string, interest: string, reasonCode: FeedbackReasonCode, comment: string) => {
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === leadId
            ? { ...lead, interest, updatedAt: new Date().toISOString() }
            : lead,
        ),
      )
      const fb: ReviewerFeedback = {
        id: `fb-${Date.now()}`,
        aiRunId: 'run-manual',
        reviewerId: currentUser?.id ?? 'usr-staff-1',
        decision: 'edited',
        correctedValue: `interest: ${interest}`,
        reasonCode,
        comment,
        createdAt: new Date().toISOString(),
      }
      setFeedbackList((prev) => [fb, ...prev])
      appendAudit('extraction.corrected', 'lead', leadId, `Updated interest to "${interest}" (${reasonCode}): ${comment}`)
      showToast('Lead field updated & feedback logged', 'success')
    },
    [currentUser, appendAudit, showToast],
  )

  const overrideLeadScore = useCallback(
    (leadId: string, newScoreRaw: string, reasonCode: FeedbackReasonCode, comment: string) => {
      const parsed = Math.max(0, Math.min(100, Number.parseInt(newScoreRaw, 10) || 0))
      const band = parsed >= 70 ? 'high' : parsed >= 40 ? 'medium' : 'low'
      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === leadId
            ? {
                ...lead,
                priorityScore: parsed,
                priorityBand: band,
                priorityOverridden: true,
                priorityOverrideReason: comment,
                updatedAt: new Date().toISOString(),
              }
            : lead,
        ),
      )
      const fb: ReviewerFeedback = {
        id: `fb-${Date.now()}`,
        aiRunId: 'run-score',
        reviewerId: currentUser?.id ?? 'usr-staff-1',
        decision: 'edited',
        correctedValue: `priorityScore: ${parsed}`,
        reasonCode,
        comment,
        createdAt: new Date().toISOString(),
      }
      setFeedbackList((prev) => [fb, ...prev])
      appendAudit('lead.score_overridden', 'lead', leadId, `Overrode priority score to ${parsed}: ${comment}`)
      showToast(`Priority score overridden to ${parsed}/100`, 'info')
    },
    [currentUser, appendAudit, showToast],
  )

  const updateDraftText = useCallback(
    (draftId: string, newText: string) => {
      setDrafts((prev) =>
        prev.map((d) =>
          d.id === draftId ? { ...d, draftText: newText, editedByHuman: true } : d,
        ),
      )
      showToast('Draft text updated (still awaiting approval)', 'info')
    },
    [showToast],
  )

  const regenerateDraft = useCallback(
    (draftId: string) => {
      setDrafts((prev) =>
        prev.map((d) =>
          d.id === draftId && !d.abstained
            ? {
                ...d,
                draftText: `${d.draftText} (Refreshed wording — grounded in cited sources only.)`,
                approvalStatus: 'pending',
                editedByHuman: false,
              }
            : d,
        ),
      )
      appendAudit('reply_draft.regenerated', 'reply_draft', draftId, 'Regenerated AI draft from approved sources.')
      showToast('Draft regenerated for human review', 'info')
    },
    [appendAudit, showToast],
  )

  const approveDraft = useCallback(
    (draftId: string) => {
      const target = drafts.find((d) => d.id === draftId)
      if (!target || target.abstained) return
      const status = target.editedByHuman ? 'edited_approved' : 'approved'
      setDrafts((prev) =>
        prev.map((d) =>
          d.id === draftId
            ? { ...d, approvalStatus: status, approvedBy: currentUser?.id ?? 'usr-staff-1' }
            : d,
        ),
      )
      appendAudit(
        'reply_draft.approved',
        'reply_draft',
        draftId,
        `Draft ${status} by ${currentUser?.name ?? 'Staff'}.`,
      )
      showToast('Reply approved and queued (mock send)', 'success')
    },
    [drafts, currentUser, appendAudit, showToast],
  )

  const rejectDraft = useCallback(
    (draftId: string) => {
      setDrafts((prev) =>
        prev.map((d) => (d.id === draftId ? { ...d, approvalStatus: 'rejected' } : d)),
      )
      appendAudit('reply_draft.rejected', 'reply_draft', draftId, 'Draft rejected by staff.')
      showToast('Draft rejected and logged', 'warning')
    },
    [appendAudit, showToast],
  )

  const recordDraftFeedback = useCallback(
    (messageId: string, reasonCode: FeedbackReasonCode) => {
      const run = aiRuns.find((r) => r.messageId === messageId)
      const fb: ReviewerFeedback = {
        id: `fb-${Date.now()}`,
        aiRunId: run?.id ?? 'run-unknown',
        reviewerId: currentUser?.id ?? 'usr-staff-1',
        decision: reasonCode === 'correct' ? 'accepted' : 'rejected',
        correctedValue: null,
        reasonCode,
        comment: `Quick reviewer feedback: ${reasonCode}`,
        createdAt: new Date().toISOString(),
      }
      setFeedbackList((prev) => [fb, ...prev])
      appendAudit('ai_run.feedback_recorded', 'ai_run', fb.aiRunId, `Recorded feedback: ${reasonCode}`)
      showToast(`Feedback recorded (${reasonCode})`, 'info')
    },
    [aiRuns, currentUser, appendAudit, showToast],
  )

  const completeFollowUp = useCallback(
    (followUpId: string) => {
      setFollowUps((prev) =>
        prev.map((fu) =>
          fu.id === followUpId && fu.status !== 'blocked_opt_out'
            ? { ...fu, status: 'completed', completedAt: new Date().toISOString() }
            : fu,
        ),
      )
      appendAudit('follow_up.completed', 'follow_up', followUpId, 'Marked follow-up complete.')
      showToast('Follow-up marked complete', 'success')
    },
    [appendAudit, showToast],
  )

  const snoozeFollowUp = useCallback(
    (followUpId: string) => {
      setFollowUps((prev) =>
        prev.map((fu) =>
          fu.id === followUpId && fu.status !== 'blocked_opt_out'
            ? { ...fu, status: 'snoozed' }
            : fu,
        ),
      )
      appendAudit('follow_up.snoozed', 'follow_up', followUpId, 'Snoozed follow-up for 24h.')
      showToast('Follow-up snoozed', 'info')
    },
    [appendAudit, showToast],
  )

  const addKnowledgeDocument = useCallback(
    (input: NewDocumentInput) => {
      const doc: KnowledgeDocument = {
        id: `kb-doc-${Date.now()}`,
        filename: input.filename.trim(),
        title: input.title.trim(),
        source: 'Admin Upload (Mock)',
        version: input.version.trim() || '1.0',
        effectiveDate: new Date().toISOString().slice(0, 10),
        language: input.language,
        processingStatus: 'indexed',
        chunkCount: 6,
        owner: currentUser?.name ?? 'Admin',
        createdAt: new Date().toISOString(),
      }
      setDocuments((prev) => [doc, ...prev])
      appendAudit('knowledge_document.added', 'knowledge_document', doc.id, `Added "${doc.title}" v${doc.version}.`)
      showToast(`Indexed "${doc.title}"`, 'success')
    },
    [currentUser, appendAudit, showToast],
  )

  const toggleUserRole = useCallback(
    (userId: string) => {
      if (currentUser?.role !== 'admin') return
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, role: u.role === 'admin' ? 'staff' : 'admin' } : u,
        ),
      )
      appendAudit('user.role_updated', 'user', userId, 'Changed user RBAC role.')
      showToast('User role updated', 'info')
    },
    [currentUser, appendAudit, showToast],
  )

  return {
    currentUser,
    users,
    leads,
    conversations,
    messages,
    drafts,
    followUps,
    documents,
    aiRuns,
    feedbackList,
    auditLogs,
    aiQuality,
    weeklyReport,
    toast,
    dismissToast: () => setToast(null),
    login,
    logout,
    switchDemoRole,
    moveLeadStage,
    addLead,
    updateLeadInterest,
    overrideLeadScore,
    updateDraftText,
    regenerateDraft,
    approveDraft,
    rejectDraft,
    recordDraftFeedback,
    completeFollowUp,
    snoozeFollowUp,
    addKnowledgeDocument,
    toggleUserRole,
  }
}
