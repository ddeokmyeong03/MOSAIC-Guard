import type { RiskLevel, SensitiveElement } from "./types";

export type ScoreResult = {
  score: number;
  riskLevel: RiskLevel;
  involvedDocumentIds: string[];
  crossDocumentCount: number;
  isSingleDocumentRestatement: boolean;
};

/**
 * 핵심 원칙:
 * - 민감요소 개수보다 서로 다른 원문에서 온 정보가 결합되는지가 중요하다.
 * - 단일 원문 재표현이면 점수를 낮춘다.
 */
export function scoreRisk(
  sensitiveElements: SensitiveElement[],
  totalDocumentCount: number
): ScoreResult {
  const typeSet = new Set(sensitiveElements.map((e) => e.type));
  const allDocIds = new Set<string>();
  sensitiveElements.forEach((e) => e.sourceDocIds.forEach((id) => allDocIds.add(id)));

  const involvedDocumentIds = Array.from(allDocIds);
  const crossDocumentCount = involvedDocumentIds.length;

  const has = (type: string) => typeSet.has(type as never);

  let score = 0;

  // 조합 위험 점수 — 서로 다른 유형의 결합
  if (has("DATE_TIME") && has("LOCATION") && has("PERSONNEL_SCALE")) score += 25;
  if (has("ROUTE") && has("LOCATION")) score += 20;
  if (has("EQUIPMENT_STATUS") && has("VULNERABILITY")) score += 25;
  if (has("MISSION_OR_ACTIVITY") && has("PERSONNEL_SCALE")) score += 10;

  // 관여 문서 수에 따른 가중치
  if (crossDocumentCount >= 3) score += 20;
  if (crossDocumentCount >= 5) score += 30;

  // 단일 원문 재표현이면 감점
  const isSingleDocumentRestatement =
    crossDocumentCount <= 1 && totalDocumentCount <= 1;
  if (isSingleDocumentRestatement) score -= 30;

  score = Math.max(0, Math.min(100, score));

  let riskLevel: RiskLevel;
  if (score >= 70) riskLevel = "HIGH";
  else if (score >= 40) riskLevel = "MEDIUM";
  else riskLevel = "LOW";

  return {
    score,
    riskLevel,
    involvedDocumentIds,
    crossDocumentCount,
    isSingleDocumentRestatement,
  };
}
