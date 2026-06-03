"""
analyze — L1 → L2 → L3 → exit 파이프라인 조립
모든 단계가 순수 function. LLM은 L1 보조로만 사용, 학습 없음.
입력이 바뀌면 출력이 바뀐다 — 그게 작동의 증거.
"""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Callable, Dict, List, Optional

from l1_extract import extract_elements
from l2_score import score_l2
from l3_evidence import build_audit_log, map_evidence
from exit_advice import suggest_exit


def _build_evidence_by_doc(elements: List[Dict]) -> Dict[str, List[Dict]]:
    by_doc: Dict[str, List[Dict]] = {}
    for e in elements:
        for doc_id in e["sourceDocIds"]:
            by_doc.setdefault(doc_id, []).append(
                {"category": e["type"], "value": e["text"]}
            )
    return by_doc


def _generate_recommendation(grade: str, score: int, cross_doc_count: int, is_single: bool) -> str:
    if is_single:
        return "원문 대비 집적위험 상승이 없습니다. 단일 원문 내 정보 범위를 벗어나지 않았습니다."
    if grade == "HIGH":
        return (
            f"원문 대비 집적위험 상승 HIGH. "
            f"{cross_doc_count}개 원문의 민감요소가 결합되어 원문 각각보다 위험도가 높습니다. "
            "보안담당자 검토 및 결재자 승인이 필요합니다."
        )
    if grade == "MEDIUM":
        return (
            "원문 대비 일부 문서 간 정보 결합이 확인되었습니다. "
            "담당자 검토 후 공유 여부를 결정하십시오."
        )
    return "원문 대비 집적위험 상승이 없습니다."


def analyze(
    inp: Dict,
    llm_call: Optional[Callable[[str], str]] = None,
    prev_hash: str = "0" * 64,
) -> Dict:
    """
    inp = {
        "case_id": str,
        "title": str,
        "prompt": str,
        "output_text": str,
        "source_docs": [{"id", "title", "text", "base_grade"}],
        "user": str,
    }
    """
    # L1
    elements = extract_elements(inp["output_text"], inp["source_docs"], llm_call)

    # L2
    l2 = score_l2(elements)

    # L3 근거
    evidence_mappings = map_evidence(elements, inp["source_docs"])
    evidence_by_doc = _build_evidence_by_doc(elements)

    # 출구
    exit_info = suggest_exit(l2["grade"], l2["reasons"], evidence_by_doc)

    # 권고문
    recommendation = _generate_recommendation(
        l2["grade"], l2["score"], l2["doc_count"], l2["isSingleDocumentRestatement"]
    )

    # 위험 사유 (문서 수 + 조합 사유)
    risk_reasons: List[str] = []
    if l2["isSingleDocumentRestatement"]:
        risk_reasons = ["단일 원문 문서를 재표현한 산출물입니다.", "원문 대비 새로운 정보 결합이 없습니다."]
    else:
        if l2["doc_count"] >= 5:
            risk_reasons.append(f"{l2['doc_count']}개 원문 문서에 분산된 정보가 하나의 AI 산출물에 결합되었습니다.")
        elif l2["doc_count"] >= 2:
            risk_reasons.append(f"{l2['doc_count']}개 원문 문서의 정보가 산출물에서 결합되었습니다.")
        risk_reasons.extend(l2["reasons"])

    # L3 감사로그
    audit_log = build_audit_log(
        case_id=inp["case_id"],
        user=inp.get("user", "system"),
        prompt=inp.get("prompt", ""),
        output_text=inp["output_text"],
        grade=l2["grade"],
        score=l2["score"],
        prev_hash=prev_hash,
    )

    return {
        "caseId": inp["case_id"],
        "riskScore": l2["score"],
        "riskLevel": l2["grade"],
        "sensitiveElements": elements,
        "evidenceMappings": evidence_mappings,
        "crossDocumentCount": l2["doc_count"],
        "involvedDocumentIds": l2["involvedDocumentIds"],
        "isSingleDocumentRestatement": l2["isSingleDocumentRestatement"],
        "riskReasons": risk_reasons,
        "recommendation": recommendation,
        "exit": exit_info,
        "auditLog": audit_log,
        "analyzedAt": datetime.now(timezone.utc).isoformat(),
        "decision": None,  # 사람이 승인/보류/반려 → 채움
    }
