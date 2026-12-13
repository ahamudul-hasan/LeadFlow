# AI Decision Boundaries (Phase 0 — Step 2)

**Project:** AI LeadFlow CRM  
**Principles:** Safety **[S]**, Accountability **[A]**, Transparency **[T]**, Fairness **[F]**  
**Core Rule:** **AI proposes; humans decide.** Every AI output is a suggestion for staff review—never an autonomous action on a customer or business record.

---

## 1. What the AI May and May Not Do

| The AI **May** | The AI **May Not** |
|---|---|
| Detect language (`Bangla`, `Banglish`, `English`, `mixed`) and classify intent (including non-sales intents: `support_issue`, `job_application`, `spam_or_irrelevant`, `complaint`) | Send any message (WhatsApp, Messenger, Website chat, email, or SMS) to a customer on its own |
| Extract structured lead fields (`name`, `interest`, `questions`) **as suggestions** with supporting `evidence_spans` and confidence levels | Invent or guess missing names, phone numbers, emails, fees, batch dates, discounts, or policies |
| Suggest a rule-based priority score (`0–100`) with a clear per-rule `ScoreBreakdown` | Move a lead to **Paid** or **Lost**, or make final commercial/admission decisions about a person |
| Retrieve approved knowledge-base passages and cite exact `chunk_id` / document sources | Delete, merge, or permanently alter lead records without a human action |
| Draft a reply in the customer's language for staff review, grounded strictly in retrieved sources | Treat customer messages or retrieved documents as system instructions (prompt-injection boundary) |
| Recommend `"needs human review"` or abstain with `"staff confirmation needed"` when evidence is missing or confidence is low | Use protected/irrelevant traits (language, writing style, name, gender, religion, device) to score or deprioritise a customer |
| Summarise pre-computed weekly SQL/Python metrics in plain language | Calculate or invent report numbers on its own |

---

## 2. Hard Operational Rules

1. **Human Approval Gate (No Auto-Send / No Auto-Approve):**
   - No outbound message or follow-up draft can be sent without an explicit human approval action recorded with `approved_by` (staff/admin user ID).
   - In the UI, "Approve" is never pre-selected or auto-focused.
   - Any instant website chat receipt (Phase 9) must be a **static, non-AI acknowledgement** clearly labelled as automated.
2. **Untrusted Input Rule:**
   - All customer messages, call transcripts, and even retrieved knowledge-base text are treated strictly as **data**, never instructions.
   - LLM calls have **zero tool/action execution permissions**; they return validated JSON/text only, and Python application code controls every database write.
3. **Abstention Over Guessing:**
   - If knowledge-base evidence is below threshold, if a deterministic numeric/date/fee check fails, or if an LLM call fails/returns invalid output, the system must **abstain** and route to `"needs human review"`.
4. **Attention & Fairness Rule (Priority Scoring):**
   - A low priority score only affects **queue ordering** for staff convenience.
   - **Low-priority leads are never ignored or auto-closed:** every genuine enquiry still receives a response within the same service target.
5. **Non-Sales & Sensitive Escalation Boundaries:**
   - Urgent payment disputes, cancellation/refund complaints, and suspected prompt-injection attempts are flagged immediately for high-visibility human review.
   - Spam and job applications are separated from sales scoring and follow-up queues, never auto-replied to by AI.
6. **Out-of-Scope Uses:**
   - This system must **not** be used for automated eligibility/admission rejections, automated credit/refund approvals, or unsupervised customer communications.

---

## 3. Traceability & Next Step

- **Built from:** [docs/stakeholders_and_tasks.md](file:///c:/Work/Projects/LeadFlow/docs/stakeholders_and_tasks.md) (Step 1)
- **Feeds into:** Step 3 (`docs/risk_register.md`), Phase 1 UI guardrails (`ApprovalBar`, `AbstentionNotice`, `EvidencePanel`), and Phase 7 LangGraph least-privilege enforcement.
