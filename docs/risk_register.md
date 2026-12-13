# Risk Register (Phase 0 — Step 3)

**Project:** AI LeadFlow CRM  
**Principles:** **[F]** Fairness · **[T]** Transparency · **[A]** Accountability · **[P]** Privacy · **[S]** Safety · **[SI]** Societal Impact  
**Living Document:** New recurring errors from `reviewer_feedback` (Step 41) and findings from red-teaming (Step 54) are added here with a regression test.

---

## 1. Identified Risks, Mitigations, and Test Locations

| ID | Risk | Principle(s) | Severity | Mitigation | Where Implemented | Where Tested | Status |
|---|---|---|---|---|---|---|---|
| **R1** | Bangla or Banglish messages understood worse than English | F, SI | High | Equal-richness mock/eval data, Bangla digit & spelling normalisation, multilingual embeddings, per-language evaluation against Gate 0 gap threshold, native-speaker draft review | Phase 1, 4, 6, 8, 10 | Phase 4, 5, 6, 8, 11 | Open |
| **R2** | AI quotes a wrong fee, batch date, discount, or policy | S, T | High | Grounded RAG prompts (answer only from retrieved chunks), relevance threshold abstention (`"staff confirmation needed"`), deterministic numeric/date check with Bangla/English digit normalisation | Phase 6, 7, 8 | Phase 6, 8, 11 | Open |
| **R3** | Prompt injection in a customer message or knowledge document | S | High | Delimiters framing text as untrusted data, strict Pydantic JSON output, zero LLM tools/side-effects, English/Bangla/Banglish injection screening that flags for human review | Phase 3, 6, 7 | Phase 3, 6, 11 | Open |
| **R4** | Phone numbers, emails, IDs, or payment details sent to LLM or logs | P | High | Deterministic local regex extraction & masking (`[PHONE_1]`, `[EMAIL_1]`, payment/NID patterns), separate `text_original` (restricted RBAC) vs `text_redacted`, strict logging policy | Phase 2, 3, 7, 9 | Phase 3, 9, 11 | Open |
| **R5** | Priority scoring favours or penalises certain customers unfairly | F, SI | Medium | Deterministic Python rubric using behaviour/intent signals only, explicit forbidden-signal list (name, gender, religion, language, spelling, device), queue-order-only attention rule | Phase 5 | Phase 5, 11 | Open |
| **R6** | Staff blindly approve AI drafts or extractions (automation bias) | S, T | High | `AIBadge`, `EvidencePanel`, `ConfidenceIndicator`, `ScoreBreakdown`, un-preselected `ApprovalBar` requiring deliberate click, edit-rate tracking | Phase 1, 8, 10 | Phase 1, 8 | Open |
| **R7** | Customers contacted too often or after opting out | SI, P | High | `do_not_contact` flag honoured on "stop"/opt-out, follow-up attempt cap, sensible contact hours, human approval required for follow-up drafts | Phase 2, 9, 10 | Phase 9, 10 | Open |
| **R8** | Nobody can explain or trace a wrong AI or human decision later | A | High | Persistent `ai_runs`, `reviewer_feedback`, append-only `audit_logs`, and LangGraph `thread_id` linking message → extraction → RAG → draft → human approval | Phase 2, 3, 7, 11 | Phase 2, 7, 11 | Open |
| **R9** | Duplicate webhook or scheduler run creates duplicate leads/replies/reminders | S | Medium | Unique `external_message_id` per channel, idempotency keys, single-worker APScheduler with DB lock/unique constraint on follow-up tasks | Phase 2, 7, 9, 10 | Phase 8, 9, 10, 11 | Open |
| **R10** | Stale or withdrawn knowledge-base documents cause outdated replies | S, T, A | Medium | Version/effective-date metadata on `knowledge_documents`, rebuilding/syncing both FAISS and `knowledge_chunks` on update or deletion | Phase 2, 6 | Phase 6, 11 | Open |
| **R11** | Urgent payment/refund complaints buried, or spam/job-seekers polluting sales pipeline | S, SI | Medium | Dedicated `complaint`, `support_issue`, `job_application`, and `spam_or_irrelevant` intents; high-visibility human review for complaints; excluding non-sales messages from sales scoring & follow-ups | Phase 4, 7, 10 | Phase 4, 7, 10 | Open |
| **R12** | LLM timeout, rate limit, or invalid JSON silently drops an enquiry | S | High | Single LLM wrapper with timeouts, safe-only retries, Pydantic validation, and automatic fallback to `"needs human review"` on any failure | Phase 3, 4, 7 | Phase 3, 7, 11 | Open |
| **R13** | Customer data remains in AI logs/checkpoints after deletion request | P, A | Medium | Data-rights deletion tool scrubs/anonymises customer names & identifiers across `leads`, `messages`, `reply_drafts`, `ai_runs`, `reviewer_feedback`, and LangGraph checkpoints while keeping PII-free audit entry | Phase 9 | Phase 9, 11 | Open |

---

## 2. Review & Update Cadence

- **Phase Gates (Gates 1–11):** Verify every risk assigned to that phase has passing automated or documented checks before advancing.
- **Weekly (Post-Phase 10):** Review the AI Quality dashboard (Step 50) for rising edit/correction/abstention rates per language and log new risks here.
- **Change Control (Step 56):** Any new failure found in production or red-teaming becomes a row here plus a test in `evaluation/` or `backend/tests/`.
