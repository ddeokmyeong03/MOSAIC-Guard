import { NextRequest, NextResponse } from "next/server";
import { caseStore } from "@/lib/data/caseStore";
import { analyzeCase } from "@/lib/engine/analyzeCase";
import { appendAuditEvent } from "@/lib/engine/auditHashChain";

// PYTHON_ENGINE_URL 이 설정돼 있으면 Python 엔진으로 프록시
const PYTHON_ENGINE_URL = process.env.PYTHON_ENGINE_URL ?? "";

async function analyzeViaPython(caseId: string) {
  const mosaicCase = caseStore.getById(caseId);
  if (!mosaicCase) return null;

  const body = {
    case_id: mosaicCase.id,
    title: mosaicCase.title,
    prompt: mosaicCase.prompt,
    output_text: mosaicCase.aiOutput,
    source_docs: mosaicCase.documents.map((d) => ({
      id: d.id,
      title: d.title,
      text: d.content,
      base_grade: d.initialLabel,
    })),
    user: "system",
  };

  const res = await fetch(`${PYTHON_ENGINE_URL}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Python 엔진 오류 (${res.status}): ${err}`);
  }

  return res.json();
}

export async function POST(req: NextRequest) {
  const { caseId } = await req.json();

  const mosaicCase = caseStore.getById(caseId);
  if (!mosaicCase) {
    return NextResponse.json({ error: "케이스를 찾을 수 없습니다." }, { status: 404 });
  }

  let analysis;
  let engineUsed: "python" | "typescript";

  if (PYTHON_ENGINE_URL) {
    try {
      analysis = await analyzeViaPython(caseId);
      engineUsed = "python";
    } catch (e) {
      console.error("[analyze] Python 엔진 실패, TypeScript 폴백:", e);
      analysis = await analyzeCase(mosaicCase);
      engineUsed = "typescript";
    }
  } else {
    analysis = await analyzeCase(mosaicCase);
    engineUsed = "typescript";
  }

  caseStore.update(caseId, { analysis });

  appendAuditEvent({
    caseId,
    actorId: "system",
    eventType: "RISK_ANALYZED",
    summary: `위험 분석 완료 — ${analysis.riskLevel} (점수: ${analysis.riskScore}) [엔진: ${engineUsed}]`,
    payload: { riskLevel: analysis.riskLevel, score: analysis.riskScore, engineUsed },
  });

  if (analysis.riskLevel === "HIGH" || analysis.riskLevel === "MEDIUM") {
    appendAuditEvent({
      caseId,
      actorId: "system",
      eventType: "REVIEW_REQUIRED",
      summary: "보안담당자 검토 필요 상태로 전환",
    });
  }

  return NextResponse.json({ analysis, engineUsed });
}
