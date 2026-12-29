import type {
  AIRun,
  AuditLog,
  ChannelType,
  Conversation,
  FeedbackDecision,
  FeedbackReasonCode,
  KnowledgeDocument,
  LanguageType,
  Lead,
  LeadStatus,
  Message,
  ReviewerFeedback,
  User,
  UserRole,
} from '../types/crm'

export const AUTH_TOKEN_STORAGE_KEY = 'leadflow.auth.token'

export interface ApiErrorPayload {
  error?: {
    code?: string
    message?: string
  }
}

export class ApiClientError extends Error {
  status: number
  code: string

  constructor(message: string, status: number, code = 'api_error') {
    super(message)
    this.status = status
    this.code = code
  }
}

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token)
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken()
  const headers = new Headers(init.headers)
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(path, { ...init, headers })
  const text = await response.text()
  const parsed = text ? (JSON.parse(text) as T & ApiErrorPayload) : ({} as T & ApiErrorPayload)

  if (!response.ok) {
    throw new ApiClientError(
      parsed.error?.message ?? `Request failed (${response.status})`,
      response.status,
      parsed.error?.code ?? 'http_error',
    )
  }

  return parsed as T
}

export interface DashboardMetricsResponse {
  metrics: {
    totalEnquiries: number
    newLeads: number
    contactedLeads: number
    interestedLeads: number
    paidCustomers: number
    lostLeads: number
    followUpsDue: number
    needsReviewCount: number
    byChannel: Record<string, number>
  }
}

export const apiClient = {
  login(email: string, password: string) {
    return requestJson<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  },
  logout() {
    return requestJson<{ status: string }>('/api/auth/logout', { method: 'POST' })
  },
  getMe() {
    return requestJson<{ user: User }>('/api/auth/me')
  },
  getUsers() {
    return requestJson<{ users: User[] }>('/api/auth/users')
  },
  updateUserRole(userId: string, role: UserRole) {
    return requestJson<{ user: User }>(`/api/auth/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    })
  },
  getDashboardMetrics() {
    return requestJson<DashboardMetricsResponse>('/api/dashboard/metrics')
  },
  getLeads() {
    return requestJson<{ leads: Lead[] }>('/api/leads')
  },
  createLead(input: {
    name?: string
    phone?: string
    email?: string
    source: ChannelType
    interest?: string
  }) {
    return requestJson<{ lead: Lead }>('/api/leads', {
      method: 'POST',
      body: JSON.stringify(input),
    })
  },
  updateLead(
    leadId: string,
    patch: {
      interest?: string
      priorityScore?: number
      priorityOverrideReason?: string
      doNotContact?: boolean
    },
  ) {
    return requestJson<{ lead: Lead }>(`/api/leads/${leadId}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    })
  },
  updateLeadStage(leadId: string, status: LeadStatus) {
    return requestJson<{ lead: Lead }>(`/api/leads/${leadId}/stage`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
  },
  getConversations() {
    return requestJson<{ conversations: Conversation[] }>('/api/conversations')
  },
  getConversationMessages(conversationId: string) {
    return requestJson<{ messages: Message[] }>(`/api/conversations/${conversationId}/messages`)
  },
  createManualMessage(
    conversationId: string,
    payload: { senderType: 'customer' | 'staff'; text: string; detectedLanguage: LanguageType },
  ) {
    return requestJson<{ message: Message }>(`/api/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  getKnowledgeDocuments() {
    return requestJson<{ documents: KnowledgeDocument[] }>('/api/knowledge/documents')
  },
  createKnowledgeDocument(input: {
    filename: string
    title: string
    language: 'Bangla' | 'English' | 'Bilingual'
    version: string
  }) {
    return requestJson<{ document: KnowledgeDocument }>('/api/knowledge/documents', {
      method: 'POST',
      body: JSON.stringify(input),
    })
  },
  getAIRuns() {
    return requestJson<{ aiRuns: AIRun[] }>('/api/ai-runs')
  },
  submitReviewerFeedback(
    aiRunId: string,
    payload: {
      decision: FeedbackDecision
      reasonCode: FeedbackReasonCode
      correctedValue?: string | null
      comment?: string | null
    },
  ) {
    return requestJson<{ feedback: ReviewerFeedback }>(`/api/ai-runs/${aiRunId}/feedback`, {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
  getAuditLogs() {
    return requestJson<{ auditLogs: AuditLog[] }>('/api/audit-logs')
  },
}
