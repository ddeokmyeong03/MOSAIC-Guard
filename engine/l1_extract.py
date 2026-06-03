"""
L1 — 민감요소 추출
L1-A: 규칙 기반 (정규식) — 형식 뚜렷한 요소 (빠르고 확실)
L1-B: LLM 기반 — 의미 판단 필요 요소 (VULN/LOC/MOVE 등)
       llm_call 이 None 이면 건너뜀 (폐쇄망 규칙-온리 모드)
"""
from __future__ import annotations

import json
import re
from typing import Callable, Dict, List, Optional

from rulesets.military import RULES


# ─────────────────────────────────────────────────────
# 공통 데이터 구조
# ─────────────────────────────────────────────────────
def _make_element(
    eid: str, text: str, etype: str, source_doc_ids: List[str], confidence: float
) -> Dict:
    return {
        "id": eid,
        "text": text,
        "type": etype,
        "sourceDocIds": source_doc_ids,
        "confidence": confidence,
    }


# ─────────────────────────────────────────────────────
# L1-A: 규칙 기반 추출
# ─────────────────────────────────────────────────────
def extract_by_rule(output_text: str, source_docs: List[Dict]) -> List[Dict]:
    results: List[Dict] = []
    counter = 1

    for rule in RULES:
        matches: set[str] = set()
        for pattern in rule.patterns:
            for m in pattern.finditer(output_text):
                matches.add(m.group().strip())

        for match in matches:
            doc_ids = [d["id"] for d in source_docs if match in d["text"]]
            results.append(
                _make_element(
                    eid=f"se-{counter:03d}",
                    text=match,
                    etype=rule.type,
                    source_doc_ids=doc_ids,
                    confidence=0.95 if doc_ids else 0.7,
                )
            )
            counter += 1

    return results


# ─────────────────────────────────────────────────────
# L1-B: LLM 기반 추출
# ─────────────────────────────────────────────────────
LLM_SYSTEM = (
    "당신은 군 문서의 민감요소 분류기다. 주어진 문장에서 아래 6종 요소만 추출한다.\n"
    "DATE_TIME(일시) LOCATION(위치) PERSONNEL_SCALE(인원) "
    "EQUIPMENT_STATUS(장비) VULNERABILITY(취약점) ROUTE(이동경로)\n"
    "규칙: 구체적 정보만 추출. 일반명사(훈련/보고서 등) 제외. 위험 판단 금지(분류만).\n"
    "애매하면 confidence 0.5 이하. 해당없으면 빈 배열.\n"
    '출력은 JSON 배열만: [{"type":"VULNERABILITY","value":"미조치 사항","confidence":0.8}]'
)


def extract_by_llm(
    output_text: str,
    source_docs: List[Dict],
    start_id: int,
    llm_call: Callable[[str], str],
) -> List[Dict]:
    sentences = [
        s.strip()
        for s in re.split(r"(?<=[.。\n])", output_text)
        if len(s.strip()) > 10
    ]

    results: List[Dict] = []
    counter = start_id

    for sentence in sentences:
        try:
            raw = llm_call(f'문장: "{sentence}"')
            m = re.search(r"\[.*\]", raw, re.DOTALL)
            if not m:
                continue
            items = json.loads(m.group())
            for item in items:
                if not item.get("type") or not item.get("value"):
                    continue
                value = item["value"]
                doc_ids = [d["id"] for d in source_docs if value in d["text"]]
                results.append(
                    _make_element(
                        eid=f"se-llm-{counter:03d}",
                        text=value,
                        etype=item["type"],
                        source_doc_ids=doc_ids,
                        confidence=float(item.get("confidence", 0.6)),
                    )
                )
                counter += 1
        except Exception:
            pass  # 해당 문장 건너뜀

    return results


# ─────────────────────────────────────────────────────
# 통합: 규칙 + LLM, (type, text) 중복 제거
# ─────────────────────────────────────────────────────
def extract_elements(
    output_text: str,
    source_docs: List[Dict],
    llm_call: Optional[Callable[[str], str]] = None,
) -> List[Dict]:
    rule_elems = extract_by_rule(output_text, source_docs)

    llm_elems: List[Dict] = []
    if llm_call is not None:
        llm_elems = extract_by_llm(output_text, source_docs, len(rule_elems) + 1, llm_call)

    rule_keys = {(e["type"], e["text"]) for e in rule_elems}
    deduped = [e for e in llm_elems if (e["type"], e["text"]) not in rule_keys]

    return rule_elems + deduped
