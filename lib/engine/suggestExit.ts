import type { ExitAdvice } from "./types";

type EvidenceByDoc = Record<string, { category: string; value: string }[]>;

// VULN > FORCE > EQUIP > MOVE > LOC > TIME 순으로 위험기여 큰 요소 탐색
const PRIORITY = [
  "VULNERABILITY",
  "PERSONNEL_SCALE",
  "EQUIPMENT_STATUS",
  "ROUTE",
  "LOCATION",
  "DATE_TIME",
];

function findTopContributor(evidenceByDoc: EvidenceByDoc): { docId: string; category: string } | null {
  for (const cat of PRIORITY) {
    for (const [docId, items] of Object.entries(evidenceByDoc)) {
      if (items.some((it) => it.category === cat)) {
        return { docId, category: cat };
      }
    }
  }
  return null;
}

const CAT_LABEL: Record<string, string> = {
  VULNERABILITY:     "취약점",
  PERSONNEL_SCALE:   "병력 규모",
  EQUIPMENT_STATUS:  "장비 상태",
  ROUTE:             "이동 경로",
  LOCATION:          "위치",
  DATE_TIME:         "일시",
};

export function suggestExit(
  riskLevel: "LOW" | "MEDIUM" | "HIGH",
  comboReasons: string[],
  evidenceByDoc: EvidenceByDoc
): ExitAdvice {
  if (riskLevel === "LOW") {
    return { type: "pass", msg: "위험 상승 없음 — 진행 가능" };
  }

  const top = findTopContributor(evidenceByDoc);
  const catLabel = top ? (CAT_LABEL[top.category] ?? top.category) : "민감요소";
  const docRef = top ? top.docId : "관련 문서";

  return {
    type: "review",
    cause: comboReasons,
    exit_A: `${catLabel} 정보가 우연히 포함됐다면 ${docRef} 관련 내용 제거 시 등급 하락 가능`,
    exit_B:
      "이 정보가 문서의 본래 목적이라면 내용 수정이 아니라 " +
      "정규 보안 흐름(결재·보안전송·접근통제)으로 처리 권고",
    note: "최종 판단·조치는 보안담당자/결재자가 수행",
  };
}
