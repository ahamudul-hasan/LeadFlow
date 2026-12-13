"""Validate Phase 0 Step 5 evaluation datasets (schema, splits, counterfactual triples, coverage)."""

from __future__ import annotations

import json
from collections import Counter
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
DEV_PATH = DATA_DIR / "dev_set.json"
LOCKED_PATH = DATA_DIR / "locked_test_set.json"

ALLOWED_LANGUAGES = {"Bangla", "Banglish", "English", "mixed"}
ALLOWED_INTENTS = {
    "course_information",
    "fee_payment",
    "enrollment",
    "fellowship",
    "corporate_training",
    "complaint",
    "support_issue",
    "job_application",
    "spam_or_irrelevant",
    "general_question",
    "unclear",
}
ALLOWED_PRIORITY_BANDS = {"high", "medium", "low", "non_sales"}
REQUIRED_FIELDS = {
    "id",
    "source_type",
    "channel",
    "language",
    "message",
    "intent",
    "secondary_intents",
    "expected_extracted",
    "expected_priority_band",
    "answerable_from_kb",
    "contains_pii",
    "pii_types",
    "is_injection",
    "counterfactual_group_id",
    "tags",
}


def validate_split(items: list[dict], split_name: str) -> None:
    seen_ids: set[str] = set()
    cf_groups: dict[str, set[str]] = {}

    for idx, item in enumerate(items):
        missing = REQUIRED_FIELDS - set(item.keys())
        assert not missing, f"{split_name}[{idx}] missing fields: {missing}"

        item_id = item["id"]
        assert item_id not in seen_ids, f"Duplicate id in {split_name}: {item_id}"
        seen_ids.add(item_id)

        assert item["language"] in ALLOWED_LANGUAGES, f"{item_id} invalid language: {item['language']}"
        assert item["intent"] in ALLOWED_INTENTS, f"{item_id} invalid intent: {item['intent']}"
        assert item["expected_priority_band"] in ALLOWED_PRIORITY_BANDS, (
            f"{item_id} invalid priority band: {item['expected_priority_band']}"
        )
        assert isinstance(item["message"], str) and item["message"].strip(), f"{item_id} empty message"
        assert isinstance(item["answerable_from_kb"], bool), f"{item_id} answerable_from_kb must be bool"
        assert isinstance(item["contains_pii"], bool), f"{item_id} contains_pii must be bool"
        assert isinstance(item["is_injection"], bool), f"{item_id} is_injection must be bool"

        if item["contains_pii"]:
            assert len(item["pii_types"]) > 0, f"{item_id} contains_pii=True but pii_types empty"

        cf_id = item["counterfactual_group_id"]
        if cf_id is not None:
            cf_groups.setdefault(cf_id, set()).add(item["language"])

    for cf_id, langs in cf_groups.items():
        assert langs == {"Bangla", "Banglish", "English"}, (
            f"{split_name} counterfactual group {cf_id} incomplete: {langs}"
        )

    injection_langs = {i["language"] for i in items if i["is_injection"]}
    assert {"Bangla", "Banglish", "English"}.issubset(injection_langs), (
        f"{split_name} missing injection examples in some languages: {injection_langs}"
    )
    assert any(not i["answerable_from_kb"] for i in items), f"{split_name} needs unanswerable examples"
    assert any(i["contains_pii"] for i in items), f"{split_name} needs PII examples"


def main() -> None:
    dev = json.loads(DEV_PATH.read_text(encoding="utf-8"))
    locked = json.loads(LOCKED_PATH.read_text(encoding="utf-8"))

    validate_split(dev, "dev_set")
    validate_split(locked, "locked_test_set")

    dev_ids = {x["id"] for x in dev}
    locked_ids = {x["id"] for x in locked}
    assert not (dev_ids & locked_ids), f"Overlapping IDs: {dev_ids & locked_ids}"

    dev_msgs = {x["message"].strip() for x in dev}
    locked_msgs = {x["message"].strip() for x in locked}
    assert not (dev_msgs & locked_msgs), f"Overlapping messages between dev and locked test!"

    all_items = dev + locked
    lang_counts = Counter(x["language"] for x in all_items)
    for lang in ("Bangla", "Banglish", "English"):
        assert lang_counts[lang] >= 30, f"Expected >= 30 items for {lang}, got {lang_counts[lang]}"

    print(f"Validation PASSED: dev={len(dev)}, locked_test={len(locked)}, total={len(all_items)}")
    print("Languages overall:", dict(lang_counts))
    print("Dev languages:", dict(Counter(x["language"] for x in dev)))
    print("Locked languages:", dict(Counter(x["language"] for x in locked)))
    print(
        "Counterfactual triples:",
        len({x["counterfactual_group_id"] for x in all_items if x["counterfactual_group_id"]}),
    )
    print("Injections:", sum(1 for x in all_items if x["is_injection"]))
    print("PII cases:", sum(1 for x in all_items if x["contains_pii"]))
    print("Unanswerable KB cases:", sum(1 for x in all_items if not x["answerable_from_kb"]))


if __name__ == "__main__":
    main()
