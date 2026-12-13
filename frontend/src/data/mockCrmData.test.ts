import { describe, expect, it } from 'vitest'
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
} from './mockCrmData'

describe('Step 8 TypeScript Contracts & Mock Data Coverage', () => {
  it('provides non-empty core and Responsible AI mock collections', () => {
    expect(mockUsers.length).toBeGreaterThan(0)
    expect(mockLeads.length).toBeGreaterThanOrEqual(10)
    expect(mockConversations.length).toBeGreaterThan(0)
    expect(mockMessages.length).toBeGreaterThan(0)
    expect(mockReplyDrafts.length).toBeGreaterThan(0)
    expect(mockFollowUps.length).toBeGreaterThan(0)
    expect(mockKnowledgeDocuments.length).toBeGreaterThan(0)
    expect(mockAIRuns.length).toBeGreaterThan(0)
    expect(mockReviewerFeedback.length).toBeGreaterThan(0)
    expect(mockAuditLogs.length).toBeGreaterThan(0)
    expect(mockAIQualityMetrics.byLanguage.length).toBeGreaterThanOrEqual(3)
    expect(mockWeeklyReportSummary.verifiedAgainstSql).toBe(true)
  })

  it('covers Bangla, Banglish, English, and non-sales cases', () => {
    const languages = new Set(mockMessages.map((m) => m.detectedLanguage))
    expect(languages.has('Bangla')).toBe(true)
    expect(languages.has('Banglish')).toBe(true)
    expect(languages.has('English')).toBe(true)

    const intents = new Set(mockLeads.map((l) => l.intent))
    expect(intents.has('support_issue')).toBe(true)
    expect(intents.has('job_application')).toBe(true)
    expect(intents.has('spam_or_irrelevant')).toBe(true)
    expect(intents.has('complaint')).toBe(true)
  })

  it('includes all required Responsible AI edge cases (abstention, override, correction, masked PII, injection, source quote)', () => {
    expect(mockReplyDrafts.some((d) => d.abstained && d.draftText.includes('Staff confirmation needed'))).toBe(true)
    expect(mockReplyDrafts.some((d) => !d.abstained && d.evidenceChunks.length > 0)).toBe(true)
    expect(mockAIRuns.some((r) => r.confidence === 'low')).toBe(true)
    expect(mockReviewerFeedback.some((f) => f.reasonCode === 'wrong_field')).toBe(true)
    expect(mockLeads.some((l) => l.priorityOverridden && Boolean(l.priorityOverrideReason))).toBe(true)
    expect(mockMessages.some((m) => m.piiMaskedTokens.length > 0 && m.textRedacted.includes('[PHONE_1]'))).toBe(true)
    expect(mockMessages.some((m) => m.injectionFlagged && m.processingStatus === 'injection_flagged')).toBe(true)
    expect(mockFollowUps.some((f) => f.status === 'blocked_opt_out')).toBe(true)
  })
})
