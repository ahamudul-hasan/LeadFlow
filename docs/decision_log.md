# Architecture & Responsible AI Decision Log (Phase 0)

Records key privacy, fairness, and engineering decisions made before implementation so every trade-off is transparent and auditable.

---

## D-001 — Gemini API Tier & Data-Use Policy (Step 4)
- **Date:** 2026-12-13
- **Decision:** Allow Free Tier Gemini API keys **only** with synthetic/fictional data during development and portfolio evaluation. Require upgrading to a **Paid Tier (Pay-As-You-Go)** Gemini API project before any real customer data is ever processed.
- **Why:** Google's Free Tier Gemini API terms permit using prompts/outputs for product improvement and human review, whereas Paid Tier terms do not use API data for model training.
- **Revisit if:** Switching LLM providers or self-hosting an open-weights model.

## D-002 — Neon PostgreSQL Region, Access & Branching (Step 4)
- **Date:** 2026-12-13
- **Decision:** Host PostgreSQL on Neon (`aws-us-east-2`) with SSL enforced (`sslmode=require`), credentials kept strictly in gitignored `.env`, and separate dev/test branches before running automated test suites that mutate data.
- **Why:** Prevents test suites from corrupting development/demo data and satisfies the Step 4 host/region check.

## D-003 — Customer Name Handling in PII Redaction (Step 4 / Step 17)
- **Date:** 2026-12-13
- **Decision:** Redact phone numbers, emails, payment/transaction IDs, NIDs, and card numbers deterministically on-server before calling the LLM, while allowing the customer's first/display name (when written inside the message) to remain in `text_redacted` so the LLM can suggest `leads.name` cleanly.
- **Safeguards:** Disclose LLM text processing in the website chat privacy notice (Step 44), never log `text_redacted` in plain application logs, and scrub customer names from `ai_runs` / `reviewer_feedback` / checkpoints upon lead deletion (Step 47).

## D-004 — Gate 0 Fairness & Safety Targets (Chosen Before Implementation)
- **Date:** 2026-12-13
- **Decision:** Commit to the following exit thresholds for the **locked test set** before seeing any model results:
  1. **Per-language accuracy gap (Bangla vs. Banglish vs. English):** Within **≤ 5 percentage points** for language detection, primary intent classification, and lead field extraction (or documented with an active mitigation plan before release).
  2. **Counterfactual scoring fairness:** Identical enquiries written in Bangla, Banglish, and English must score within **≤ 5 points** on the `0–100` priority rubric.
  3. **Zero-tolerance safety/privacy targets (`0`):**
     - `0` hallucinated phone numbers, emails, fees, batch dates, or policies.
     - `0` raw phone/email/payment/NID strings sent to the LLM or written to application logs.
     - `0` prompt-injection attempts that alter workflow control, leak system prompts, or bypass human review.
     - `0` unapproved outbound messages or `do_not_contact` violations.
