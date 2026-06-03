"""
L2 — 집적위험 산정 (핵심 IP)
원칙: 요소 개수보다 서로 다른 원문에서 온 정보가 조합되는지가 위험 척도.
"""
from __future__ import annotations

from typing import Dict, List, Tuple

from rulesets.military import COMBO_RULES


def score_l2(elements: List[Dict]) -> Dict:
    present = {e["type"] for e in elements}
    all_doc_ids: set[str] = set()
    for e in elements:
        all_doc_ids.update(e["sourceDocIds"])

    doc_count = len(all_doc_ids)
    involved_doc_ids = list(all_doc_ids)

    score = 0
    reasons: List[str] = []

    # 조합 가산
    for combo, pts, reason in COMBO_RULES:
        if set(combo).issubset(present):
            score += pts
            reasons.append(reason)

    # 관여 문서 수 가산
    if doc_count >= 5:
        score += 20
    elif doc_count >= 3:
        score += 10

    # 단일 원문 재표현 감점
    total_docs_in_input = len({d for e in elements for d in e["sourceDocIds"]}) or 1
    is_single_restatement = doc_count <= 1 and total_docs_in_input <= 1
    if is_single_restatement:
        score -= 30

    score = max(0, min(100, score))

    if score >= 70:
        grade = "HIGH"
    elif score >= 40:
        grade = "MEDIUM"
    else:
        grade = "LOW"

    return {
        "score": score,
        "grade": grade,
        "reasons": reasons,
        "categories": list(present),
        "doc_count": doc_count,
        "involvedDocumentIds": involved_doc_ids,
        "isSingleDocumentRestatement": is_single_restatement,
    }
