import type { AnalysisResult, MosaicCase } from "./types";
import { extractSensitiveElements } from "./extractSensitiveElements";
import { mapEvidence } from "./mapEvidence";
import { scoreRisk } from "./scoreRisk";
import { generateReason } from "./generateReason";

export function analyzeCase(mosaicCase: MosaicCase): AnalysisResult {
  const { id, documents, aiOutput } = mosaicCase;

  // L1 민감요소 추출
  const sensitiveElements = extractSensitiveElements(aiOutput, documents);

  // L2 조합위험 점수화
  const { score, riskLevel, involvedDocumentIds, crossDocumentCount, isSingleDocumentRestatement } =
    scoreRisk(sensitiveElements, documents.length);

  // L3 근거문서 매핑
  const evidenceMappings = mapEvidence(sensitiveElements, documents);

  // 위험 사유 및 권고 생성
  const { reasons, recommendation } = generateReason(
    riskLevel,
    score,
    sensitiveElements,
    crossDocumentCount,
    isSingleDocumentRestatement
  );

  return {
    caseId: id,
    riskScore: score,
    riskLevel,
    sensitiveElements,
    evidenceMappings,
    crossDocumentCount,
    involvedDocumentIds,
    riskReasons: reasons,
    recommendation,
    analyzedAt: new Date().toISOString(),
  };
}
