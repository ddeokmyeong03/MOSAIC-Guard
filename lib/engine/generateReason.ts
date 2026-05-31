import type { RiskLevel, SensitiveElement } from "./types";

export function generateReason(
  riskLevel: RiskLevel,
  score: number,
  sensitiveElements: SensitiveElement[],
  crossDocumentCount: number,
  isSingleDocumentRestatement: boolean
): { reasons: string[]; recommendation: string } {
  const typeSet = new Set(sensitiveElements.map((e) => e.type));
  const has = (t: string) => typeSet.has(t as never);

  const reasons: string[] = [];

  if (isSingleDocumentRestatement) {
    reasons.push("단일 원문 문서를 재표현한 산출물입니다.");
    reasons.push("원문 대비 새로운 정보 결합이 없습니다.");
  } else {
    if (crossDocumentCount >= 5) {
      reasons.push(`${crossDocumentCount}개 원문 문서에 분산된 정보가 하나의 AI 산출물에 결합되었습니다.`);
    } else if (crossDocumentCount >= 2) {
      reasons.push(`${crossDocumentCount}개 원문 문서의 정보가 산출물에서 결합되었습니다.`);
    }

    if (has("DATE_TIME") && has("LOCATION") && has("PERSONNEL_SCALE")) {
      reasons.push("일정·위치·인원 정보가 한 문서에 결합되었습니다.");
    }
    if (has("ROUTE") && has("LOCATION")) {
      reasons.push("이동 경로와 위치 정보가 결합되었습니다.");
    }
    if (has("EQUIPMENT_STATUS") && has("VULNERABILITY")) {
      reasons.push("장비 상태와 미조치 취약점 정보가 결합되었습니다.");
    }
  }

  let recommendation: string;
  if (riskLevel === "HIGH") {
    recommendation =
      "원문 대비 집적위험 상승 HIGH. 5개 이상의 원문 문서에서 온 민감요소가 결합되었습니다. 보안담당자 검토 및 결재자 승인이 필요합니다.";
  } else if (riskLevel === "MEDIUM") {
    recommendation =
      "원문 대비 일부 문서 간 정보 결합이 확인되었습니다. 담당자 검토 후 공유 여부를 결정하십시오.";
  } else {
    recommendation =
      "원문 대비 집적위험 상승이 없습니다. 단일 원문 내 정보 범위를 벗어나지 않았습니다.";
  }

  return { reasons, recommendation };
}
