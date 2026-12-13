export type ChannelType =
  | 'WhatsApp'
  | 'Facebook Messenger'
  | 'Facebook comment'
  | 'Website'
  | 'Phone'

export type LanguageType = 'Bangla' | 'Banglish' | 'English' | 'mixed' | 'unclear'

export type LeadStatus = 'New' | 'Contacted' | 'Interested' | 'Paid' | 'Lost'

export type PriorityBand = 'high' | 'medium' | 'low' | 'non_sales'

export type IntentType =
  | 'course_information'
  | 'fee_payment'
  | 'enrollment'
  | 'fellowship'
  | 'corporate_training'
  | 'complaint'
  | 'support_issue'
  | 'job_application'
  | 'spam_or_irrelevant'
  | 'general_question'
  | 'unclear'

export type ConfidenceLevel = 'high' | 'medium' | 'low'

export type UserRole = 'admin' | 'staff'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: string
}

export interface ScoreRuleBreakdown {
  rule: string
  label: string
  points: number
  matched: boolean
}

export interface Lead {
  id: string
  name: string | null
  phone: string | null
  email: string | null
  source: ChannelType
  interest: string | null
  intent: IntentType
  isNonSales: boolean
  status: LeadStatus
  priorityScore: number
  priorityBand: PriorityBand
  priorityReason: ScoreRuleBreakdown[]
  priorityOverridden: boolean
  priorityOverrideReason: string | null
  assignedTo: string | null
  doNotContact: boolean
  consentSource: string
  retentionUntil: string
  createdAt: string
  updatedAt: string
  lastContactAt: string | null
}

export interface Conversation {
  id: string
  leadId: string
  channel: ChannelType
  externalConversationId: string
  language: LanguageType
  needsHumanReview: boolean
  reviewReasons: string[]
  createdAt: string
  updatedAt: string
}

export type MessageSenderType = 'customer' | 'staff' | 'system'

export type MessageProcessingStatus =
  | 'processed'
  | 'needs_review'
  | 'injection_flagged'
  | 'abstained'
  | 'error'

export interface Message {
  id: string
  conversationId: string
  externalMessageId: string
  senderType: MessageSenderType
  textOriginal: string | null
  textRedacted: string
  detectedLanguage: LanguageType
  receivedAt: string
  processingStatus: MessageProcessingStatus
  injectionFlagged: boolean
  piiMaskedTokens: string[]
}

export interface EvidenceChunk {
  id: string
  documentId: string
  documentTitle: string
  version: string
  page: number
  chunkIndex: number
  text: string
  relevanceScore: number
}

export interface ExtractionSuggestion {
  name: string | null
  language: LanguageType
  interest: string | null
  intent: IntentType
  questions: string[]
  fieldConfidence: Record<string, ConfidenceLevel>
  evidenceSpans: Record<string, string>
  needsHumanReview: boolean
  reviewReason: string | null
}

export type DraftApprovalStatus =
  | 'pending'
  | 'approved'
  | 'edited_approved'
  | 'rejected'
  | 'abstained'

export interface ReplyDraft {
  id: string
  conversationId: string
  messageId: string
  draftText: string
  language: LanguageType
  approvalStatus: DraftApprovalStatus
  approvedBy: string | null
  editedByHuman: boolean
  abstained: boolean
  abstentionReason: string | null
  evidenceChunks: EvidenceChunk[]
  confidence: ConfidenceLevel
  createdAt: string
}

export type FollowUpStatus = 'due' | 'snoozed' | 'completed' | 'blocked_opt_out'

export type FollowUpCategory = 'we_never_replied' | 'customer_quiet'

export interface FollowUp {
  id: string
  leadId: string
  dueAt: string
  status: FollowUpStatus
  reason: string
  followUpCategory: FollowUpCategory
  suggestedDraft: string | null
  completedAt: string | null
  attemptNumber: number
  maxAttempts: number
}

export type DocumentProcessingStatus = 'indexed' | 'processing' | 'failed' | 'retired'

export interface KnowledgeDocument {
  id: string
  filename: string
  title: string
  source: string
  version: string
  effectiveDate: string
  language: 'Bangla' | 'English' | 'Bilingual'
  processingStatus: DocumentProcessingStatus
  chunkCount: number
  owner: string
  createdAt: string
}

export type AITaskType = 'extract' | 'score' | 'retrieve' | 'draft'

export interface AIRun {
  id: string
  workflowThreadId: string
  messageId: string
  task: AITaskType
  modelName: string
  promptVersion: string
  inputRedacted: string
  outputJson: ExtractionSuggestion | Record<string, string | number | boolean | null | string[]>
  evidenceChunkIds: string[]
  confidence: ConfidenceLevel
  abstained: boolean
  error: string | null
  createdAt: string
}

export type FeedbackDecision = 'accepted' | 'edited' | 'rejected'

export type FeedbackReasonCode =
  | 'correct'
  | 'wrong_field'
  | 'wrong_language'
  | 'hallucinated_field'
  | 'missed_field'
  | 'unsafe'
  | 'score_override'
  | 'other'

export interface ReviewerFeedback {
  id: string
  aiRunId: string
  reviewerId: string
  decision: FeedbackDecision
  correctedValue: string | null
  reasonCode: FeedbackReasonCode
  comment: string | null
  createdAt: string
}

export interface AuditLog {
  id: string
  userId: string | null
  actorName: string
  action: string
  entityType: 'lead' | 'reply_draft' | 'knowledge_document' | 'ai_run' | 'follow_up' | 'user'
  entityId: string
  details: string
  createdAt: string
}

export interface LanguageQualityMetric {
  language: LanguageType
  accuracyPct: number
  editRatePct: number
  abstentionRatePct: number
  totalRuns: number
}

export interface AIQualityMetrics {
  overallOverrideRatePct: number
  overallAbstentionRatePct: number
  overallCorrectionRatePct: number
  flaggedInjectionCount: number
  byLanguage: LanguageQualityMetric[]
  topErrorCategories: Array<{ reasonCode: FeedbackReasonCode; label: string; count: number }>
}

export interface WeeklyReportSummary {
  weekLabel: string
  totalEnquiries: number
  enquiriesByChannel: Array<{ channel: ChannelType; count: number }>
  leadsByStage: Array<{ status: LeadStatus; count: number }>
  followUpsCompleted: number
  followUpsOverdue: number
  medianResponseMinutes: number
  aiNarrative: string
  verifiedAgainstSql: boolean
}
