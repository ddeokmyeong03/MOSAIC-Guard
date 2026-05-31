import type { EvidenceMapping, SensitiveElement, SourceDocument } from "./types";

/**
 * 민감요소를 원문 문서의 특정 문장과 매핑한다.
 */
export function mapEvidence(
  sensitiveElements: SensitiveElement[],
  documents: SourceDocument[]
): EvidenceMapping[] {
  const mappings: EvidenceMapping[] = [];
  let idCounter = 1;

  for (const element of sensitiveElements) {
    for (const docId of element.sourceDocIds) {
      const doc = documents.find((d) => d.id === docId);
      if (!doc) continue;

      // 원문에서 해당 표현이 포함된 문장 추출
      const sentences = doc.content
        .split(/[.。\n]/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const matchedSentence = sentences.find((s) => s.includes(element.text));

      mappings.push({
        id: `em-${String(idCounter++).padStart(3, "0")}`,
        outputSpan: element.text,
        riskType: element.type,
        sourceDocId: docId,
        sourceDocTitle: doc.title,
        sourceSentence: matchedSentence ?? `(원문에서 "${element.text}" 포함 문장)`,
        confidence: element.confidence,
      });
    }
  }

  return mappings;
}
