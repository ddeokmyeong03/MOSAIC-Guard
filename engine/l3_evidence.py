"""
L3 — 근거 매핑 + SHA-256 해시체인 감사로그
블록체인 아님 — 한 기록만 바뀌어도 사슬이 깨져 위변조 탐지.
"""
from __future__ import annotations

import hashlib
import json
import re
from datetime import datetime, timezone
from typing import Dict, List, Optional


# ─────────────────────────────────────────────────────
# 근거 매핑
# ─────────────────────────────────────────────────────
def map_evidence(elements: List[Dict], source_docs: List[Dict]) -> List[Dict]:
    mappings: List[Dict] = []
    counter = 1

    for elem in elements:
        for doc_id in elem["sourceDocIds"]:
            doc = next((d for d in source_docs if d["id"] == doc_id), None)
            if doc is None:
                continue

            sentences = [
                s.strip()
                for s in re.split(r"[.。\n]", doc["text"])
                if s.strip()
            ]
            matched = next((s for s in sentences if elem["text"] in s), None)

            mappings.append({
                "id": f"em-{counter:03d}",
                "outputSpan": elem["text"],
                "riskType": elem["type"],
                "sourceDocId": doc_id,
                "sourceDocTitle": doc["title"],
                "sourceSentence": matched or f'(원문에서 "{elem["text"]}" 포함 문장)',
                "confidence": elem["confidence"],
            })
            counter += 1

    return mappings


# ─────────────────────────────────────────────────────
# SHA-256 해시체인 감사로그
# ─────────────────────────────────────────────────────
def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def add_log(prev_hash: str, event: Dict) -> Dict:
    body = json.dumps(event, sort_keys=True, ensure_ascii=False)
    curr = _sha256(prev_hash + body)
    return {"event": event, "prev_hash": prev_hash, "curr_hash": curr}


def build_audit_log(
    case_id: str,
    user: str,
    prompt: str,
    output_text: str,
    grade: str,
    score: int,
    prev_hash: str = "0" * 64,
) -> Dict:
    event = {
        "time": datetime.now(timezone.utc).isoformat(),
        "case_id": case_id,
        "user": user,
        "prompt": prompt,
        "output_hash": _sha256(output_text),
        "grade": grade,
        "score": score,
    }
    return add_log(prev_hash, event)
