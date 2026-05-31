import type { SensitiveElement, SourceDocument } from "./types";
import { defenseRules } from "@/lib/data/defenseRules";

/**
 * AI 산출물 텍스트에서 민감요소를 추출한다.
 * 초기 PoC: 규칙 기반 패턴 매칭.
 * 추후 LLM 호출로 교체 가능하도록 인터페이스 분리.
 */
export function extractSensitiveElements(
  aiOutput: string,
  documents: SourceDocument[]
): SensitiveElement[] {
  const results: SensitiveElement[] = [];
  let idCounter = 1;

  for (const rule of defenseRules) {
    const allMatches = new Set<string>();

    for (const pattern of rule.patterns) {
      const regex = new RegExp(pattern.source, pattern.flags.includes("g") ? "g" : "g");
      const matches = aiOutput.match(regex);
      if (matches) {
        matches.forEach((m) => allMatches.add(m.trim()));
      }
    }

    for (const match of allMatches) {
      // 어느 원문에 이 표현이 있는지 확인
      const sourceDocIds = documents
        .filter((doc) => doc.content.includes(match))
        .map((doc) => doc.id);

      results.push({
        id: `se-${String(idCounter++).padStart(3, "0")}`,
        text: match,
        type: rule.type,
        sourceDocIds: sourceDocIds.length > 0 ? sourceDocIds : [],
        confidence: sourceDocIds.length > 0 ? 0.9 : 0.7,
      });
    }
  }

  return results;
}
