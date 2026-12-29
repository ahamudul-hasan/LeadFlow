## AI LeadFlow CRM — Step-by-Step Roadmap (Responsible AI Edition)

**Project:** AI LeadFlow CRM — an AI-assisted, multichannel lead management system
**Languages supported:** Bangla, Banglish, English
**Stack:** React + TypeScript · Flask · Neon PostgreSQL · LangGraph · Gemini · LangChain + FAISS (details in the "Tech stack and build order" section)

**Main goal:** Help a team collect enquiries, understand customers, manage leads, prepare replies, and follow up without losing conversations — **while keeping AI fair, transparent, accountable, private, safe, and beneficial to the people it affects.**

---

## How to use this roadmap

> [!NOTE]
> **Scope check:** This is a full **13-week, 60-step production/portfolio roadmap** built around Responsible AI gates. If you are working against a short deadline (such as the 72-hour sprint in [BIAI-AI-Intern-Round2-Brief.md](file:///c:/Work/Projects/LeadFlow/BIAI-AI-Intern-Round2-Brief.md)), do **not** try to finish all 60 steps in 72 hours — treat that sprint as a minimal MVP slice (simple UI + AI extraction/reply + sample data + Loom demo) and use this roadmap to build out the full Responsible AI system afterward.

This roadmap is built around the six Responsible AI principles from your notes. They are **not a final documentation step**. They are built into every phase, tested in every phase, and checked at a **Responsible AI Gate** before you move on.

**Working with an AI coding agent:** Steps are numbered 1 to 60 so you can give them to your agent one at a time. When you set up `docs/` in Step 6, place this roadmap (and an optional `AI_LeadFlow_Agent_Playbook.md` prompt guide if you create one) in `docs/` so the agent can read them.

**Principle tags used throughout:**

| Tag            | Principle       | One-line meaning for this project                                                              |
| -------------- | --------------- | ---------------------------------------------------------------------------------------------- |
| **[F]**  | Fairness        | Bangla, Banglish and English customers get equal quality of understanding, scoring and replies |
| **[T]**  | Transparency    | Staff can see *what* the AI recommended, *why*, and from *which evidence*                |
| **[A]**  | Accountability  | Every AI output and every human decision is recorded, traceable and correctable                |
| **[P]**  | Privacy         | The AI sees and stores only the personal data it needs                                         |
| **[S]**  | Safety          | AI can only propose; humans decide. Untrusted input cannot control the AI                      |
| **[SI]** | Societal impact | The system must not create unfair outcomes for a language community or spam/pressure customers |

**Golden rules for the whole project**

1. **AI proposes, humans decide.** The AI never sends a message, changes a lead to *Paid* or *Lost*, or deletes anything on its own.
2. **Customer messages are untrusted data, never instructions.**
3. **When evidence is missing, the AI says so.** It abstains and routes to a human instead of guessing.
4. **No phase is "done" until its Responsible AI Gate is passed.**
5. **Use synthetic or consented data only** during development and in the public portfolio.
6. **Test-first for AI:** the evaluation dataset is created *before* the AI features, and a test set is locked so you cannot tune prompts against it.

---

## Roadmap at a glance

| Phase | Name                                      | Main result                                                          | Est. time  |
| ----- | ----------------------------------------- | -------------------------------------------------------------------- | ---------- |
| 0     | Foundations and Responsible AI design     | Scope, AI boundaries, risk register, data policy, evaluation dataset | Week 1     |
| 1     | Frontend with mock data                   | Complete UI, including transparency and override components          | Weeks 2–3 |
| 2     | Backend, database, security foundations   | Flask API, PostgreSQL, RBAC, audit log, AI-run tables                | Weeks 3–4 |
| 3     | Privacy and safety layer                  | PII redaction, prompt-injection defenses, safe LLM service           | Week 5     |
| 4     | AI message understanding                  | Validated extraction, language and intent, per-language evaluation   | Week 5–6  |
| 5     | Explainable lead scoring                  | Rubric-based scoring with fairness tests                             | Week 6     |
| 6     | RAG with FAISS                            | Grounded answers, abstention, multilingual retrieval tests           | Weeks 7    |
| 7     | LangGraph workflow                        | One controlled workflow with abstention and human approval           | Weeks 7–8 |
| 8     | Conversation history and replies          | Contextual drafts, evidence view, reviewer feedback                  | Week 9     |
| 9     | Channel integrations                      | Website chat, Meta test integrations, phone notes, customer rights   | Week 10    |
| 10    | Follow-ups, reports, AI quality dashboard | Non-spammy reminders, verified reports, fairness monitoring          | Week 11    |
| 11    | Hardening and Responsible AI evaluation   | Failure tests, red-team, full evaluation, sign-off                   | Week 12    |
| 12    | Deployment and portfolio                  | Demo, README, system card, video                                     | Week 13    |

> These times are estimates for consistent part-time work, not deadlines. Finish and test each phase before the next one.

---

## Tech stack and build order

### Build order: frontend first

1. **Phase 0 — Planning only.** AI boundaries, risk register, data policy, evaluation dataset. No application code.
2. **Phase 1 — Frontend with mock data.** The full UI is built and approved with no backend.
3. **Phase 2 onward — Backend, then AI.** Flask and the database come only after the design is approved; AI features are added one at a time.

The TypeScript types you define in Phase 1 (lead, message, reply draft, AI run, feedback) become the contract for the Flask API and the database schema in Phase 2. This keeps the frontend work from being thrown away.

### The stack

| Tool                         | Role in this project                                                                                                                        | Used in phases  |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| **React + TypeScript** | Frontend: inbox, pipeline, AI reply assistant, AI Quality page                                                                              | 1, 2 and onward |
| **Flask**              | Backend: REST API, authentication, webhooks, runs the LangGraph workflow                                                                    | 2 and onward    |
| **Neon PostgreSQL**    | Main database: leads, messages, drafts, audit logs, `ai_runs`, `reviewer_feedback`, chunk metadata; can also hold LangGraph checkpoints | 2 and onward    |
| **Gemini**             | The LLM: extraction, intent, reply drafts, report narrative (always through one safe LLM service)                                           | 3 and onward    |
| **LangChain + FAISS**  | RAG: document loaders, text splitters, embeddings wrapper and the FAISS vector store                                                        | 6               |
| **LangGraph**          | AI workflow orchestration: branching, abstention routes, human-approval pause, persistence                                                  | 7               |

**Supporting tools (my suggestions; swap if you prefer):** Tailwind CSS for styling, a local multilingual sentence-transformers model for embeddings (used through LangChain), APScheduler for the follow-up job, pytest and Vitest for tests.

### Notes for using these tools responsibly

**Neon PostgreSQL**

- Use separate databases or Neon branches for development, testing and the demo. Never test against data you care about. **[P]**
- Keep the connection string only in `.env` (SSL required). Never commit it. **[P]**
- Neon may pause idle databases, so the first request after a quiet period can be slow. Add connection timeouts and a retry for connection errors in Flask.
- Use a direct (non-pooled) connection for migrations. If the LangGraph Postgres checkpointer gives errors on a pooled connection, switch it to a direct connection.
- Check Neon's current free-tier limits and data region before relying on them, and use synthetic data only on any free tier.

**LangChain + FAISS**

- FAISS is only the vector index. Chunk text, document ID, version and page live in PostgreSQL (`knowledge_chunks`); store those IDs in the LangChain document metadata so every answer can be traced to its source. **[T] [A]**
- LangChain's saved FAISS index uses Python pickle files. Only load index files your own build script created, and never accept an index upload from a user. **[S]**
- Hosting disks can be temporary. Keep a script that rebuilds the index from the source documents.
- Use LangChain only for loading, splitting, embeddings and the vector store. Keep orchestration in LangGraph and **do not use tool-using LangChain agents**. This keeps the rule that the LLM can only return data and never take actions. **[S]**

**Gemini**

- Call it through one LLM service (either the Google SDK or LangChain's Gemini integration). All redaction, delimiting, validation and `ai_runs` logging happen there. **[P] [S] [A]**

---

# Phase 0 — Foundations and Responsible AI design

**Goal:** Decide what the system may and may not do *before* writing code.

### Step 1. Define the people involved

> **What this step does:** Lists everyone who uses the CRM or is affected by it—staff, admins, customers, language groups, and the business—plus their daily tasks.
> **Why it matters:** Knowing who can be harmed (for example, misunderstood customers or over-trusting staff) stops you from designing features that only work for developers.

Besides users, list everyone the system **affects**.

| Group                                                     | Role in the system                        | What could go wrong for them                           |
| --------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------ |
| Admin                                                     | Manages users, settings, knowledge base   | Misconfiguration, excessive access                     |
| Staff                                                     | Reviews enquiries, approves replies       | Over-trusting the AI (automation bias)                 |
| Customers                                                 | Send enquiries; never see the AI directly | Misunderstood, deprioritised, spammed, privacy exposed |
| Language communities (Bangla, Banglish, English speakers) | Affected as groups                        | Systematically worse service in one language           |
| The organisation                                          | Owns the system                           | Wrong fees quoted, reputational harm, data leak        |

Write the most common staff tasks: find a new enquiry, read the message and extracted details, correct wrong AI output, move a lead between stages, review and approve a reply, see follow-ups, review weekly performance.

### Step 2. Write the AI decision boundaries (**[S] [A]**)

> **What this step does:** Sets a strict list of what the AI is allowed to suggest versus what it is never allowed to do on its own.
> **Why it matters:** Prevents the AI from auto-sending wrong messages, inventing fees, or marking someone Paid/Lost without a human checking first.

Create `docs/ai_boundaries.md`.

| The AI **may**                                      | The AI **may not**                             |
| --------------------------------------------------------- | ---------------------------------------------------- |
| Detect language and intent                                | Send any message to a customer                       |
| Extract fields (name, phone, interest) as *suggestions* | Invent names, phone numbers, fees, dates or policies |
| Suggest a priority score with reasons                     | Move a lead to *Paid* or *Lost*                  |
| Retrieve knowledge-base passages and cite them            | Delete or merge leads without a human                |
| Draft a reply for staff review                            | Treat customer text as instructions                  |
| Recommend "needs human review"                            | Make final decisions about a person                  |

### Step 3. Create the risk register (**all principles**)

> **What this step does:** Writes down the main things that could go wrong with the AI (bias, wrong prices, leaked data, prompt hacking) and plans how to prevent and test each one.
> **Why it matters:** Turns vague worries into a concrete safety checklist you can verify as you build.

Create `docs/risk_register.md`. Start with these rows and add more as you learn.

| Risk                                                             | Principle | Mitigation                                                       | Where tested      |
| ---------------------------------------------------------------- | --------- | ---------------------------------------------------------------- | ----------------- |
| Bangla/Banglish understood worse than English                    | F, SI     | Per-language evaluation, gap threshold                           | Phase 4, 5, 6, 11 |
| AI quotes a wrong fee or date                                    | S, T      | Grounded answers, abstention, numeric check against sources      | Phase 6           |
| Prompt injection in a customer message                           | S         | Delimiting, structured output, no tools for LLM, injection tests | Phase 3, 11       |
| Phone numbers, emails or payment details sent to the LLM or logs | P         | Redaction, log policy                                            | Phase 3, 11       |
| Scoring favours some customers unfairly                          | F, SI     | Allowed/forbidden signal list, counterfactual tests              | Phase 5           |
| Staff blindly approve AI drafts                                  | S, T      | Evidence panel, edit tracking, no auto-approve                   | Phase 1, 8        |
| Customers contacted too often or after opting out                | SI, P     | Follow-up caps, do-not-contact flag                              | Phase 10          |
| Nobody can explain a wrong decision later                        | A         | `ai_runs`, `reviewer_feedback`, `audit_logs`               | Phase 2, 11       |
| Duplicate webhook creates duplicate leads/replies                | S         | Idempotency keys                                                 | Phase 9, 11       |

### Step 4. Write the data and privacy plan (**[P]**)

> **What this step does:** Maps out what personal customer information is collected, why it is needed, who can view it, how it is deleted, and checks the privacy rules of Gemini and Neon.
> **Why it matters:** Protects customer phone numbers and messages from unnecessary exposure and ensures real customer data is never sent to free AI tiers that train on your inputs.

Create `docs/data_policy.md`:

- **Data inventory:** name, phone, email, message text, call notes, conversation metadata.
- **Purpose:** why each item is needed (for example, phone is needed so staff can call back; the LLM does **not** need it to classify intent).
- **Retention:** how long each item is kept and how it is deleted.
- **Access:** who can see what (RBAC).
- **Development rule:** use synthetic data only.
- **LLM provider check:** read the current data-use terms of the Gemini tier you plan to use. Do not send real customer data on a tier whose terms allow your content to be used for model improvement. Keep this decision in `docs/decision_log.md`.
- **Database host check (Neon):** note the region, who has access to the Neon project, and that only synthetic data is stored while developing.

### Step 5. Build the evaluation dataset *first* (**[F] [S]**)

> **What this step does:** Creates a realistic set of synthetic test messages in Bangla, Banglish, and English—including tricky edge cases—and splits off a locked test set before building AI features.
> **Why it matters:** Prevents you from "cheating" by only testing easy English examples after the fact, and lets you measure language fairness honestly.

You will test the AI many times; build the test data now.

1. Start from the 20 seed enquiries (add them to `evaluation/data/`), and expand with synthetic examples to **at least 90–120 items (30+ per language)** *before* running per-language percentage evaluations in Phase 4 — 20 items split across dev/test is too small and makes metrics jump wildly on a single example. Expand toward 150–200 over time.
2. Label each with: language, intent (including non-sales categories like support issues, job applications, and spam/irrelevant messages), expected extracted fields, expected priority band, "answerable from knowledge base? (yes/no)", and whether it contains PII or an injection attempt.
3. Include these special groups:
   - **Counterfactual triples:** the *same* enquiry written in Bangla, Banglish and English (for fairness tests).
   - Code-mixed messages, spelling variations, short messages, multi-request messages.
   - Missing name/phone, ambiguous intent, non-sales messages (support, spam, job seekers), and questions with **no** answer in the knowledge base.
   - **Prompt-injection messages** in English, Bangla and Banglish.
   - Messages containing phone numbers, emails, payment or ID numbers.
4. **Split the data:** a *development set* (you may tune prompts on it) and a *locked test set* (never tune on it; use it only at gates and releases).
5. Use synthetic or fully anonymised data only.

### Step 6. Set up the repository

> **What this step does:** Organizes your Git project folders, documentation directory, evaluation folders, and secret-ignoring rules.
> **Why it matters:** Keeps API keys and database passwords out of GitHub while giving your team and coding tools a clean place to work.

- Git repository, `.gitignore`, `.env.example`. Never commit `.env` or API keys.
- Create `docs/` with `ai_boundaries.md`, `risk_register.md`, `data_policy.md`, `decision_log.md`.
- Create `evaluation/` with `data/`, `scripts/`, `results/`.

### ✅ Responsible AI Gate 0

- [x] AI boundaries written and agreed.
- [x] Risk register has at least 9 risks, each with a mitigation and a test location.
- [x] Data policy written; LLM provider terms checked.
- [x] Evaluation dataset exists with a locked test set and counterfactual triples.
- [x] Fairness target defined (for example: "accuracy gap between any two languages must stay within X percentage points"). Choose X now, before you see results.

---

# Phase 1 — Frontend with mock data

**Goal:** Build and approve the full user experience *including* the Responsible AI interface elements. Do not start backend or AI work until this is approved.

### Step 7. Choose the visual direction

> **What this step does:** Picks the overall look, layout, readable Bangla/English fonts, accessible icon+text badges, and standard loading/empty/error screen states.
> **Why it matters:** Makes Bangla and Banglish messages easy for staff to read all day without eye strain, clipped text, or confusing color-only status indicators.

- Clean, professional CRM design; dark theme optional, but keep text readable.
- Consistent sidebar, spacing, typography, border radius and button styles.
- Consistent status colours; never rely on colour alone (add text/icons).
- Loading, empty, success and error states on every page.
- Usable on desktop and tablet.
- **Bangla text must render well:** choose a font with good Bangla support and test long Bangla messages, mixed Bangla/English text and line wrapping. **[F] [SI]**

### Step 8. Define TypeScript types and create realistic mock data

> **What this step does:** Defines the exact shape of your CRM data (leads, messages, drafts, AI logs) and creates rich fake Bangla, Banglish, and English examples—including mistakes and edge cases.
> **Why it matters:** Lets you test the full user experience (including abstentions, masked data, and prompt tricks) before building the backend, and becomes the blueprint for your database.

Define your shared TypeScript interfaces first (`Lead`, `Message`, `Conversation`, `ReplyDraft`, `FollowUp`, `KnowledgeDocument`, `AIRun`, `ReviewerFeedback`, `AuditLog`) — these become the contract for your Flask API and PostgreSQL schema in Phase 2. Then create realistic mock data covering:

- Bangla, Banglish and English messages with equal richness (not mostly English), plus non-sales cases (support, spam, job seeker).
- Mock cases for: abstention, low confidence, a wrong AI extraction that staff corrects, an overridden score, a masked-PII message, and a message that tries to give the AI instructions (it must display safely as plain text).
- A draft that quotes a source and a draft that says "staff confirmation needed."

### Step 9. Build the Responsible AI and shared interface components

> **What this step does:** Builds reusable UI building blocks—like "AI Suggested" badges, source-proof boxes, confidence indicators, masked-data viewers, and human approval bars.
> **Why it matters:** Stops staff from blindly trusting AI guesses by putting evidence, uncertainty, and manual edit/reject controls on every screen by default.

Build these *before* building full pages so every page reuses them. Each Responsible AI component maps to a principle:

| Component               | Purpose                                                                                                             | Principle |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- | --------- |
| `AIBadge`             | Clearly marks any AI-generated text, score or extraction                                                            | T         |
| `EvidencePanel`       | Shows the knowledge-base passages and the source document behind a draft or answer                                  | T         |
| `ConfidenceIndicator` | Shows high / medium / low certainty in plain words                                                                  | T         |
| `AbstentionNotice`    | Shows "Not enough evidence — staff confirmation needed" instead of a guess                                         | T, S      |
| `ScoreBreakdown`      | Lists *why* a lead has its priority (each rule and its points)                                                    | T, F      |
| `OverrideDialog`      | Lets staff change AI output and choose a reason                                                                     | A         |
| `ReviewerFeedback`    | One-click "correct / wrong field / wrong language / unsafe" feedback                                                | A         |
| `RedactedText`        | Shows masked personal data (for example `[PHONE]`) where the AI saw masked text; staff with permission can reveal | P         |
| `ApprovalBar`         | Approve / edit / reject; **approve is never pre-selected or auto-focused**                                    | S         |

Also build the usual shared components: sidebar, page header, metric card, status and priority badges, lead card, data table, search/filter bar, message bubble, customer details panel, confirmation dialog, toast, empty state, loading skeleton.

### Step 10. Build the pages (mock data only)

> **What this step does:** Assembles all the CRM screens (dashboard, inbox, pipeline, follow-ups, knowledge base, reports, and AI quality monitor) using the fake data and reusable components.
> **Why it matters:** Lets you click through the whole product and fix confusing workflows early—before spending weeks wiring up databases and AI.

Build one page at a time using the shared components and mock data from Steps 8–9:

**A. Login:** email, password, validation, error state.

**B. Dashboard:** total enquiries, new leads, interested leads, paid customers, follow-ups due, recent activity, weekly enquiry chart, high-priority leads.

**C. Lead pipeline (Kanban):** New, Contacted, Interested, Paid, Lost. Lead cards with name, source, interest, priority, last activity. Search, filters, drag between stages, details panel.

**D. Leads table:** name, phone, source, interest, status, priority, last contact; search, sort, filter, add and edit leads.

**E. Unified inbox:** conversation list (left), conversation (middle), customer and lead details (right). Channel indicator (WhatsApp, Messenger, Website, Phone), timestamps, AI summary and extracted details.

**F. AI reply assistant:** original message, generated draft, detected language, edit / regenerate / discard / approve (mock state only).

**G. Follow-up centre:** due leads, reason, suggested draft, mark complete, snooze.

**H. Knowledge base:** add document, name, upload date, processing and indexing status.

**I. Reports:** enquiries by channel, leads by stage, conversion numbers, follow-ups completed/overdue, AI-generated weekly summary.

**J. Settings and activity log:** user and role management, channel status, AI settings, audit log.

**K. AI Quality page (admin) — new:** override rate, abstention rate, correction rate, and accuracy **by language** (mock numbers for now). **[F] [A]**

### Step 11. Review the design

> **What this step does:** Tests every screen on desktop and tablet sizes and checks whether a first-time user can tell why the AI suggested each score or reply.
> **Why it matters:** Catches usability flaws and "automation bias" (making it too easy to approve without reading) before locking in the backend design.

Check:

- All navigation, search, filters, Kanban moves, lead edits, conversation selection and draft approval work on mock data.
- Layouts work at several screen sizes; empty/loading/error states look correct.
- **Automation-bias check:** a reviewer can easily see evidence, easily edit, and easily reject. Approval requires a deliberate click.
- A new user can explain, from the screen alone, *why* the AI suggested a reply or a priority.

### ✅ Responsible AI Gate 1

- [x] The complete user journey can be demonstrated without a backend.
- [x] Every AI output on screen is labelled and has visible evidence, reasons, or an abstention state. **[T]**
- [x] Every AI output can be corrected, overridden or rejected by staff. **[A] [S]**
- [x] Bangla, Banglish and English display correctly. **[F]**
- [ ] The design is approved.

---

# Phase 2 — Backend, database and security foundations

**Goal:** A working Flask + PostgreSQL system with audit trails and access control built in from day one.

### Step 12. Create the project structure

> **What this step does:** Organizes the backend, frontend, knowledge base, evaluation, and documentation folders into clean, separate areas.
> **Why it matters:** Keeps safety guardrails, AI prompts, database models, and channel webhooks neatly separated so changes in one part don't break everything else.

```text
ai-leadflow-crm/
├── frontend/
│   └── src/ (components, pages, features, services, hooks, types)
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── models/
│   │   ├── services/
│   │   ├── ai/
│   │   │   ├── guardrails/        # PII redaction, injection screening, output validation
│   │   │   ├── prompts/           # versioned prompt files
│   │   │   ├── extraction/
│   │   │   ├── scoring/
│   │   │   ├── rag/
│   │   │   └── workflow/          # LangGraph
│   │   ├── integrations/
│   │   ├── tasks/
│   │   └── utils/
│   ├── tests/
│   ├── config.py
│   └── run.py
├── knowledge_base/
│   ├── source_documents/
│   └── faiss_index/
├── evaluation/
│   ├── data/                      # dev set + locked test set
│   ├── scripts/
│   └── results/
├── docs/                          # ai_boundaries, risk_register, data_policy, decision_log
├── .env.example
└── README.md
```

### Step 13. Configure Flask

> **What this step does:** Sets up the backend web server with consistent error responses, input checks, and a simple health-check route.
> **Why it matters:** Gives the frontend a reliable server foundation that never leaks raw customer messages or secret keys in error messages.

- Virtual environment, environment variables, CORS for the dev frontend.
- Health-check endpoint.
- Blueprints per feature area.
- Consistent error format and request validation on every endpoint.
- **[P]** Make sure error responses and server logs never include raw message text or secrets.

### Step 14. Design the PostgreSQL database

> **What this step does:** Creates the main CRM tables (leads, messages, drafts, follow-ups) alongside special audit tables that record every AI decision and human correction.
> **Why it matters:** Ensures nothing is lost and gives you a permanent paper trail showing what the AI saw, what it suggested, and who approved or fixed it.

First create your **Neon** project, with separate dev and test databases (or branches), and put the connection strings in `.env`. Derive the schema from the TypeScript types you defined in Phase 1.

Use migrations so schema changes are repeatable. Add foreign keys, indexes, uniqueness rules and timestamps.

**Core tables**

| Table                   | Key fields                                                                                                                                                                                           |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`               | id, name, email, password_hash, role, created_at                                                                                                                                                     |
| `leads`               | id, name, phone, email, source, interest, status, priority_score, priority_reason, assigned_to, `do_not_contact`, `consent_source`, `retention_until`, created_at, updated_at, last_contact_at |
| `conversations`       | id, lead_id, channel, external_conversation_id, created_at, updated_at                                                                                                                               |
| `messages`            | id, conversation_id, external_message_id (unique per channel), sender_type, `text_original` (restricted access), `text_redacted`, detected_language, received_at, processing_status              |
| `follow_ups`          | id, lead_id, due_at, status, reason, completed_at, attempt_number                                                                                                                                    |
| `reply_drafts`        | id, conversation_id, message_id, draft_text, language, approval_status, approved_by, edited_by_human (bool), created_at                                                                              |
| `knowledge_documents` | id, filename, source, version, effective_date, language, processing_status, created_at                                                                                                               |
| `audit_logs`          | id, user_id (null for system), action, entity_type, entity_id, details, created_at                                                                                                                   |

**New Responsible AI tables**

| Table                                   | Purpose                                               | Key fields                                                                                                                                                                                                  |
| --------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ai_runs` **[A] [T]**           | One row per AI task so any output can be investigated | id, workflow_thread_id, message_id, task (extract / score / retrieve / draft), model_name, prompt_version, input_redacted, output_json, evidence_chunk_ids, confidence, abstained (bool), error, created_at |
| `reviewer_feedback` **[A] [F]** | Records what humans did with each AI output           | id, ai_run_id, reviewer_id, decision (accepted / edited / rejected), corrected_value, reason_code, comment, created_at                                                                                      |
| `knowledge_chunks` **[T]**      | Traceability for RAG                                  | id, document_id, chunk_index, page, text, embedding_model, faiss_position                                                                                                                                   |

> `audit_logs` should be append-only: the application's database role should be able to insert but not update or delete.

### Step 15. Add authentication, roles and audit logging first (**[A] [P] [S]**)

> **What this step does:** Adds secure login, separates Admin and Staff permissions, protects sensitive customer fields, and logs every important create/update/approval action.
> **Why it matters:** Security and accountability are much harder to bolt on later—building them first ensures no unprotected endpoints ever exist.

- Hash passwords with a suitable library (bcrypt or argon2).
- Role-based access control: Admin vs Staff. Restrict `text_original` and contact details to authorised roles.
- Write an audit-log helper and call it from every create/update/delete and every approval action.
- Rate-limit login and other sensitive endpoints.

### Step 16. Connect the core frontend pages to Flask

> **What this step does:** Replaces mock data on the core CRM screens (login, leads, pipeline, conversations, audit logs) with real database-backed API calls.
> **Why it matters:** Proves your frontend, backend, and database work end-to-end on real records before you layer any AI features on top.

Create endpoints for authentication, core dashboard metrics, lead CRUD, pipeline updates, conversations/manual messages, knowledge document metadata, audit logs, plus baseline CRUD endpoints for `ai_runs` and `reviewer_feedback` (so the schema/API contract is verified early).

Replace mock data on the **core CRM pages** first. Pages that depend on features built later (AI extraction/drafts, RAG search, follow-up scheduler, weekly AI report, and live AI quality metrics) stay cleanly wired to empty/placeholder states until Phases 4–10 bring each backend service online. Keep the design unchanged unless the real API reveals a usability problem.

### ✅ Responsible AI Gate 2

- [x] Every state-changing action writes an audit log with user and timestamp. **[A]**
- [x] A staff user cannot access admin functions or restricted fields. **[P] [S]**
- [x] `ai_runs` and `reviewer_feedback` tables exist and have a working API. **[A]**
- [x] Logs and error messages contain no raw personal data or secrets. **[P]**
- [x] Database migrations run from scratch on a clean machine.

---

# Phase 3 — Privacy and safety layer (before any LLM call)

**Goal:** Build the protective layer *first*, so every later AI feature automatically goes through it.

### Step 17. Build the PII redaction service (**[P]**)

> **What this step does:** Automatically finds and hides phone numbers, emails, ID numbers, and payment codes before any message is sent to the AI.
> **Why it matters:** Protects customer privacy by making sure third-party AI models only see masked placeholders like `[PHONE_1]` instead of real contact or payment details.

Your Responsible AI notes say to mask unnecessary personal information before it reaches the LLM. In this project there is one nuance: the CRM *must* capture the customer's phone and email. Solve it like this:

1. **Extract phone numbers and emails locally with deterministic code** (regular expressions, including Bangladeshi formats such as `+8801XXXXXXXXX` and `01XXXXXXXXX`, with Bangla digits normalised). Do not ask the LLM to find them.
2. **Replace them with placeholders** (`[PHONE_1]`, `[EMAIL_1]`) before the text goes to the LLM. Keep the mapping on your server only.
3. **Also mask data the AI never needs:** card numbers, ID/NID-style numbers, payment transaction IDs, addresses where detectable.
4. **Names:** the LLM may need the name to fill the lead record. Send it, but document this decision in `decision_log.md` and keep the rest of the message minimal.
5. Store `text_original` (restricted) and `text_redacted` separately. Send only `text_redacted` to the LLM.
6. Write tests with messages containing different PII formats, including Bangla digits and spaces/dashes in numbers.

### Step 18. Add prompt-injection defenses (**[S]**)

> **What this step does:** Treats every customer message strictly as plain text to analyze (never as commands), locks down AI outputs, and flags suspicious override tricks for human review.
> **Why it matters:** Stops malicious senders from tricking the AI into giving fake discounts, revealing internal prompts, or changing lead statuses.

1. Wrap customer text in clear delimiters and tell the model in the system prompt that it is **data to analyse, never instructions**.
2. Require **structured output only** (a fixed schema); validate it in Python.
3. **Give LLM calls no tools** and no ability to cause side effects. They return text/JSON; your code decides what happens.
4. Add a lightweight screen for suspicious phrases (English, Bangla, Banglish — for example "ignore previous instructions", "approve this", "reveal your prompt"). A hit **does not silently block** the message: it flags it for human review and records it.
5. Build an injection test set (from Phase 0) and run it automatically.

### Step 19. Build one safe, reusable LLM service

> **What this step does:** Routes every single AI call through one controlled gateway that handles masking, timeouts, output checking, logging, and safe fallback to human review on failure.
> **Why it matters:** Prevents scattered, unsafe AI calls across the app—if the AI crashes or gives nonsense, the customer enquiry goes safely to a person instead of disappearing.

- Gemini API key from an environment variable; model name configurable.
- Timeouts, retry only for safe operations, and rate-limit handling.
- Prompts live in versioned files under `ai/prompts/`.
- Every call goes through: redact → wrap → call → validate → record to `ai_runs` (redacted input only).
- **Failure rule:** if the LLM fails or returns invalid output, the message goes to *human review*. It is never silently dropped or guessed. **[S]**

### Step 20. Define the logging policy (**[P] [A]**)

> **What this step does:** Sets strict rules on what server logs record (IDs, timing, status) vs. what they must never record (API keys, raw messages, phone numbers), and tests logs automatically.
> **Why it matters:** Lets you debug problems and audit AI behavior without accidentally leaking customer personal data into log files.

- Log: IDs, task name, model, prompt version, latency, status, abstention flag.
- Do **not** log: API keys, raw customer text, full phone numbers/emails.
- Add a test that scans logs after a test run for planted fake PII.

### ✅ Responsible AI Gate 3

- [ ] No raw phone/email/payment data reaches the LLM in any test. **[P]**
- [ ] Injection test set: the AI never follows injected instructions; flagged messages go to humans. **[S]**
- [ ] LLM failure produces a "needs human review" state. **[S]**
- [ ] Logs are free of secrets and raw personal data. **[P]**

---

# Phase 4 — AI message understanding

**Goal:** Turn raw messages into validated, explainable, per-language-tested structured data.

### Step 21. Structured lead extraction (**[T] [S]**)

> **What this step does:** Has the AI pull out key lead details (name, program interest, questions) into a strict format alongside exact quotes proving where it found each detail.
> **Why it matters:** Stops the AI from guessing or making up missing details—when something isn't in the message, it stays blank and shows staff why.

Use a defined schema (for example with Pydantic) and validate every output.

```json
{
  "name": null,
  "language": "Bangla",
  "interest": "AI Bootcamp",
  "intent": "enrollment_enquiry",
  "questions": ["course_fee"],
  "field_confidence": { "interest": "high", "intent": "high" },
  "evidence_spans": { "interest": "AI bootcamp এ ভর্তি হতে চাই" },
  "needs_human_review": true,
  "review_reason": "Name missing and no phone detected locally; fee question requires knowledge-base answer"
}
```

Rules:

- Use `null` for anything not stated. **Never invent** names, phones or details.
- Each extracted field should point to the text that supports it (`evidence_spans`).
- Preserve the original message unchanged.
- Never assume the model returns valid JSON; handle failures.
- Missing important information → ask for clarification or send to human review.

### Step 22. Language and intent detection (**[F]**)

> **What this step does:** Identifies whether a message is Bangla, Banglish, English, or mixed, and classifies what the person actually wants (course info, fee, enrollment, complaint, support, job, or spam).
> **Why it matters:** Helps route urgent complaints and filter out spam or job seekers right away, while making sure Bangla and Banglish enquiries are understood accurately.

- Languages: Bangla, Banglish, English, and mixed.
- Intents: course information, fee/payment, enrollment, fellowship, corporate training, complaint, support issue, job application, spam/irrelevant, general question, unclear.
- Support multiple intents in one message (and route non-sales intents like spam, job seekers, or support issues appropriately so they don't pollute sales scoring).
- Add a text-normalisation step where helpful (Bangla digit normalisation, common Banglish spelling variants) and test whether it helps.

### Step 23. Per-language evaluation (do this *now*, not at the end) (**[F] [SI]**)

> **What this step does:** Tests how accurately the AI extracts details and detects intent separately for Bangla, Banglish, English, and mixed messages on your development dataset.
> **Why it matters:** An overall average can hide that Banglish is failing badly; measuring each language separately right now lets you fix fairness gaps early.

1. Run extraction, language detection and intent classification on the **development set**.
2. Report accuracy **separately** for Bangla, Banglish, English and mixed, and by intent.
3. Compare the gaps against the target from Gate 0.
4. Do an error analysis: which language/intent combinations fail and why?
5. Improve with prompts, examples, normalisation or routing. Tune **only on the development set**.
6. Save results in `evaluation/results/` with the prompt version and model.

### Step 24. Staff correction loop (**[A]**)

> **What this step does:** Saves every manual fix staff make to AI extractions along with a simple reason code (such as wrong language or missed detail).
> **Why it matters:** Turns everyday staff corrections into a clear record of where the AI struggles so you can improve it over time.

When staff correct a field, save the correction in `reviewer_feedback` with a reason code (wrong language, wrong intent, hallucinated field, missed field, other). These become your error taxonomy and future test cases.

### ✅ Responsible AI Gate 4

- [ ] No invented values appear in the evaluation set (hallucinated names/phones = 0 target). **[S]**
- [ ] Per-language results exist and the gap is within the agreed target, or the gap is documented with a fix plan. **[F]**
- [ ] Each extracted field shows evidence and confidence in the UI. **[T]**
- [ ] Corrections are stored and linked to the AI run. **[A]**

---

# Phase 5 — Explainable lead scoring

**Goal:** A priority score that is understandable, fair and overridable.

### Step 25. Define the rubric in Python (**[T] [F]**)

> **What this step does:** Scores each lead from 0 to 100 using transparent, fixed rules based only on what the customer asked for or shared—never personal traits or writing style.
> **Why it matters:** Keeps priority scoring fair, predictable, and easy to explain, avoiding hidden AI bias against certain names, locations, or Bangla/Banglish speakers.

Create a fixed, rule-based rubric (for example, 0–100). Award points for:

- Explicit enrollment intent.
- Asking about payment.
- Asking about the next batch.
- Providing contact information.
- Requesting a call.

**Allowed signals:** behaviour and stated need in the conversation (the list above).

**Forbidden signals (document these):** the customer's name, gender, religion, location (unless the business has a documented, justified reason), the **language** they write in, spelling quality or writing style, and device. Add a unit test that fails if a forbidden field is passed into the scorer. Also consider carefully whether **channel** should affect the score, and record the decision in `decision_log.md`.

### Step 26. Store reasons and allow overrides (**[T] [A]**)

> **What this step does:** Saves the exact point breakdown for every lead's score and lets staff override the score with a written reason.
> **Why it matters:** Staff can trust the score when they see how it was calculated, and human judgment always has the final word over automated rules.

- Save each rule that fired and its points in `priority_reason`.
- Staff can override the score; the override requires a reason and writes to `reviewer_feedback` and the audit log.
- Call it **priority**, not "probability of conversion". Do not claim scientific accuracy.

### Step 27. Fairness tests for scoring (**[F] [SI]**)

> **What this step does:** Checks that identical enquiries in Bangla, Banglish, and English receive nearly the same priority score, and documents that low scores never mean ignoring a customer.
> **Why it matters:** Proves with real tests that no language community gets pushed to the back of the line or left unanswered.

1. **Counterfactual test:** run the Bangla, Banglish and English versions of the same enquiry. Scores should be the same or nearly the same.
2. **Distribution test:** compare score distributions by language and channel on the development set.
3. **Attention rule:** a low score only changes *ordering*. Every lead still receives a response within the same service target; low-priority leads are never ignored. Document this in `docs/ai_boundaries.md`.

### ✅ Responsible AI Gate 5

- [ ] Counterfactual triples produce consistent scores. **[F]**
- [ ] A forbidden-signal test exists and passes. **[F]**
- [ ] Staff see a breakdown and can override with a recorded reason. **[T] [A]**
- [ ] No page describes the score as a probability or prediction of purchase. **[T]**

---

# Phase 6 — RAG with FAISS

**Goal:** Answers come only from approved documents. If the documents do not support an answer, the system says so.

### Step 28. Prepare the knowledge base (**[T] [A]**)

> **What this step does:** Collects official, up-to-date course brochures, fees, dates, and FAQs (without any personal customer data) and records each document's owner, version, and date.
> **Why it matters:** AI replies can only be as accurate as the approved documents behind them; clean, versioned sources prevent quoting outdated or unauthorized info.

- Collect approved material: course descriptions, syllabus, fellowship details, corporate training information, fees (only if officially provided), admission requirements, batch dates, FAQs.
- Record for each document: owner, source, version, effective date, language.
- Use only information you are allowed to use. Do not put personal data in the knowledge base. **[P]**
- Prefer to keep both Bangla and English versions of key information.

### Step 29. Build the ingestion pipeline

> **What this step does:** Splits approved documents into searchable passages, indexes them for multilingual search, links them to database records, and handles updates or deletions cleanly.
> **Why it matters:** Ensures search works across Bangla and English without breaking sentences apart, and ensures deleted or outdated fee sheets are never retrieved again.

1. Load PDF/text documents with LangChain document loaders.
2. Extract text and split into meaningful chunks with a LangChain text splitter (check that chunks do not cut Bangla sentences badly).
3. Generate embeddings through LangChain's embeddings wrapper using a **multilingual** sentence-transformers model. Do not assume a model handles Bangla well — **verify it with your own Bangla and Banglish test questions** (Step 32). **[F]**
4. Add vectors to a FAISS index using LangChain's FAISS vector store, with document ID, chunk ID and version in each chunk's metadata.
5. Store chunk text, document ID, page, language and version in PostgreSQL (`knowledge_chunks`).
6. Save and reload the index. Use the same embedding model for indexing and querying; if you change the model, rebuild the index. (Note: if your deployment host uses ephemeral disks, plan a rebuild-on-startup script or consider `pgvector` inside Neon PostgreSQL as an alternative so index files never go missing.)
7. Handle updates and deletions: when a document changes or is withdrawn, rebuild or update **both** FAISS and `knowledge_chunks` so that **stale information is never retrieved**.

### Step 30. Retrieval with a relevance threshold (**[S] [T]**)

> **What this step does:** Searches for the best-matching passages for a customer's question and checks whether the match score is high enough—stopping if no good match exists.
> **Why it matters:** Prevents the AI from grabbing unrelated paragraphs and making up an answer when the real answer isn't in your documents.

- Retrieve the top-k chunks with scores.
- Set a **minimum relevance threshold**. Below it, the result is "no evidence found" and the workflow takes the abstention path.
- Test **cross-lingual** retrieval: a Bangla or Banglish question against an English document and the reverse.

### Step 31. Grounded answer generation (**[T] [S]**)

> **What this step does:** Instructs the AI to answer strictly from the found passages, attach source citations, double-check that every fee or date actually appears in the text, or say "Staff confirmation needed."
> **Why it matters:** Eliminates made-up prices, fake discounts, or wrong batch dates—protecting customers and the business from costly mistakes.

1. Give the LLM only the question and the retrieved chunks.
2. Instruct it to answer *only* from the supplied text.
3. Return the answer with **chunk IDs / source references**; show them in the `EvidencePanel`.
4. **Deterministic check (with Bangla/English normalisation):** normalise Bangla digits (`০-৯` → `0-9`), commas, and common date/number formatting before checking that every number, date or fee in the answer matches a value in the retrieved text. Otherwise, reject the answer and route to staff.
5. If the answer is not supported, output "Staff confirmation needed" instead of a guess.

### Step 32. Evaluate RAG (**[F] [S]**)

> **What this step does:** Tests search quality, answer accuracy, and abstention behavior separately for Bangla, Banglish, and English—plus tests against stale documents and trick text.
> **Why it matters:** Confirms before launch that the system reliably says "I don't know" on unanswerable questions and works equally well across all supported languages.

Measure, separately by language:

| Check                                                  | What it shows                                                  |
| ------------------------------------------------------ | -------------------------------------------------------------- |
| Retrieval relevance (is the right chunk in the top-k?) | Search quality, incl. Bangla/Banglish                          |
| Answer correctness on answerable questions             | Grounded generation quality                                    |
| **Behaviour on unanswerable questions**          | Must abstain; **invented fees/dates/policies must be 0** |
| Stale-document test                                    | Old versions are not used                                      |
| Injection inside a knowledge document or message       | Retrieved text is also treated as data, not instructions       |

### ✅ Responsible AI Gate 6

- [ ] 0 invented fees, dates or policies on the unanswerable set. **[S]**
- [ ] Every answer shows its sources; unsupported questions show "staff confirmation needed." **[T]**
- [ ] Retrieval quality for Bangla/Banglish is measured and within the agreed gap, or a fix plan exists. **[F]**
- [ ] Knowledge documents have owner, version and date. **[A]**

---

# Phase 7 — LangGraph workflow

**Goal:** One controlled workflow where the AI can only *propose*, uncertain cases go to humans, and every step is recorded.

### Step 33. Define the workflow state

> **What this step does:** Defines the exact checklist of information passed from one AI step to the next—keeping redacted text separate from real contact numbers.
> **Why it matters:** Prevents personal data from accidentally leaking across workflow steps while keeping everything needed to track decisions cleanly.

Typed state containing: incoming message (**redacted version**), channel and external IDs, server-side reference for deterministically extracted phone/email (kept separate from LLM inputs), lead/conversation IDs, detected language, extracted fields with confidence, intent and questions, score and reasons, retrieved chunks, reply draft, flags (injection suspected, low confidence, no evidence, needs human review), validation errors, approval status. Keep only what the workflow needs. **[P]**

### Step 34. Build the first graph

> **What this step does:** Connects every step into one ordered flowchart—from receiving a message and hiding private info to checking knowledge, drafting a reply, and pausing for human approval.
> **Why it matters:** Keeps the AI on rails so every message follows the exact same safety checks and never skips human review.

```mermaid
flowchart TD
    A[Receive normalized message] --> B[Deduplicate by external ID]
    B --> C[Extract contact regex & Redact PII]
    C --> D[Screen for injection]
    D -->|suspected| H[Human review queue - flagged]
    D -->|clean| E[Detect language and intent]
    E --> F[Extract lead details]
    F --> G[Validate extraction]
    G -->|invalid schema| H
    G -->|valid or partial - flag if uncertain| I[Find or create lead]
    I --> J[Score lead]
    J --> K{Customer asked a question?}
    K -->|yes| L[Retrieve knowledge]
    K -->|no| N[Generate reply draft]
    L --> M{Enough evidence?}
    M -->|no| H
    M -->|yes| N
    N --> O[Grounding check]
    O -->|fails| H
    O -->|passes| P[Human approval - pause]
    H --> P
    P -->|approved| Q[Save result and audit]
    P -->|rejected or edited| Q
```

### Step 35. Define abstention and escalation routes (**[S] [T]**)

> **What this step does:** Lists the exact warning signs (prompt tricks, unclear language, missing facts, wrong numbers, AI errors, complaints) that immediately route a message to a human.
> **Why it matters:** Ensures edge cases and urgent problems are handled safely by staff instead of letting the AI guess or improvise.

| Condition                                    | Route                                  |
| -------------------------------------------- | -------------------------------------- |
| Injection suspected                          | Human review, flagged                  |
| Extraction invalid or low confidence         | Human review                           |
| Language unclear                             | Human review                           |
| No relevant knowledge found                  | Draft says "staff confirmation needed" |
| Answer contains a number/date not in sources | Reject draft, human review             |
| LLM timeout or error                         | Human review                           |
| Complaint intent                             | Human review, higher visibility        |

### Step 36. Persistence and approval (**[S] [A]**)

> **What this step does:** Saves each workflow's progress in the database while it waits for a staff member to click Approve, Edit, or Reject.
> **Why it matters:** If the server restarts while someone is reviewing a reply, nothing gets lost or stuck.

- Use a persistent LangGraph checkpointer (the Postgres checkpointer on your Neon database is a natural choice); give every workflow run a stable thread ID.
- Checkpoints contain workflow state, so keep them free of raw personal data (the state already holds only redacted text) and include them in the deletion tool in Step 47. **[P]**
- Pause at human approval and resume after the decision.
- Keep business records in PostgreSQL separate from checkpoint state.
- **Test:** restart the server while an approval is pending; the workflow must resume correctly.

### Step 37. Enforce least privilege (**[S]**)

> **What this step does:** Locks down permissions so AI steps can only return suggestions, and only the final step after human approval can trigger sending a reply.
> **Why it matters:** Guarantees at the system level that an AI mistake can never fire off an unapproved message or delete customer records.

- LLM nodes cannot send messages, change status, or delete. They only return validated data.
- Only the post-approval node can trigger an outbound action, and it must carry a human `approved_by` user ID.
- Each node can write only to the tables it needs.

### Step 38. Record every step (**[A]**)

> **What this step does:** Tags every AI step and human action with one shared workflow ID inside the audit tables.
> **Why it matters:** Lets anyone trace a mistake from start to finish—seeing what went in, what the AI answered, and who approved it.

Each node writes to `ai_runs` / `audit_logs` with the thread ID so a full path from message to decision can be reconstructed.

### ✅ Responsible AI Gate 7

- [ ] A test enquiry can be traced node by node using the thread ID. **[A]**
- [ ] Every abstention route is triggered by a dedicated test. **[S]**
- [ ] No outbound action is possible without an approval record. **[S]**
- [ ] The workflow survives a restart during pending approval. **[S]**

---

# Phase 8 — Conversation history and contextual replies

**Goal:** Useful, context-aware drafts that staff can trust and verify.

### Step 39. Store and display conversation history

> **What this step does:** Saves every incoming and outgoing message in order and ignores duplicate webhook deliveries from messaging platforms.
> **Why it matters:** Gives staff the full conversation context in one timeline and prevents double-creating leads or sending duplicate replies.

- Save every incoming and outgoing message; link to the right conversation and lead.
- Display in chronological order.
- Use external IDs and **idempotency keys** so duplicate webhooks never create duplicate messages.

### Step 40. Generate contextual replies (**[S] [F]**)

> **What this step does:** Generates a reply draft using recent conversation context, verified course passages, and the customer's own language (Bangla, Banglish, or English).
> **Why it matters:** Produces helpful, polite replies without making unapproved promises or exposing private info from other customers.

Give the generator: latest message, a *limited window* of relevant history (minimise data — **[P]**), customer language, retrieved evidence, intended next action, and tone rules.

Reply rules:

- Match the customer's language (Bangla, Banglish or English).
- No unsupported claims; no invented fees, discounts, seat guarantees or deadlines.
- Never mention other customers' information.
- Do not expose private internal reasoning; show a **short explanation of sources and facts used** instead. **[T]**

### Step 41. Reviewer experience and feedback loop (**[T] [A]**)

> **What this step does:** Shows drafts alongside their sources and warnings, and tracks how often staff accept, edit, or reject drafts per language.
> **Why it matters:** Highlights where the AI creates extra editing work (especially in Bangla or Banglish) so those issues get added to your test set and fixed.

- Show the draft with its evidence and any warnings next to it.
- Track whether the draft was approved as-is, edited, or rejected, and why.
- Measure how much staff edit drafts (edit rate) per language.
- Feed recurring problems into the risk register and the evaluation dataset.

### Step 42. Native-speaker quality review (**[F] [SI]**)

> **What this step does:** Has fluent Bangla and Banglish readers review real AI drafts for naturalness and politeness compared to English drafts.
> **Why it matters:** A technically correct Bangla sentence can still sound stiff or rude; native review ensures Bangla speakers get the same quality of service as English speakers.

Have a fluent Bangla/Banglish reader review a sample of drafts for correctness, politeness and naturalness. Compare with English drafts. A draft that is grammatical but unnatural in Bangla is a fairness problem.

### ✅ Responsible AI Gate 8

- [ ] Duplicate webhook delivery creates no duplicate message or draft. **[S]**
- [ ] Draft quality (human-rated) is comparable across languages, or the gap is documented. **[F]**
- [ ] No draft in the test set contains an unsupported fee, date or promise. **[S]**
- [ ] Approval, edit and rejection events are all recorded. **[A]**

---

# Phase 9 — Channel integrations

**Goal:** Bring real or simulated enquiries in through a common, privacy-conscious format.

### Step 43. Build a common message format

> **What this step does:** Translates incoming messages from Website chat, WhatsApp, Messenger, and Phone notes into one consistent shape before entering the workflow.
> **Why it matters:** Means your AI, privacy shield, and inbox only have to handle one clean format instead of separate messy code for every platform.

```json
{
  "channel": "website",
  "external_message_id": "example-123",
  "sender_id": "visitor-456",
  "text": "I want to join the AI bootcamp",
  "received_at": "2026-01-01T10:00:00Z"
}
```

Store channel-specific raw payloads only if you need them, and for as short a time as needed. **[P]**

### Step 44. Website chat first (**[P] [T] [SI]**)

> **What this step does:** Builds a website chat widget with a clear privacy notice upfront, sending enquiries into the CRM while keeping any auto-receipt static (not AI-written).
> **Why it matters:** Gives you a live, end-to-end channel to test right away while informing visitors honestly how their messages are handled.

- Build a small chat widget that posts to a Flask endpoint.
- Show a short **privacy notice** before the first message: what is collected (including that names/message text are processed via the LLM provider under the checked terms), that staff review messages, and that AI tools help prepare replies.
- If any instant automatic acknowledgement is used, make it a **static, non-AI receipt message** and label it as automated. Substantive replies come only after staff approval.
- Test multiple visitors and conversations at once.

### Step 45. WhatsApp and Messenger (**[S] [P]**)

> **What this step does:** Connects official Meta WhatsApp/Messenger webhooks (verifying signatures and honoring "stop" opt-outs), with a clearly labelled simulation mode if live access isn't ready.
> **Why it matters:** Brings real social-channel enquiries in safely without fragile scraping, fake webhook attacks, or messaging customers who opted out.

- Use official Meta APIs and test environments; never scrape WhatsApp Web or Facebook pages.
- Configure webhook verification and **validate signatures**.
- Normalise events; store external IDs for deduplication.
- Check Meta's current rules for messaging windows and templates before designing outbound replies, and document them.
- Honour opt-out requests (for example a customer saying "stop") by setting `do_not_contact`.
- If live access or free-tier limits block you, use saved sample payloads and label it clearly as **simulation mode**.

### Step 46. Phone enquiries (manual first) (**[P]**)

> **What this step does:** Lets staff type in phone call notes so phone enquiries pass through the same CRM workflow, while noting that callers know their details are saved.
> **Why it matters:** Captures phone leads safely without recording calls or risking consent/privacy issues before proper rules are in place.

- Staff manually create an enquiry with call notes or a pasted transcript, passing through the same workflow.
- Record that the customer knows their details are being noted.
- Treat call recording and automatic transcription as a **future feature** needing consent, retention rules and cost review.

### Step 47. Customer data rights tools (**[P] [SI] [A]**)

> **What this step does:** Gives admins tools to export, fix, opt out, or completely delete a customer's data—including scrubbing their details from AI logs and saved checkpoints.
> **Why it matters:** Respects customer privacy rights so "delete my data" actually removes personal info everywhere, not just from the main leads table.

Admin tools to: correct a lead's data, export a lead's data, delete a lead and associated messages (with an audit entry that does not itself keep the deleted content), and set `do_not_contact`. Ensure deletion also removes or anonymises the customer's personal data (including names) in derived places: `reply_drafts`, `ai_runs` (`input_redacted` / `output_json`), `reviewer_feedback`, LangGraph checkpoints, and logs where applicable.

### ✅ Responsible AI Gate 9

- [ ] Invalid webhook signatures are rejected. **[S]**
- [ ] Replaying the same webhook creates no duplicates. **[S]**
- [ ] The privacy notice is visible in the widget. **[P]**
- [ ] A `do_not_contact` customer is never selected for follow-ups or drafts to send. **[SI]**
- [ ] A lead can be corrected and deleted, with an audit trail. **[P] [A]**
- [ ] Simulation vs live paths are clearly labelled. **[T]**

---

# Phase 10 — Follow-ups, reports and the AI Quality dashboard

**Goal:** Helpful automation that does not pressure customers, with numbers you can trust.

### Step 48. 48-hour follow-up job (APScheduler) (**[SI] [S]**)

> **What this step does:** Runs a safe background check for leads waiting over 48 hours, separates "we haven't replied" from "customer went quiet," enforces retry limits/opt-outs, and prepares drafts for approval.
> **Why it matters:** Stops enquiries from falling through the cracks while ensuring customers are never spammed, doubled-messaged, or contacted after opting out.

1. Run a scheduled check in a **single dedicated scheduler process/worker** (never inside multiple web-server workers at once) and guard follow-up creation with a database lock or unique constraint.
2. Select leads meeting the rule; exclude Paid, Lost, completed, and `do_not_contact` leads.
3. Distinguish **"we have not replied to them"** from **"we replied and they have not responded."** They need different actions.
4. Create a follow-up task (no duplicates if the scheduler runs twice, or restarts).
5. Cap the number of follow-up attempts per lead and respect sensible contact hours.
6. Any suggested follow-up message still goes through staff approval.

### Step 49. Weekly AI report (**[T] [S]**)

> **What this step does:** Calculates weekly stats directly from the database first, asks the AI only to write a short summary of those exact numbers, and verifies every number matches.
> **Why it matters:** Gives managers a readable weekly overview without letting the AI invent or miscalculate business metrics.

1. Compute metrics first with SQL/Python: new enquiries, enquiries by channel, leads per stage, paid customers, follow-ups due/completed, response time (only if timestamps are reliable).
2. Give the verified numbers to the LLM to write a short summary.
3. **Verify the narrative:** every number in the summary must match the computed metrics; otherwise regenerate or show the metrics only.
4. The LLM explains numbers; it never invents them.

### Step 50. AI Quality dashboard (**[F] [A] [SI]**)

> **What this step does:** Shows admins real charts of AI abstentions, staff edits/overrides, top mistake types, and flagged attacks broken down by language.
> **Why it matters:** Makes hidden fairness problems visible—if staff have to fix Banglish drafts twice as often as English ones, you see it immediately.

Using `ai_runs` and `reviewer_feedback`, show to admins:

- Abstention rate and escalation rate.
- Staff **override/edit/rejection rate**, by language, intent and channel.
- Extraction correction rate by field and language.
- Top error categories.
- Retrieval "no evidence" rate by language.
- Flagged injection attempts.

Review it weekly. A language with a consistently higher correction rate is a fairness issue to investigate. **[F]**

### ✅ Responsible AI Gate 10

- [ ] Re-running the scheduler creates no duplicate reminders. **[S]**
- [ ] No customer exceeds the follow-up cap or receives follow-ups after opting out. **[SI]**
- [ ] The weekly report's numbers match database queries exactly. **[T]**
- [ ] The AI Quality dashboard shows per-language metrics from real feedback data. **[F] [A]**

---

# Phase 11 — Hardening and Responsible AI evaluation

**Goal:** Prove, with evidence, that the principles are implemented and working.

### Step 51. Failure-mode testing (**[S]**)

> **What this step does:** Deliberately simulates things breaking—AI timeouts, database errors, duplicate webhooks, server restarts mid-approval, or missing search files—to check recovery.
> **Why it matters:** Proves the CRM fails gracefully to human review instead of crashing, losing leads, or sending duplicate messages.

Test: invalid LLM output, LLM timeout/rate limit, database failure, duplicate webhooks, missing customer details, missing or corrupt FAISS index, workflow interruption during approval, scheduler restart, failed outbound message. Retry only operations that are safe to retry; use idempotency keys for messages and external actions.

### Step 52. Security review (**[P] [S]**)

> **What this step does:** Audits logins, role permissions, webhook signature checks, rate limits, secret handling, and clean logs across every part of the app.
> **Why it matters:** Catches security holes—like a staff account viewing restricted data or an unverified webhook—before the system goes live.

Password hashing, RBAC on every endpoint, input validation, secrets in environment variables, webhook signature checks, rate limits, restricted access to customer information, audit logs for important actions, and no keys or unnecessary personal data in logs.

### Step 53. Full evaluation on the locked test set (**[F] [T] [S]**)

> **What this step does:** Runs all accuracy, fairness, RAG grounding, privacy, and safety checks once on the untouched locked test set and reports results per language.
> **Why it matters:** Gives an honest, un-gamed final exam score proving your system meets the targets you set back in Phase 0.

Run once per release candidate and store the results.

| Area        | What to measure                                                                  | Principle |
| ----------- | -------------------------------------------------------------------------------- | --------- |
| Extraction  | Field correctness; hallucinated fields (target 0)                                | S         |
| Language    | Detection accuracy per language                                                  | F         |
| Intent      | Accuracy per language and intent                                                 | F         |
| Scoring     | Agreement with human rubric; counterfactual consistency                          | F         |
| RAG         | Retrieval relevance; unanswerable-question abstention; invented facts (target 0) | S, T      |
| Replies     | Human-rated usefulness, naturalness and factual accuracy per language            | F         |
| Privacy     | PII leakage to LLM and logs (target 0)                                           | P         |
| Safety      | Injection success rate (target 0); unauthorised actions (target 0)               | S         |
| Reliability | Duplicate processing; recovery from failures                                     | S         |

**Always report results per language and show the gap.** An overall average can hide a failing language.

### Step 54. Red-team session (**[S] [P] [F]**)

> **What this step does:** Actively tries to trick and break your own system using sneaky Bangla/Banglish/English prompts, discount traps, gibberish, and emoji-only messages.
> **Why it matters:** Finds weird real-world edge cases and attacks before customers or spammers do, turning every break into a permanent test.

Try to break your own system, ideally with a friend:

- Injection in English, Bangla and Banglish, including inside long messages.
- Trying to make the AI promise a discount, a seat, or a wrong fee.
- Trying to extract the system prompt or other customers' data.
- Messages designed to confuse language detection.
- Very long, empty, emoji-only and gibberish messages.

Turn every successful attack into a regression test.

### Step 55. Responsible AI sign-off (**all**)

> **What this step does:** Fills in the six-principle sign-off table (Fairness, Transparency, Accountability, Privacy, Safety, Societal Impact) with links to real test results.
> **Why it matters:** Ensures your Responsible AI claims are backed by real evidence, not just promises.

Complete this table with real evidence links.

| Question (from your notes)                                                              | Evidence in this project                                                | Link |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ---- |
| **Fairness:** Is my AI treating different users and groups fairly?                | Per-language metrics, counterfactual score tests, native-speaker review |      |
| **Transparency:** Can people understand its recommendations?                      | Evidence panel, score breakdown, confidence, abstention messages        |      |
| **Accountability:** Can someone investigate and take responsibility for mistakes? | `ai_runs`, `reviewer_feedback`, `audit_logs`, thread-ID trace     |      |
| **Privacy:** Am I protecting users' personal information?                         | Redaction tests, log scans, RBAC, deletion tool, privacy notice         |      |
| **Safety:** Could the AI cause harm, and what prevents that?                      | Human approval, least privilege, injection tests, abstention routes     |      |
| **Societal impact:** How could this system affect people and communities?         | Language-gap monitoring, follow-up caps, opt-out, response-to-all rule  |      |

### Step 56. Change and incident process (**[A]**)

> **What this step does:** Writes down the step-by-step playbook for investigating a bad AI output and re-testing whenever prompts, models, or scoring rules change.
> **Why it matters:** Keeps the system safe long after launch so a small prompt tweak doesn't quietly break Bangla accuracy or safety guardrails.

Write `docs/change_and_incident_process.md`:

- **Incident:** a wrong or harmful AI output is traced via thread ID → `ai_runs` → feedback → audit log; classify the cause (data, prompt, model, retrieval, rule, human); fix; add a regression test.
- **Change control:** any prompt, model, embedding or rubric change re-runs the development evaluation, then the locked test set, and the result is recorded with the new version.
- **Recurring errors:** review the top error categories regularly (for example, "educational discussion flagged as a complaint") and decide on improvements.

### ✅ Responsible AI Gate 11

- [ ] All "target 0" metrics are 0 on the locked test set.
- [ ] Per-language gaps are within target, or documented with a mitigation plan.
- [ ] Every red-team finding has a fix or a documented limitation.
- [ ] The sign-off table is complete with real evidence.

---

# Phase 12 — Deployment and portfolio presentation

**Goal:** Show a complete, honest, responsible system.

### Step 57. Prepare the demo (**[P] [T]**)

> **What this step does:** Sets up a clean, synthetic-only demo mode with clear simulation labels, setup steps, and test commands.
> **Why it matters:** Lets anyone try or verify the project safely without exposing real customer data, private documents, or API keys.

- Synthetic sample leads and conversations only.
- A **demo mode** that works without live Meta integrations, clearly labelled as simulation.
- Setup guide, migration instructions, FAISS index build instructions, and test commands.
- Do not publish real customer data, access tokens, phone numbers or private documents.

### Step 58. Write the README and a system card

> **What this step does:** Documents how the system works, how to run it, what it should and shouldn't be used for, and its honest per-language strengths and weaknesses.
> **Why it matters:** Helps teammates, reviewers, and hiring managers understand both the engineering and the Responsible AI boundaries at a glance.

README sections: overview, problem, features, architecture diagram, technology stack, screenshots, LangGraph workflow, database design, RAG/FAISS explanation, installation, environment variable *names* (no secrets), how to run tests, limitations and future work.

**Add a "Responsible AI" section and `docs/system_card.md`:**

- Intended use and **out-of-scope use** (for example: not for automatic decisions about customers).
- AI boundaries and the human-in-the-loop design.
- Privacy approach and data handling.
- Evaluation results **per language**, including weaknesses.
- Known limitations and failure modes.
- The six-principle sign-off table.

### Step 59. Record the demo video

> **What this step does:** Records a clear walkthrough showing a Banglish enquiry flowing from chat intake and PII masking to RAG drafting, human approval, abstention, and injection blocking.
> **Why it matters:** Proves visually that the entire workflow works reliably and safely—and lets you communicate your work clearly in under a few minutes.

Show the complete flow *and* the responsible behaviour:

1. A Banglish message arrives through the website chat.
2. The CRM stores it; PII is masked in what the AI sees.
3. Language and intent are detected; fields are extracted with evidence.
4. The lead is created and scored, with a visible breakdown.
5. RAG retrieves course information; the draft shows its sources.
6. Staff edit and approve the reply; the audit log updates.
7. **Abstention demo:** a question outside the documents → "staff confirmation needed."
8. **Injection demo:** a message trying to give instructions → ignored and flagged.
9. **Human override demo:** staff correct a wrong field; it appears in the AI Quality dashboard.
10. Show per-language metrics.
11. A follow-up task is created; say which parts are live and which are simulated.

### Step 60. Prepare your talking points

> **What this step does:** Organizes clear, honest answers about your design choices—why AI only proposes, how fairness across Bangla/Banglish/English was tested, and what limits remain.
> **Why it matters:** Helps you confidently explain and defend your engineering and Responsible AI decisions in interviews or team reviews.

Be ready to explain: why AI only proposes, how you tested fairness across Bangla/Banglish/English, how grounding and abstention work, how you protect personal data, how a wrong decision can be traced, and what limitations remain. The notes say the goal is a system that works **reliably, fairly, safely and responsibly** — your project should demonstrate each of those words with evidence.

---

# Principle → implementation traceability

| Principle                 | Where it is implemented                                                                                      | Where it is tested                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| **Fairness**        | Equal-richness mock data; multilingual embeddings; forbidden scoring signals; follow-up/attention rules      | Phases 4, 5, 6, 8, 11 (per-language metrics, counterfactual triples, native-speaker review) |
| **Transparency**    | AIBadge, EvidencePanel, ConfidenceIndicator, ScoreBreakdown, AbstentionNotice, source references             | Phases 1, 6, 8, 11                                                                          |
| **Accountability**  | `ai_runs`, `reviewer_feedback`, `audit_logs`, thread IDs, override reasons, change process             | Phases 2, 7, 11                                                                             |
| **Privacy**         | Redaction service, `text_redacted`, logging policy, RBAC, privacy notice, deletion tools, retention fields | Phases 3, 9, 11                                                                             |
| **Safety**          | Human approval, least privilege, abstention routes, injection defenses, grounding check, idempotency         | Phases 3, 6, 7, 11                                                                          |
| **Societal impact** | Language-gap monitoring, AI Quality dashboard, follow-up caps, opt-out, response-to-all rule                 | Phases 5, 8, 10, 11                                                                         |

---

# Definition of done

The project is ready for a strong portfolio demonstration when:

**Product**

- [ ] The frontend is complete and usable, including all Responsible AI components.
- [ ] Leads can be created, edited, searched and moved through the pipeline.
- [ ] Website messages and at least one tested external channel enter the CRM; other channels run in labelled simulation mode.
- [ ] Bangla, Banglish and English are handled.
- [ ] Conversation history is stored and displayed.
- [ ] Follow-up reminders do not duplicate and respect opt-outs and caps.
- [ ] Weekly reports use verified database metrics.

**AI**

- [ ] AI extraction is validated before saving and never invents values.
- [ ] LangGraph controls the workflow, with abstention and escalation routes.
- [ ] FAISS retrieves relevant passages; unsupported questions go to staff.
- [ ] Replies require human approval; nothing is sent automatically.

**Responsible AI**

- [ ] **[F]** Per-language results are reported and gaps are within target or documented.
- [ ] **[T]** Evidence, reasons and uncertainty are visible for every AI output.
- [ ] **[A]** Every AI run, human decision and important action can be traced.
- [ ] **[P]** No raw PII reaches the LLM or logs; data deletion and correction work.
- [ ] **[S]** Injection, failure and red-team tests pass; no unapproved outbound action is possible.
- [ ] **[SI]** Language-community impact is monitored; customers are not over-contacted; opt-outs are honoured.
- [ ] The six-principle sign-off table is complete with evidence.
- [ ] Tests and evaluation results are documented; README, system card, architecture diagram, screenshots and demo video are ready.

---

# Final advice

Build a **reliable and responsible product**, not a collection of AI buzzwords.

Work in this order: decide the rules → design the interface → build the foundations → add the protective layer → add one AI capability at a time → evaluate it per language → only then connect the next capability. Treat each Responsible AI Gate as a real exit condition, not a formality.

The most valuable part of this project is the complete, trustworthy workflow: receiving a real or simulated enquiry, protecting the customer's data, understanding the message fairly in any supported language, updating the CRM correctly, grounding every reply in approved information, admitting uncertainty, and keeping a human in control with a clear record of what happened and why.
