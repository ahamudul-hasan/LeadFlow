# Data & Privacy Policy (Phase 0 — Step 4)

**Project:** AI LeadFlow CRM  
**Principle:** **[P]** Privacy (data minimisation, purpose limitation, access control, safe retention & deletion)

---

## 1. Data Inventory, Purpose, and AI Visibility

| Data Item | Where Stored | Why Needed (Purpose) | Sent to LLM? | Access Level |
|---|---|---|---|---|
| **Customer Name** | `leads.name` | Identify the person for staff follow-up and personalised drafts | **Optional / Minimised** (allowed only for extraction when present in redacted text; never logged raw in server logs; see `decision_log.md` D-003) | Staff + Admin |
| **Phone Number** | `leads.phone` | Staff callback / WhatsApp follow-up | **Never** (extracted locally by regex and replaced with `[PHONE_1]` before LLM calls) | Staff + Admin (masked in AI views) |
| **Email Address** | `leads.email` | Staff email follow-up and record matching | **Never** (extracted locally by regex and replaced with `[EMAIL_1]` before LLM calls) | Staff + Admin (masked in AI views) |
| **Payment / Transaction IDs, NID, Card Numbers** | Stripped before AI; not needed in CRM lead fields | Customer support verification only if staff open original message | **Never** (redacted locally as `[PAYMENT_ID_1]`, `[ID_NUM_1]`, `[CARD_1]`) | Restricted (`text_original` role check) |
| **Raw Message Text / Call Notes** | `messages.text_original` | Ground-truth record for staff verification and dispute handling | **Never** | Restricted (authorised staff/admin only) |
| **Redacted Message Text** | `messages.text_redacted`, `ai_runs.input_redacted` | Safe input for language/intent detection, extraction, RAG query, and reply drafting | **Yes** (inside untrusted-data delimiters) | Staff + Admin |
| **Conversation Metadata** (`channel`, `external_id`, `received_at`, `consent_source`, `do_not_contact`) | `conversations`, `messages`, `leads` | Deduplication, response timing, opt-out enforcement, and consent tracking | **No** (except channel name if needed for tone rules) | Staff + Admin |
| **Staff Accounts & Audit Logs** | `users`, `audit_logs` | Authentication (argon2/bcrypt password hash), RBAC, and accountability | **Never** | Admin (audit logs); user auth only |

---

## 2. Retention & Deletion Policy

1. **Default Retention:** Active leads and conversation histories have a `retention_until` date (default: **12 months** after last activity unless converted or extended by consent; synthetic/demo data is reset at will).
2. **Opt-Out (`do_not_contact`):** If a customer says "stop" or asks not to be contacted, `do_not_contact = true` is set immediately; follow-up jobs and outbound draft sending are blocked for that lead.
3. **Customer Data Deletion & Correction (Step 47):**
   - Admins can export, correct, or delete a lead on request.
   - Deleting a lead removes `leads`, `conversations`, `messages` (`text_original` and `text_redacted`), and scrubs/anonymises customer identifiers (including names) across `reply_drafts`, `ai_runs`, `reviewer_feedback`, and LangGraph checkpoints.
   - `audit_logs` remains append-only and records the deletion event **without keeping any deleted personal content**.
4. **Knowledge Base Rule:** `knowledge_documents` and `knowledge_chunks` must contain **zero personal data** (no student lists, customer phone numbers, or private emails).

---

## 3. Access Control (RBAC) & Logging Rules

- **Admin:** Full user/role management, knowledge-base management, AI Quality dashboard, data export/deletion tools, and `audit_logs` view.
- **Staff:** Can view assigned/active leads, conversations, and AI suggestions, edit/approve drafts, and log phone notes. Restricted fields (`text_original` containing unmasked sensitive PII, admin settings, deletion tools) are enforced server-side.
- **Server Logs & Errors:** Never print API keys, database URLs, raw customer messages, phone numbers, emails, or payment IDs. Automated log-scan tests verify zero PII leakage in Phase 3.

---

## 4. Development Rule & Third-Party Service Checks

### A. Synthetic Data Only Rule
- During all development, testing, evaluation, and public portfolio demos, **only synthetic or fully fictional data** (such as `sample-enquiries.csv` and `evaluation/data/`) is permitted. Real customer messages, phone numbers, or payment details must never be loaded into dev/test environments.

### B. LLM Provider Check (Google Gemini API)
- **Terms Check:** Under Google's Gemini API Terms of Service, **Free Tier (unpaid)** inputs and outputs may be used by Google to improve its products and reviewed by human annotators, whereas **Paid Tier (Pay-As-You-Go with linked Cloud billing)** data is **not** used to train or improve Google models.
- **Project Policy:** Only synthetic data may be sent on a Free Tier key. Before handling any real user/customer enquiries in production, the project must run on a **Paid Tier** Gemini API key with billing enabled (recorded in [docs/decision_log.md](file:///c:/Work/Projects/LeadFlow/docs/decision_log.md)).

### C. Database Host Check (Neon PostgreSQL)
- **Region & Host:** Hosted on Neon AWS **`us-east-2`** (`ep-broad-salad-bdcz7fm3...us-east-2.aws.neon.tech`), SSL required (`sslmode=require`).
- **Access:** Restricted to the Neon project owner and local `.env` credentials (gitignored via `.gitignore`).
- **Branching & Safety:** Use separate Neon branches/databases for `dev` and `test`; keep `DATABASE_URL` and `DIRECT_DATABASE_URL` strictly out of Git; store **synthetic data only** on development/free-tier instances.
