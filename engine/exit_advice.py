"""
출구 제시 — 두 갈래 (우연 포함 제거 / 정규 보안 흐름)
AI는 판정 안 함 — 경로 제시만, 최종 결정은 보안담당자/결재자.
"""
from __future__ import annotations

from typing import Dict, List, Optional

# 위험기여 우선순위: VULN > FORCE > EQUIP > MOVE > LOC > TIME
_PRIORITY = [
    "VULNERABILITY",
    "PERSONNEL_SCALE",
    "EQUIPMENT_STATUS",
    "ROUTE",
    "LOCATION",
    "DATE_TIME",
]

_CAT_LABEL = {
    "VULNERABILITY":    "취약점",
    "PERSONNEL_SCALE":  "병력 규모",
    "EQUIPMENT_STATUS": "장비 상태",
    "ROUTE":            "이동 경로",
    "LOCATION":         "위치",
    "DATE_TIME":        "일시",
}


def _find_top_contributor(
    evidence_by_doc: Dict[str, List[Dict]]
) -> Optional[Dict[str, str]]:
    for cat in _PRIORITY:
        for doc_id, items in evidence_by_doc.items():
            if any(it["category"] == cat for it in items):
                return {"docId": doc_id, "category": cat}
    return None


def suggest_exit(
    grade: str,
    combo_reasons: List[str],
    evidence_by_doc: Dict[str, List[Dict]],
) -> Dict:
    if grade == "LOW":
        return {"type": "pass", "msg": "위험 상승 없음 — 진행 가능"}

    top = _find_top_contributor(evidence_by_doc)
    cat_label = _CAT_LABEL.get(top["category"], top["category"]) if top else "민감요소"
    doc_ref = top["docId"] if top else "관련 문서"

    return {
        "type": "review",
        "cause": combo_reasons,
        "exit_A": (
            f"{cat_label} 정보가 우연히 포함됐다면 "
            f"{doc_ref} 관련 내용 제거 시 등급 하락 가능"
        ),
        "exit_B": (
            "이 정보가 문서의 본래 목적이라면 내용 수정이 아니라 "
            "정규 보안 흐름(결재·보안전송·접근통제)으로 처리 권고"
        ),
        "note": "최종 판단·조치는 보안담당자/결재자가 수행",
    }
