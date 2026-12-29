<div align="center">

<img src="./docs/assets/leadflow-storybook-banner.jpg" alt="AI LeadFlow CRM — Storybook Editorial Banner" width="100%" />

# AI LeadFlow CRM

**An AI-assisted, multichannel lead management CRM built for Bangla, Banglish, and English enquiries — where AI only proposes and humans always decide.**

[![Stack](https://img.shields.io/badge/Frontend-React_%2B_TypeScript_%2B_Tailwind-4f46e5?style=flat-square)](#tech-stack)
[![Backend](https://img.shields.io/badge/Backend-Flask_%2B_Neon_PostgreSQL-0ea5e9?style=flat-square)](#tech-stack)
[![AI](https://img.shields.io/badge/AI-LangGraph_%2B_Gemini_%2B_FAISS-e8822a?style=flat-square)](#tech-stack)
[![Languages](https://img.shields.io/badge/Languages-Bangla_%7C_Banglish_%7C_English-4ade80?style=flat-square)](#multilingual-fairness--rag)
[![Responsible AI](https://img.shields.io/badge/Responsible_AI-6_Principles_%2B_Gates-fbbf24?style=flat-square)](#responsible-ai-by-design)

[Overview](#overview) · [Architecture](#system-architecture) · [Workflow](#langgraph-responsible-ai-workflow) · [Database](#database--traceability-design) · [Responsible AI](#responsible-ai-by-design) · [Progress](#roadmap-progress) · [Documentation](#documentation-index)

</div>

---

## Overview

### The Problem
Organizations receiving enquiries across **WhatsApp**, **Facebook Messenger/Comments**, **Website Chat**, and **Phone Calls** face four recurring failure modes:
1. **Lost conversations & missed follow-ups** across disconnected channels.
2. **Multilingual blind spots**, especially when customers mix **Bangla**, **Banglish** (Romanized Bangla), and **English** in the same message.
3. **AI hallucination & overreach**, such as quoting wrong fees/batch dates or firing unapproved replies.
4. **Privacy leaks**, when raw phone numbers, emails, or bKash/payment transaction IDs are sent straight to external LLMs or server logs.

### The Solution
**AI LeadFlow CRM** brings every enquiry into a single human-controlled workspace with built-in Responsible AI guardrails:
- **AI proposes, humans decide:** No message is ever sent, and no lead is moved to `Paid` or `Lost` without an explicit human click.
- **Privacy before AI:** Deterministic regex rules strip phone numbers, emails, payment IDs, and NID/card numbers into tokens (`[PHONE_1]`, `[EMAIL_1]`, `[PAYMENT_ID_1]`) before any LLM call.
- **Grounded answers & abstention:** RAG retrieves approved knowledge-base passages with source citations; if evidence is weak or numbers don't verify, the draft abstains with **"Staff confirmation needed."**
- **Language parity:** Accuracy, edit rates, and scoring consistency are tracked separately for Bangla, Banglish, English, and mixed text against an upfront Gate 0 fairness target (`<= 5` percentage points gap).

---

## System Architecture

```mermaid
flowchart LR
    subgraph Channels["1. Intake Channels"]
        WA["WhatsApp Webhook / Sim"]
        FB["Messenger Webhook / Sim"]
        WEB["Website Chat Widget"]
        PH["Manual Phone Call Notes"]
    end

    subgraph API["2. Flask API & Security Layer"]
        GW["Blueprints + Pydantic Validation + RBAC"]
        LOG["Safe Request Logger (PII & Secret Scrubbing)"]
        PII["Deterministic PII Extractor & Redactor"]
        INJ["Prompt-Injection Screener"]
    end

    subgraph Orchestration["3. AI & RAG Engine"]
        LG["LangGraph Workflow + Checkpointer"]
        GEM["Safe Gemini Gateway (Structured JSON Only)"]
        FAISS["FAISS Vector Index + Multilingual Embeddings"]
        RUBRIC["Deterministic Python Lead Scorer (0-100)"]
    end

    subgraph Storage["4. Neon PostgreSQL"]
        CRM["leads / conversations / messages / follow_ups"]
        RAI["ai_runs / reviewer_feedback / audit_logs / knowledge_chunks"]
    end

    subgraph UI["5. React + TypeScript CRM"]
        INBOX["Unified Inbox & Reply Assistant"]
        PANELS["EvidencePanel + ScoreBreakdown + AbstentionNotice"]
        GATE["Human ApprovalBar (No Auto-Approve)"]
    end

    WA --> GW
    FB --> GW
    WEB --> GW
    PH --> GW
    GW --> LOG
    GW --> PII
    PII --> INJ
    INJ --> LG
    LG --> GEM
    LG --> FAISS
    LG --> RUBRIC
    LG --> CRM
    LG --> RAI
    CRM --> UI
    RAI --> UI
    GATE -->|Approved Action| GW
```

---

## LangGraph Responsible AI Workflow

Every incoming enquiry flows through one controlled orchestration graph where untrusted customer messages are isolated, uncertain cases escalate to humans, and outbound replies pause for explicit staff approval:

```mermaid
flowchart TD
    A["Receive Normalized Message"] --> B["Deduplicate by external_message_id"]
    B --> C["Extract Contacts Locally & Redact PII"]
    C --> D["Screen for Prompt Injection"]
    D -->|Suspected| H["Human Review Queue (Flagged)"]
    D -->|Clean| E["Detect Language & Intent"]
    E --> F["Extract Lead Details (Structured JSON)"]
    F --> G["Validate Schema & Evidence Spans"]
    G -->|Invalid Schema| H
    G -->|Valid or Partial| I["Find or Create Lead (Flag if Uncertain)"]
    I --> J["Score Lead (Rule-Based Python Rubric)"]
    J --> K{"Customer Asked a Question?"}
    K -->|Yes| L["Retrieve Knowledge (FAISS + Threshold)"]
    K -->|No| N["Generate Contextual Reply Draft"]
    L --> M{"Relevance >= Threshold?"}
    M -->|No| H
    M -->|Yes| N
    N --> O["Grounding & Bangla/English Numeric Check"]
    O -->|Fails Check| H
    O -->|Passes| P["Human Approval Pause (LangGraph Checkpoint)"]
    H --> P
    P -->|Approved or Edited| Q["Save Decision, Audit Log & Queue Send"]
    P -->|Rejected| Q
```

---

## Database & Traceability Design

Neon PostgreSQL separates restricted raw messages (`text_original`) from AI-visible text (`text_redacted`) and links every AI decision back to `ai_runs`, `reviewer_feedback`, and append-only `audit_logs`:

```mermaid
erDiagram
    USERS ||--o{ LEADS : assigns
    USERS ||--o{ REVIEWER_FEEDBACK : submits
    USERS ||--o{ AUDIT_LOGS : triggers
    LEADS ||--o{ CONVERSATIONS : has
    LEADS ||--o{ FOLLOW_UPS : schedules
    CONVERSATIONS ||--o{ MESSAGES : contains
    CONVERSATIONS ||--o{ REPLY_DRAFTS : drafts
    MESSAGES ||--o{ AI_RUNS : triggers
    AI_RUNS ||--o{ REVIEWER_FEEDBACK : receives
    KNOWLEDGE_DOCUMENTS ||--o{ KNOWLEDGE_CHUNKS : splits_into
```

| Layer | Tables | Purpose |
|---|---|---|
| **Core CRM** | `users`, `leads`, `conversations`, `messages`, `follow_ups`, `reply_drafts`, `knowledge_documents` | Role-based CRM state, `do_not_contact` opt-out, consent & retention metadata, deduplicated history |
| **Responsible AI & Audit** | `ai_runs`, `reviewer_feedback`, `knowledge_chunks`, `audit_logs` | Full prompt/model/evidence trace per `thread_id`, staff override taxonomy, RAG chunk lineage, append-only audit trail |

---

## Multilingual Fairness & RAG

- **Dataset-First Evaluation ([evaluation/data/README.md](./evaluation/data/README.md)):** Built **108 synthetic examples** before writing AI application code—split into `dev_set.json` (`60`) and `locked_test_set.json` (`48`) across **Bangla (32)**, **Banglish (30)**, **English (34)**, and **mixed (12)**, including **10 counterfactual triples**, **8 prompt injections** across all languages, **48 PII cases** (including Bangla digits `০১৭১১...` and bKash transaction IDs), and **56 unanswerable KB questions**.
- **Grounded FAISS + PostgreSQL Metadata:** FAISS stores vectors for fast retrieval while PostgreSQL `knowledge_chunks` holds document ID, version, page, and text so every reply cites exact approved passages.
- **Bangla/English Digit Verification:** Before accepting any RAG draft, a deterministic check normalizes Bangla digits (`০-৯` → `0-9`) and formatting to verify every fee, date, or percentage literally appears in the retrieved chunks.

---

## Responsible AI by Design

| Tag | Principle | How It Is Built Into LeadFlow | Where Documented / Enforced |
|---|---|---|---|
| **[F]** | **Fairness** | Equal-richness Bangla/Banglish/English data, counterfactual triples, forbidden scoring signals, queue-order-only priority | [decision_log.md](./docs/decision_log.md) · `AIQualityPage` |
| **[T]** | **Transparency** | `AIBadge`, `EvidencePanel`, `ConfidenceIndicator`, `ScoreBreakdown`, `AbstentionNotice` | [phase1_design_review.md](./docs/phase1_design_review.md) |
| **[A]** | **Accountability** | `ai_runs`, `reviewer_feedback` reason codes, `OverrideDialog`, append-only `audit_logs`, `thread_id` traces | [risk_register.md](./docs/risk_register.md) |
| **[P]** | **Privacy** | Regex PII masking (`[PHONE_1]`, `[PAYMENT_ID_1]`), `RedactedText` RBAC reveal, log-scrubbing filter, data deletion rights | [data_policy.md](./docs/data_policy.md) |
| **[S]** | **Safety** | Un-preselected `ApprovalBar`, zero LLM tools, untrusted-data delimiters, injection flagging, schema validation | [ai_boundaries.md](./docs/ai_boundaries.md) |
| **[SI]** | **Societal Impact** | Language-gap alerts (`<= 5%` target), 48h follow-up attempt caps, `do_not_contact` opt-out enforcement | [stakeholders_and_tasks.md](./docs/stakeholders_and_tasks.md) |

### Six Golden Rules
1. **AI proposes, humans decide** — zero autonomous messaging or `Paid`/`Lost` transitions.
2. **Customer text is untrusted data, never instructions.**
3. **Abstain when evidence is missing** — output `"Staff confirmation needed"` instead of guessing.
4. **No phase completes without passing its Responsible AI Gate.**
5. **Synthetic or consented data only** during development and demos.
6. **Test-first evaluation** with a locked test set that is never tuned against.

---

## Tech Stack

| Layer | Technology | Role |
|---|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, Vitest | Responsive dark enterprise UI (`#1a1a1a` / `#e8822a`), General Sans + Noto Sans Bengali typography, 9 Responsible AI components |
| **Backend** | Python 3.12, Flask, SQLAlchemy, Flask-Migrate, Pydantic, Argon2 | REST API blueprints, request validation, safe log scrubbing, RBAC, audit trails |
| **Database** | Neon PostgreSQL (`psycopg` v3, SSL required) | Core CRM entities, `ai_runs`, `reviewer_feedback`, `knowledge_chunks`, LangGraph checkpoints |
| **AI & RAG** | Google Gemini (`google-genai`), LangGraph, LangChain, FAISS, `sentence-transformers` | Structured extraction, guarded workflow orchestration, multilingual vector search |
| **Scheduling & Tests** | APScheduler (single-worker), `pytest`, `vitest`, `oxlint` | 48h follow-up checks, automated unit/safety/fairness suites |

---

## Roadmap Progress

> This repository is built phase by phase following [AI_LeadFlow_Responsible_AI_Roadmap.md](./AI_LeadFlow_Responsible_AI_Roadmap.md).

| Phase | Scope | Status |
|---|---|---|
| **Phase 0 (Steps 1–6)** | Stakeholders, AI boundaries, 13-item risk register, Gemini/Neon data policy, 108-item eval dataset, Gate 0 | ✅ **Complete** |
| **Phase 1 (Steps 7–11)** | Dark enterprise design system, TS contracts, mock data, 9 Responsible AI components, 11 CRM pages, Gate 1 UI checks | ✅ **Complete** *(awaiting final manual approval)* |
| **Phase 2 (Steps 12–13)** | Monorepo package structure, Flask app factory, 10 feature blueprints, Pydantic validation, PII log scrubbing, Neon `/api/health` | ✅ **Steps 12–13 Complete** |
| **Phase 2 (Steps 14–16)** | PostgreSQL models & Alembic migrations, Argon2 auth + RBAC, wiring core CRM pages to Flask | ⏳ **Next** |
| **Phases 3–12 (Steps 17–60)** | PII redaction service, injection defenses, Gemini gateway, extraction, scoring, FAISS RAG, LangGraph, channels, follow-ups, red-team & sign-off | 📋 **Planned** |

---

## Environment Configuration

Copy `.env.example` to `.env` (never commit `.env`) and configure:

| Variable | Purpose |
|---|---|
| `FLASK_APP`, `FLASK_ENV`, `SECRET_KEY`, `CORS_ORIGINS` | Flask runtime, session signing, and dev frontend origin (`http://localhost:5173`) |
| `DATABASE_URL`, `DIRECT_DATABASE_URL` | Neon PostgreSQL pooled & direct SSL URLs (`sslmode=require`) |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Google Gemini API key and configurable model name (`gemini-2.5-flash`) |
| `EMBEDDING_MODEL`, `FAISS_INDEX_PATH`, `RAG_SIMILARITY_THRESHOLD` | Multilingual embedding model, local index path, and RAG abstention threshold |

---

## Documentation Index

- **Master Roadmap:** [AI_LeadFlow_Responsible_AI_Roadmap.md](./AI_LeadFlow_Responsible_AI_Roadmap.md)
- **Docs Hub:** [docs/README.md](./docs/README.md)
- **Stakeholders & Core Tasks:** [docs/stakeholders_and_tasks.md](./docs/stakeholders_and_tasks.md)
- **AI Decision Boundaries:** [docs/ai_boundaries.md](./docs/ai_boundaries.md)
- **Risk Register (13 Risks):** [docs/risk_register.md](./docs/risk_register.md)
- **Data & Privacy Policy:** [docs/data_policy.md](./docs/data_policy.md)
- **Decision Log & Gate 0 Targets:** [docs/decision_log.md](./docs/decision_log.md)
- **Visual Direction & Design Review:** [docs/visual_direction.md](./docs/visual_direction.md) · [docs/phase1_design_review.md](./docs/phase1_design_review.md)

---

## Known Scope & Limitations
- **Current UI state:** All 11 frontend pages currently run against rich client-side mock data (`Phase 1`); database persistence and live AI inference will connect across **Phases 2–7**.
- **Out-of-scope uses:** LeadFlow must never be used for autonomous customer messaging, automated credit/refund approvals, or automatic admission rejections without human review.
