import type { AnalysisResult, MosaicCase } from "./types";
import { extractSensitiveElements } from "./extractSensitiveElements";
import { mapEvidence } from "./mapEvidence";
import { scoreRisk } from "./scoreRisk";
import { generateReason } from "./generateReason";
import { suggestExit } from "./suggestExit";

export async function analyzeCase(mosaicCase: MosaicCase): Promise<AnalysisResult> {
  const { id, documents, aiOutput } = mosaicCase;

  // L1: 규칙 + LLM 민감요소 추출
  const sensitiveElements = await extractSensitiveElements(aiOutput, documents);

  // L2: 조합위험 점수화
  const { score, riskLevel, involvedDocumentIds, crossDocumentCount, isSingleDocumentRestatement, comboReasons } =
    scoreRisk(sensitiveElements, documents.length);

  // L3: 근거문서 매핑
  const evidenceMappings = mapEvidence(sensitiveElements, documents);

  // L3: 문서별 근거 (suggestExit 입력용)
  const evidenceByDoc: Record<string, { category: string; value: string }[]> = {};
  for (const e of sensitiveElements) {
    for (const docId of e.sourceDocIds) {
      if (!evidenceByDoc[docId]) evidenceByDoc[docId] = [];
      evidenceByDoc[docId].push({ category: e.type, value: e.text });
    }
  }

  // 위험 사유 + 권고
  const { reasons, recommendation } = generateReason(
    riskLevel, score, sensitiveElements, crossDocumentCount, isSingleDocumentRestatement, comboReasons
  );

  // 두 갈래 출구
  const exit = suggestExit(riskLevel, comboReasons, evidenceByDoc);

  return {
    caseId: id,
    riskScore: score,
    riskLevel,
    sensitiveElements,
    evidenceMappings,
    crossDocumentCount,
    involvedDocumentIds,
    isSingleDocumentRestatement,
    riskReasons: reasons,
    recommendation,
    exit,
    analyzedAt: new Date().toISOString(),
  };
}
