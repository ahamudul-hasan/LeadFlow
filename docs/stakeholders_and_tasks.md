# Stakeholders, Affected Groups, and Core Tasks (Phase 0 — Step 1)

**Project:** AI LeadFlow CRM  
**Purpose:** Define everyone who uses or is affected by the system, what could go wrong for them, and the day-to-day staff/admin tasks the CRM must support *before* writing application code.

---

## 1. People Involved and Affected

### A. Direct System Users

| Group | Role in the System | What Could Go Wrong for Them | Responsible AI Protections |
|---|---|---|---|
| **Admin** | Manages user accounts and roles, uploads/updates approved knowledge-base documents, configures channels/AI settings, monitors AI Quality, and handles data export/deletion requests. | Misconfiguring RBAC or channel webhooks; uploading unverified/outdated fee docs or docs containing PII; failing to notice rising error rates in one language. | Role separation, versioned KB metadata (owner, version, effective date), per-language AI Quality dashboard, audit logs. |
| **Staff (Counsellors / Sales Team)** | Triages incoming enquiries across channels, inspects AI-extracted lead fields and scores, logs manual phone call notes, corrects AI mistakes, moves leads across pipeline stages, reviews/edits/approves AI reply drafts, and executes follow-ups. | **Automation bias** (blindly approving wrong AI extractions, wrong priority scores, or hallucinated fees/policies); missing urgent complaints buried behind automated scores; extra manual work if AI drafts are unnatural in Bangla/Banglish. | Visible `AIBadge`, `EvidencePanel`, `ConfidenceIndicator`, `ScoreBreakdown`, `AbstentionNotice`, un-preselected `ApprovalBar`, easy override/feedback controls. |

### B. People Affected by the System (Indirectly / External)

| Group | How They Interact or Are Affected | What Could Go Wrong for Them | Responsible AI Protections |
|---|---|---|---|
| **Individual Prospective Learners** | Send enquiries via WhatsApp, Facebook Messenger/comments, website chat, or phone about bootcamps, fellowships, fees, schedules, certificates, or discounts (e.g., students, non-technical professionals). | Misunderstood intent (especially in short/Banglish messages); quoted wrong fees, schedules, or certificate claims; ignored if given a low priority score; spammed by repeated follow-ups. | Strict RAG grounding + numeric check, abstention ("staff confirmation needed"), equal service target regardless of priority score, follow-up caps and `do_not_contact`. |
| **Corporate / Organisational Buyers** | HR managers or company owners requesting group quotes or onsite/online corporate training (e.g., 15–120 employees). | Wrong bulk discount/pricing promised by AI; slow escalation for high-value callback requests; company contact details exposed in logs or prompts. | Local PII redaction before LLM calls, human-only outbound approval, clear corporate/callback intent flagging. |
| **Existing Customers with Payment, Refund, or Support Issues** | Contact the team about missing payment confirmations (e.g., bKash payment sent without receipt) or urgent cancellation/refund disputes. | Treated as a normal new sales lead or replied to with a generic sales pitch; sensitive payment/transaction details sent to an external LLM or logs; delayed escalation leading to public complaints. | Deterministic masking of payment/transaction IDs and phone numbers, `complaint` / `support_issue` intent routing straight to high-visibility human review. |
| **Non-Lead Senders (Job Seekers & Spammers)** | Job applicants (e.g., intern enquiries) or automated spam messages entering public channels. | Job seekers treated as sales leads or harassed by follow-up jobs; spam polluting CRM pipeline metrics or triggering prompt injections. | Dedicated `job_application` and `spam_or_irrelevant` intents; spam exclusion from follow-ups; prompt-injection screening treating all inbound text as untrusted data. |
| **Language Communities (Bangla, Banglish, English, Mixed)** | Affected collectively by how well the CRM understands and responds in their preferred language/script. | Bangla or Banglish speakers receive systematically worse extraction accuracy, lower priority scores, or robotic/unnatural replies compared to English speakers. | Per-language evaluation metrics, counterfactual triple testing (same enquiry in Bangla/Banglish/English), forbidden-signal rules, native-speaker draft review. |
| **The Organisation (Owner / Business)** | Relies on the CRM to capture leads accurately, maintain trust, and run efficient follow-ups. | Reputational and financial harm from AI quoting unapproved fees/refunds/government-approval claims; customer data leaks; unexplainable decisions after an incident. | Human-in-the-loop approval gate, least-privilege AI design (no tool/send access), PII redaction, full `ai_runs` + `audit_logs` traceability. |

---

## 2. Most Common Staff Tasks

These are the core day-to-day workflows the UI and backend must make fast, clear, and safe:

1. **Find a new enquiry**
   - Open the unified inbox or dashboard queue, filter by channel (WhatsApp, Facebook, Website, Phone), status, language, or "needs human review" flags, and spot duplicate/repeat messages from the same customer.
2. **Read the message and extracted details**
   - View the conversation thread alongside AI-extracted fields (name, interest, intent, questions), server-detected contact details (with restricted access/masking where required), supporting evidence quotes, confidence levels, and the priority `ScoreBreakdown`.
3. **Correct wrong AI output**
   - Fix an incorrect language tag, intent, extracted field, or priority score using `OverrideDialog` / `ReviewerFeedback`, recording *why* it was wrong so the error feeds back into evaluation.
4. **Move a lead between stages**
   - Update lead status manually across `New → Contacted → Interested → Paid / Lost` (or mark non-sales / `do_not_contact`), knowing AI can never change `Paid` or `Lost` on its own.
5. **Review and approve a reply**
   - Inspect the AI reply draft alongside cited knowledge-base passages (`EvidencePanel`) or an `AbstentionNotice`, edit or rewrite if needed, and explicitly click Approve (or Reject) before anything is sent.
6. **See and handle follow-ups**
   - Check the Follow-up Centre for leads awaiting response (>48h), distinguish "we haven't replied yet" from "customer hasn't replied back," approve or snooze a follow-up draft, and respect caps and opt-outs.
7. **Review weekly performance**
   - Check weekly enquiry volume by channel, pipeline conversions, follow-up completion/overdue counts, and response times backed by verified database numbers.
8. **Handle manual phone notes & urgent non-sales escalations** *(supporting task)*
   - Log phone call notes/transcripts (noting customer awareness), immediately triage urgent payment/refund complaints, and archive/separate spam or job applications from sales follow-ups.

---

## 3. Core Admin Tasks

1. **Manage users, roles, and permissions** (Staff vs. Admin, restricting raw `text_original` and sensitive contact fields).
2. **Maintain the approved knowledge base** (upload versioned Bangla/English course, fee, and policy docs; retire stale versions).
3. **Monitor AI Quality & fairness** (review weekly override/edit/abstention rates and accuracy gaps across Bangla, Banglish, and English).
4. **Execute customer data rights** (correct, export, mark `do_not_contact`, or fully delete a customer's records and derived AI/checkpoint data).

---

## 4. Next Step

Use this stakeholder and task list as the input for **Step 2 (`docs/ai_boundaries.md`)** and **Step 3 (`docs/risk_register.md`)**, ensuring every risk listed in Section 1 maps to a boundary, mitigation, and test gate.
