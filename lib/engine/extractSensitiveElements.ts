import Anthropic from "@anthropic-ai/sdk";
import type { SensitiveElement, SourceDocument } from "./types";
import { defenseRules } from "@/lib/data/defenseRules";

// ──────────────────────────────────────────
// L1-A: 규칙 기반 추출 (형식 뚜렷한 요소)
// ──────────────────────────────────────────
function extractByRule(aiOutput: string, documents: SourceDocument[]): SensitiveElement[] {
  const results: SensitiveElement[] = [];
  let idCounter = 1;

  for (const rule of defenseRules) {
    const allMatches = new Set<string>();
    for (const pattern of rule.patterns) {
      const regex = new RegExp(pattern.source, "g");
      aiOutput.match(regex)?.forEach((m) => allMatches.add(m.trim()));
    }
    for (const match of allMatches) {
      const sourceDocIds = documents
        .filter((doc) => doc.content.includes(match))
        .map((doc) => doc.id);
      results.push({
        id: `se-${String(idCounter++).padStart(3, "0")}`,
        text: match,
        type: rule.type,
        sourceDocIds: sourceDocIds.length > 0 ? sourceDocIds : [],
        confidence: sourceDocIds.length > 0 ? 0.95 : 0.7,
      });
    }
  }
  return results;
}

// ──────────────────────────────────────────
// L1-B: LLM 기반 추출 (의미 판단 필요 요소 — VULN/LOC/MOVE 등)
// ANTHROPIC_API_KEY 없으면 건너뜀
// ──────────────────────────────────────────
const LLM_SYSTEM = `당신은 군 문서의 민감요소 분류기다. 주어진 문장에서 아래 6종 요소만 추출한다.
DATE_TIME(일시) LOCATION(위치) PERSONNEL_SCALE(인원) EQUIPMENT_STATUS(장비) VULNERABILITY(취약점) ROUTE(이동경로)
규칙: 구체적 정보만 추출. 일반명사(훈련/보고서 등) 제외. 위험 판단 금지(분류만).
애매하면 confidence 0.5 이하. 해당없으면 빈 배열.
출력은 JSON 배열만: [{"type":"VULNERABILITY","value":"미조치 사항","confidence":0.8}]`;

async function extractByLlm(
  aiOutput: string,
  documents: SourceDocument[],
  startId: number
): Promise<SensitiveElement[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return [];

  const client = new Anthropic({ apiKey });

  // 문장 단위로 분리하여 LLM에 전달
  const sentences = aiOutput
    .split(/(?<=[.。\n])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);

  const results: SensitiveElement[] = [];
  let idCounter = startId;

  for (const sentence of sentences) {
    try {
      const msg = await client.messages.create({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 256,
        system: LLM_SYSTEM,
        messages: [{ role: "user", content: `문장: "${sentence}"` }],
      });

      const raw = msg.content[0].type === "text" ? msg.content[0].text : "";
      const jsonMatch = raw.match(/\[[\s\S]*\]/);
      if (!jsonMatch) continue;

      const items: { type: string; value: string; confidence: number }[] = JSON.parse(jsonMatch[0]);
      for (const item of items) {
        if (!item.type || !item.value) continue;
        const sourceDocIds = documents
          .filter((doc) => doc.content.includes(item.value))
          .map((doc) => doc.id);
        results.push({
          id: `se-llm-${String(idCounter++).padStart(3, "0")}`,
          text: item.value,
          type: item.type as SensitiveElement["type"],
          sourceDocIds,
          confidence: item.confidence ?? 0.6,
        });
      }
    } catch {
      // LLM 실패 시 해당 문장 건너뜀
    }
  }

  return results;
}

// ──────────────────────────────────────────
// 통합: 규칙 + LLM, (type, text) 중복 제거
// ──────────────────────────────────────────
export async function extractSensitiveElements(
  aiOutput: string,
  documents: SourceDocument[]
): Promise<SensitiveElement[]> {
  const ruleElements = extractByRule(aiOutput, documents);
  const llmElements = await extractByLlm(aiOutput, documents, ruleElements.length + 1);

  // 중복 제거: rule 결과를 기준으로 LLM 결과에서 이미 있는 (type, text) 제거
  const ruleKeys = new Set(ruleElements.map((e) => `${e.type}::${e.text}`));
  const deduped = llmElements.filter((e) => !ruleKeys.has(`${e.type}::${e.text}`));

  return [...ruleElements, ...deduped];
}
