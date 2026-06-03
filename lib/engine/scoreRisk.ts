import type { RiskLevel, SensitiveElement } from "./types";

export type ScoreResult = {
  score: number;
  riskLevel: RiskLevel;
  involvedDocumentIds: string[];
  crossDocumentCount: number;
  isSingleDocumentRestatement: boolean;
  comboReasons: string[];
};

// 문서: (TIME,LOC)→+20 / (TIME,LOC,FORCE)→+20 / (TIME,LOC,FORCE,VULN)→+30
//       (LOC,MOVE)→+20 / (EQUIP,VULN)→+20 / doc>=5→+20 / doc>=3→+10
const COMBO_RULES: { types: string[]; pts: number; reason: string }[] = [
  { types: ["DATE_TIME", "LOCATION"],                                                  pts: 20, reason: "일시·위치 결합 → 시점·장소 특정" },
  { types: ["DATE_TIME", "LOCATION", "PERSONNEL_SCALE"],                               pts: 20, reason: "일시·위치·병력 결합 → 작전 규모 노출" },
  { types: ["DATE_TIME", "LOCATION", "PERSONNEL_SCALE", "VULNERABILITY"],              pts: 30, reason: "일시·위치·병력·취약점 결합 → 공격 가치 급상승" },
  { types: ["LOCATION", "ROUTE"],                                                      pts: 20, reason: "위치·이동 결합 → 동선 추적" },
  { types: ["EQUIPMENT_STATUS", "VULNERABILITY"],                                      pts: 20, reason: "장비·취약점 결합 → 표적 정보" },
];

export function scoreRisk(
  sensitiveElements: SensitiveElement[],
  totalDocumentCount: number
): ScoreResult {
  const typeSet = new Set(sensitiveElements.map((e) => e.type));
  const allDocIds = new Set<string>();
  sensitiveElements.forEach((e) => e.sourceDocIds.forEach((id) => allDocIds.add(id)));

  const involvedDocumentIds = Array.from(allDocIds);
  const crossDocumentCount = involvedDocumentIds.length;

  let score = 0;
  const comboReasons: string[] = [];

  for (const rule of COMBO_RULES) {
    if (rule.types.every((t) => typeSet.has(t as never))) {
      score += rule.pts;
      comboReasons.push(rule.reason);
    }
  }

  if (crossDocumentCount >= 5) score += 20;
  else if (crossDocumentCount >= 3) score += 10;

  // 단일 원문 재표현 감점 (집적이 없으므로 위험 상승 없음)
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
    comboReasons,
  };
}
