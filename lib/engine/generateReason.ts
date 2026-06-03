import type { RiskLevel, SensitiveElement } from "./types";

export function generateReason(
  riskLevel: RiskLevel,
  score: number,
  sensitiveElements: SensitiveElement[],
  crossDocumentCount: number,
  isSingleDocumentRestatement: boolean,
  comboReasons: string[]
): { reasons: string[]; recommendation: string } {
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
    // 조합 규칙에서 실제 발생한 이유를 그대로 전달
    reasons.push(...comboReasons);
  }

  let recommendation: string;
  if (riskLevel === "HIGH") {
    recommendation =
      "원문 대비 집적위험 상승 HIGH. " +
      "복수 원문의 민감요소가 결합되어 원문 각각보다 위험도가 높습니다. " +
      "보안담당자 검토 및 결재자 승인이 필요합니다.";
  } else if (riskLevel === "MEDIUM") {
    recommendation =
      "원문 대비 일부 문서 간 정보 결합이 확인되었습니다. " +
      "담당자 검토 후 공유 여부를 결정하십시오.";
  } else {
    recommendation =
      "원문 대비 집적위험 상승이 없습니다. " +
      "단일 원문 내 정보 범위를 벗어나지 않았습니다.";
  }

  return { reasons, recommendation };
}
