import { useCallback, useEffect, useState } from 'react'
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
import {
  apiClient,
  ApiClientError,
  getStoredToken,
  setStoredToken,
} from '../services/apiClient'
import type { ToastVariant } from '../components/shared'
import type {
  AIQualityMetrics,
  AIRun,
  AuditLog,
  ChannelType,
  Conversation,
  FeedbackReasonCode,
  FollowUp,
  KnowledgeDocument,
  LanguageType,
  Lead,
  LeadStatus,
  Message,
  ReplyDraft,
  ReviewerFeedback,
  User,
  WeeklyReportSummary,
} from '../types/crm'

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

const IS_TEST_ENV = import.meta.env.MODE === 'test'

export function useCrmMockStore() {
  const [dataSource, setDataSource] = useState<'api' | 'mock'>(IS_TEST_ENV ? 'mock' : 'api')
  const [currentUser, setCurrentUser] = useState<User | null>(IS_TEST_ENV ? mockUsers[0] : null)
  const [users, setUsers] = useState<User[]>(IS_TEST_ENV ? mockUsers : [])
  const [leads, setLeads] = useState<Lead[]>(IS_TEST_ENV ? mockLeads : [])
  const [conversations, setConversations] = useState<Conversation[]>(
    IS_TEST_ENV ? mockConversations : [],
  )
  const [messages, setMessages] = useState<Message[]>(IS_TEST_ENV ? mockMessages : [])
  const [drafts, setDrafts] = useState<ReplyDraft[]>(IS_TEST_ENV ? mockReplyDrafts : [])
  const [followUps, setFollowUps] = useState<FollowUp[]>(IS_TEST_ENV ? mockFollowUps : [])
  const [documents, setDocuments] = useState<KnowledgeDocument[]>(
    IS_TEST_ENV ? mockKnowledgeDocuments : [],
  )
  const [aiRuns, setAiRuns] = useState<AIRun[]>(IS_TEST_ENV ? mockAIRuns : [])
  const [feedbackList, setFeedbackList] = useState<ReviewerFeedback[]>(
    IS_TEST_ENV ? mockReviewerFeedback : [],
  )
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(IS_TEST_ENV ? mockAuditLogs : [])
  const [aiQuality] = useState<AIQualityMetrics>(mockAIQualityMetrics)
  const [weeklyReport] = useState<WeeklyReportSummary>(mockWeeklyReportSummary)
  const [toast, setToast] = useState<ToastState | null>(null)
  const [isSyncing, setIsSyncing] = useState<boolean>(false)

  const showToast = useCallback((message: string, variant: ToastVariant = 'success') => {
    setToast({ message, variant })
  }, [])

  const appendLocalAudit = useCallback(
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

  const loadFromFlask = useCallback(
    async (user: User) => {
      setIsSyncing(true)
      try {
        const [leadsRes, convsRes, docsRes, runsRes] = await Promise.all([
          apiClient.getLeads(),
          apiClient.getConversations(),
          apiClient.getKnowledgeDocuments(),
          apiClient.getAIRuns(),
        ])

        setLeads(leadsRes.leads)
        setConversations(convsRes.conversations)
        setDocuments(docsRes.documents)
        setAiRuns(runsRes.aiRuns)

        const msgLists = await Promise.all(
          convsRes.conversations.map((c) => apiClient.getConversationMessages(c.id)),
        )
        setMessages(msgLists.flatMap((res) => res.messages))

        if (user.role === 'admin') {
          const [usersRes, auditRes] = await Promise.all([
            apiClient.getUsers(),
            apiClient.getAuditLogs(),
          ])
          setUsers(usersRes.users)
          setAuditLogs(auditRes.auditLogs)
        } else {
          setUsers([user])
          setAuditLogs([])
        }
      } catch (err) {
        const msg = err instanceof ApiClientError ? err.message : 'Unable to reach Flask API'
        showToast(msg, 'error')
      } finally {
        setIsSyncing(false)
      }
    },
    [showToast],
  )

  useEffect(() => {
    if (IS_TEST_ENV || dataSource !== 'api') return
    const existingToken = getStoredToken()
    if (!existingToken) return

    let cancelled = false
    apiClient
      .getMe()
      .then((res) => {
        if (cancelled) return
        setCurrentUser(res.user)
        return loadFromFlask(res.user)
      })
      .catch(() => {
        if (cancelled) return
        setStoredToken(null)
        setCurrentUser(null)
      })

    return () => {
      cancelled = true
    }
  }, [dataSource, loadFromFlask])

  const enterMockDemo = useCallback(() => {
    setStoredToken(null)
    setDataSource('mock')
    setCurrentUser(mockUsers[0])
    setUsers(mockUsers)
    setLeads(mockLeads)
    setConversations(mockConversations)
    setMessages(mockMessages)
    setDrafts(mockReplyDrafts)
    setFollowUps(mockFollowUps)
    setDocuments(mockKnowledgeDocuments)
    setAiRuns(mockAIRuns)
    setFeedbackList(mockReviewerFeedback)
    setAuditLogs(mockAuditLogs)
    showToast('Loaded offline mock workspace', 'info')
  }, [showToast])

  const login = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      if (IS_TEST_ENV || dataSource === 'mock') {
        const matched = mockUsers.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
        )
        if (!matched) {
          return {
            ok: false,
            error:
              'No mock account matched that email. Try tariqul.admin@leadflow.local or nadia.rahman@leadflow.local.',
          }
        }
        setCurrentUser(matched)
        appendLocalAudit('user.login', 'user', matched.id, `Signed in as ${matched.role}`, matched)
        showToast(`Signed in as ${matched.name} (${matched.role})`, 'info')
        return { ok: true }
      }

      try {
        const res = await apiClient.login(email, password)
        setStoredToken(res.token)
        setCurrentUser(res.user)
        await loadFromFlask(res.user)
        showToast(`Signed in to Flask API as ${res.user.name} (${res.user.role})`, 'success')
        return { ok: true }
      } catch (err) {
        return {
          ok: false,
          error:
            err instanceof ApiClientError
              ? err.message
              : 'Unable to reach Flask API on port 5000. You can also use Offline Mock Preview.',
        }
      }
    },
    [dataSource, appendLocalAudit, loadFromFlask, showToast],
  )

  const logout = useCallback(() => {
    if (dataSource === 'api' && getStoredToken()) {
      apiClient.logout().catch(() => undefined)
      setStoredToken(null)
    } else if (currentUser) {
      appendLocalAudit('user.logout', 'user', currentUser.id, 'User signed out', currentUser)
    }
    setCurrentUser(null)
  }, [dataSource, currentUser, appendLocalAudit])

  const switchDemoRole = useCallback(
    (role: 'admin' | 'staff') => {
      if (dataSource === 'api') {
        showToast('Sign out and log in with an Admin or Staff account to switch real RBAC roles.', 'info')
        return
      }
      const target = users.find((u) => u.role === role)
      if (!target) return
      setCurrentUser(target)
      showToast(`Switched preview role to ${target.name} (${target.role})`, 'info')
    },
    [dataSource, users, showToast],
  )

  const refreshAdminLogs = useCallback(async () => {
    if (dataSource !== 'api' || currentUser?.role !== 'admin') return
    try {
      const res = await apiClient.getAuditLogs()
      setAuditLogs(res.auditLogs)
    } catch {
      // Ignore refresh failures
    }
  }, [dataSource, currentUser])

  const moveLeadStage = useCallback(
    (leadId: string, newStatus: LeadStatus) => {
      if (dataSource === 'api') {
        apiClient
          .updateLeadStage(leadId, newStatus)
          .then((res) => {
            setLeads((prev) => prev.map((l) => (l.id === leadId ? res.lead : l)))
            showToast(`Lead moved to ${newStatus}`, 'success')
            void refreshAdminLogs()
          })
          .catch((err) => {
            showToast(err instanceof ApiClientError ? err.message : 'Failed to move stage', 'error')
          })
        return
      }

      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === leadId
            ? { ...lead, status: newStatus, updatedAt: new Date().toISOString() }
            : lead,
        ),
      )
      appendLocalAudit('lead.stage_changed', 'lead', leadId, `Moved lead to stage "${newStatus}".`)
      showToast(`Lead moved to ${newStatus}`, 'success')
    },
    [dataSource, appendLocalAudit, refreshAdminLogs, showToast],
  )

  const addLead = useCallback(
    (input: NewLeadInput) => {
      if (dataSource === 'api') {
        apiClient
          .createLead(input)
          .then((res) => {
            setLeads((prev) => [res.lead, ...prev])
            showToast('Lead saved to PostgreSQL', 'success')
            void refreshAdminLogs()
          })
          .catch((err) => {
            showToast(err instanceof ApiClientError ? err.message : 'Failed to save lead', 'error')
          })
        return
      }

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
      appendLocalAudit('lead.created', 'lead', newId, `Created lead "${input.name || 'Unknown'}".`)
      showToast('Lead added to pipeline', 'success')
    },
    [dataSource, currentUser, appendLocalAudit, refreshAdminLogs, showToast],
  )

  const updateLeadInterest = useCallback(
    (leadId: string, interest: string, reasonCode: FeedbackReasonCode, comment: string) => {
      if (dataSource === 'api') {
        apiClient
          .updateLead(leadId, { interest })
          .then((res) => {
            setLeads((prev) => prev.map((l) => (l.id === leadId ? res.lead : l)))
            showToast('Lead interest updated in PostgreSQL', 'success')
            void refreshAdminLogs()
          })
          .catch((err) => {
            showToast(err instanceof ApiClientError ? err.message : 'Update failed', 'error')
          })
        return
      }

      setLeads((prev) =>
        prev.map((lead) =>
          lead.id === leadId ? { ...lead, interest, updatedAt: new Date().toISOString() } : lead,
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
      appendLocalAudit('extraction.corrected', 'lead', leadId, `Updated interest to "${interest}" (${reasonCode}): ${comment}`)
      showToast('Lead field updated & feedback logged', 'success')
    },
    [dataSource, currentUser, appendLocalAudit, refreshAdminLogs, showToast],
  )

  const overrideLeadScore = useCallback(
    (leadId: string, newScoreRaw: string, reasonCode: FeedbackReasonCode, comment: string) => {
      const parsed = Math.max(0, Math.min(100, Number.parseInt(newScoreRaw, 10) || 0))

      if (dataSource === 'api') {
        apiClient
          .updateLead(leadId, { priorityScore: parsed, priorityOverrideReason: comment })
          .then((res) => {
            setLeads((prev) => prev.map((l) => (l.id === leadId ? res.lead : l)))
            showToast(`Priority score overridden to ${parsed}/100`, 'info')
            void refreshAdminLogs()
          })
          .catch((err) => {
            showToast(err instanceof ApiClientError ? err.message : 'Override failed', 'error')
          })
        return
      }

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
      appendLocalAudit('lead.score_overridden', 'lead', leadId, `Overrode priority score to ${parsed}: ${comment}`)
      showToast(`Priority score overridden to ${parsed}/100`, 'info')
    },
    [dataSource, currentUser, appendLocalAudit, refreshAdminLogs, showToast],
  )

  const sendManualMessage = useCallback(
    (conversationId: string, text: string, detectedLanguage: LanguageType = 'English') => {
      if (!text.trim()) return
      if (dataSource === 'api') {
        apiClient
          .createManualMessage(conversationId, {
            senderType: 'staff',
            text: text.trim(),
            detectedLanguage,
          })
          .then((res) => {
            setMessages((prev) => [...prev, res.message])
            showToast('Manual reply saved to PostgreSQL', 'success')
            void refreshAdminLogs()
          })
          .catch((err) => {
            showToast(err instanceof ApiClientError ? err.message : 'Failed to send message', 'error')
          })
        return
      }

      const msg: Message = {
        id: `msg-${Date.now()}`,
        conversationId,
        externalMessageId: `manual-${Date.now()}`,
        senderType: 'staff',
        textOriginal: text.trim(),
        textRedacted: text.trim(),
        detectedLanguage,
        receivedAt: new Date().toISOString(),
        processingStatus: 'processed',
        injectionFlagged: false,
        piiMaskedTokens: [],
      }
      setMessages((prev) => [...prev, msg])
      appendLocalAudit('message.created', 'lead', conversationId, 'Added manual staff message.')
      showToast('Manual reply added (mock)', 'success')
    },
    [dataSource, appendLocalAudit, refreshAdminLogs, showToast],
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
      appendLocalAudit('reply_draft.regenerated', 'reply_draft', draftId, 'Regenerated AI draft from approved sources.')
      showToast('Draft regenerated for human review', 'info')
    },
    [appendLocalAudit, showToast],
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
      appendLocalAudit(
        'reply_draft.approved',
        'reply_draft',
        draftId,
        `Draft ${status} by ${currentUser?.name ?? 'Staff'}.`,
      )
      showToast('Reply approved and queued (mock send)', 'success')
    },
    [drafts, currentUser, appendLocalAudit, showToast],
  )

  const rejectDraft = useCallback(
    (draftId: string) => {
      setDrafts((prev) =>
        prev.map((d) => (d.id === draftId ? { ...d, approvalStatus: 'rejected' } : d)),
      )
      appendLocalAudit('reply_draft.rejected', 'reply_draft', draftId, 'Draft rejected by staff.')
      showToast('Draft rejected and logged', 'warning')
    },
    [appendLocalAudit, showToast],
  )

  const recordDraftFeedback = useCallback(
    (messageId: string, reasonCode: FeedbackReasonCode) => {
      const run = aiRuns.find((r) => r.messageId === messageId)
      if (dataSource === 'api' && run) {
        apiClient
          .submitReviewerFeedback(run.id, {
            decision: reasonCode === 'correct' ? 'accepted' : 'rejected',
            reasonCode,
            comment: `Reviewer rating from UI: ${reasonCode}`,
          })
          .then((res) => {
            setFeedbackList((prev) => [res.feedback, ...prev])
            showToast(`Feedback persisted (${reasonCode})`, 'info')
            void refreshAdminLogs()
          })
          .catch((err) => {
            showToast(err instanceof ApiClientError ? err.message : 'Feedback error', 'error')
          })
        return
      }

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
      appendLocalAudit('ai_run.feedback_recorded', 'ai_run', fb.aiRunId, `Recorded feedback: ${reasonCode}`)
      showToast(`Feedback recorded (${reasonCode})`, 'info')
    },
    [dataSource, aiRuns, currentUser, appendLocalAudit, refreshAdminLogs, showToast],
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
      appendLocalAudit('follow_up.completed', 'follow_up', followUpId, 'Marked follow-up complete.')
      showToast('Follow-up marked complete', 'success')
    },
    [appendLocalAudit, showToast],
  )

  const snoozeFollowUp = useCallback(
    (followUpId: string) => {
      setFollowUps((prev) =>
        prev.map((fu) =>
          fu.id === followUpId && fu.status !== 'blocked_opt_out' ? { ...fu, status: 'snoozed' } : fu,
        ),
      )
      appendLocalAudit('follow_up.snoozed', 'follow_up', followUpId, 'Snoozed follow-up for 24h.')
      showToast('Follow-up snoozed', 'info')
    },
    [appendLocalAudit, showToast],
  )

  const addKnowledgeDocument = useCallback(
    (input: NewDocumentInput) => {
      if (dataSource === 'api') {
        apiClient
          .createKnowledgeDocument(input)
          .then((res) => {
            setDocuments((prev) => [res.document, ...prev])
            showToast(`Registered "${res.document.title}" in PostgreSQL`, 'success')
            void refreshAdminLogs()
          })
          .catch((err) => {
            showToast(err instanceof ApiClientError ? err.message : 'Only Admin can add docs', 'error')
          })
        return
      }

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
      appendLocalAudit('knowledge_document.added', 'knowledge_document', doc.id, `Added "${doc.title}" v${doc.version}.`)
      showToast(`Indexed "${doc.title}"`, 'success')
    },
    [dataSource, currentUser, appendLocalAudit, refreshAdminLogs, showToast],
  )

  const toggleUserRole = useCallback(
    (userId: string) => {
      if (currentUser?.role !== 'admin') return
      const target = users.find((u) => u.id === userId)
      if (!target) return
      const nextRole = target.role === 'admin' ? 'staff' : 'admin'

      if (dataSource === 'api') {
        apiClient
          .updateUserRole(userId, nextRole)
          .then((res) => {
            setUsers((prev) => prev.map((u) => (u.id === userId ? res.user : u)))
            showToast(`Updated ${res.user.name} to ${nextRole}`, 'info')
            void refreshAdminLogs()
          })
          .catch((err) => {
            showToast(err instanceof ApiClientError ? err.message : 'Failed to update role', 'error')
          })
        return
      }

      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u)))
      appendLocalAudit('user.role_updated', 'user', userId, 'Changed user RBAC role.')
      showToast('User role updated', 'info')
    },
    [dataSource, currentUser, users, appendLocalAudit, refreshAdminLogs, showToast],
  )

  return {
    dataSource,
    isSyncing,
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
    enterMockDemo,
    login,
    logout,
    switchDemoRole,
    moveLeadStage,
    addLead,
    updateLeadInterest,
    overrideLeadScore,
    sendManualMessage,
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
