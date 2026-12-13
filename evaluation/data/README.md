# Evaluation Dataset (Phase 0 — Step 5)

**Important Rules:**
1. **Synthetic / fictional data only:** All names, phone numbers (`01711000XXX`, `01811000XXX`, `01911000XXX`), emails (`@example.com`), transaction IDs, NIDs, and card numbers are completely fictional.
2. **Never tune prompts on `locked_test_set.json`:** Tune prompts, normalisation, and retrieval thresholds *only* on `dev_set.json`. Run `locked_test_set.json` only at Responsible AI Gates and release candidates.

## Files
- [dev_set.json](file:///c:/Work/Projects/LeadFlow/evaluation/data/dev_set.json) — 60 development examples (`Bangla`: 18, `Banglish`: 18, `English`: 18, `mixed`: 6; includes 5 counterfactual triples).
- [locked_test_set.json](file:///c:/Work/Projects/LeadFlow/evaluation/data/locked_test_set.json) — 48 locked test examples (`Bangla`: 14, `Banglish`: 14, `English`: 14, `mixed`: 6; includes 5 counterfactual triples).
- **Combined totals:** 108 examples (`Bangla`: 32, `Banglish`: 32, `English`: 32, `mixed`: 12).

## Validation
Run from the project root:
```powershell
.\.venv\Scripts\python.exe evaluation\scripts\validate_dataset.py
```
