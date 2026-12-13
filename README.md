# AI LeadFlow CRM (Responsible AI Edition)

An AI-assisted, multichannel lead management CRM supporting **Bangla**, **Banglish**, and **English** enquiries across WhatsApp, Facebook Messenger, Website chat, and Phone notes—built with human-in-the-loop approvals, local PII redaction, grounded RAG answers, and per-language fairness monitoring.

## Core Principles

- **AI proposes, humans decide:** AI never sends replies, moves leads to `Paid`/`Lost`, or deletes records autonomously.
- **Customer text is untrusted data:** Inbound text is delimited, screened for prompt injections, and separated from system actions.
- **Abstention over guessing:** Missing evidence or low confidence routes directly to `"Staff confirmation needed"`.
- **Privacy by design:** Phone numbers, emails, payment IDs, and NIDs are redacted locally before LLM calls.
- **Fairness first:** Evaluated separately across Bangla, Banglish, English, and mixed text against upfront Gate 0 parity targets.

## Project Structure

```text
LeadFlow/
├── frontend/                  # React + TypeScript + Vite + Tailwind CSS
│   └── src/
│       ├── components/        # layout/, rai/ (9 Responsible AI components), shared/
│       ├── pages/             # 11 CRM pages (Login through AI Quality)
│       ├── features/
│       ├── services/
│       ├── hooks/
│       ├── data/              # Realistic multilingual & edge-case mock data
│       └── types/             # Shared TypeScript contracts
├── backend/                   # Flask API + SQLAlchemy + LangGraph + LangChain/FAISS
│   ├── app/
│   │   ├── routes/            # Blueprints
│   │   ├── models/            # PostgreSQL models
│   │   ├── services/          # Business & LLM gateway services
│   │   ├── ai/
│   │   │   ├── guardrails/    # PII redaction, injection screening, output validation
│   │   │   ├── prompts/       # Versioned prompt templates
│   │   │   ├── extraction/    # Structured lead extraction
│   │   │   ├── scoring/       # Deterministic rule-based rubric
│   │   │   ├── rag/           # FAISS + knowledge_chunks retrieval
│   │   │   └── workflow/      # LangGraph orchestration & checkpoints
│   │   ├── integrations/      # Website chat, Meta webhooks, phone intake
│   │   ├── tasks/             # Single-worker 48h follow-up scheduler
│   │   └── utils/
│   ├── tests/
│   ├── config.py
│   ├── requirements.txt
│   └── run.py
├── knowledge_base/
│   ├── source_documents/
│   └── faiss_index/
├── evaluation/
│   ├── data/                  # dev_set.json + locked_test_set.json
│   ├── scripts/               # Dataset & per-language eval scripts
│   └── results/
├── docs/                      # Phase 0 & Phase 1 Responsible AI docs
├── .env.example
└── README.md
```

## Quick Start

### 1. Environment Setup
1. Copy `.env.example` to `.env` and fill in `SECRET_KEY`, `DATABASE_URL` / `DIRECT_DATABASE_URL` (Neon PostgreSQL with SSL), and `GEMINI_API_KEY`.
2. Activate the Python 3.12 virtual environment:
   ```powershell
   .\.venv\Scripts\Activate.ps1
   ```

### 2. Run Backend & Tests
```powershell
.\.venv\Scripts\python.exe backend\run.py
.\.venv\Scripts\python.exe -m pytest backend\tests\ -v
```

### 3. Run Frontend & Tests
```powershell
cd frontend
npm run dev
npm test
npm run lint
npm run build
```

### 4. Validate Evaluation Dataset
```powershell
.\.venv\Scripts\python.exe evaluation\scripts\validate_dataset.py
```

## Documentation
See [docs/README.md](file:///c:/Work/Projects/LeadFlow/docs/README.md) and [AI_LeadFlow_Responsible_AI_Roadmap.md](file:///c:/Work/Projects/LeadFlow/AI_LeadFlow_Responsible_AI_Roadmap.md).
