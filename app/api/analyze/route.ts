import { NextRequest, NextResponse } from "next/server";
import { caseStore } from "@/lib/data/caseStore";
import { analyzeCase } from "@/lib/engine/analyzeCase";
import { appendAuditEvent } from "@/lib/engine/auditHashChain";

export async function POST(req: NextRequest) {
  const { caseId } = await req.json();

  const mosaicCase = caseStore.getById(caseId);
  if (!mosaicCase) {
    return NextResponse.json({ error: "케이스를 찾을 수 없습니다." }, { status: 404 });
  }

  const analysis = await analyzeCase(mosaicCase);
  caseStore.update(caseId, { analysis });

  // 분석 완료 감사 이벤트 기록
  appendAuditEvent({
    caseId,
    actorId: "system",
    eventType: "RISK_ANALYZED",
    summary: `위험 분석 완료 — ${analysis.riskLevel} (점수: ${analysis.riskScore})`,
    payload: { riskLevel: analysis.riskLevel, score: analysis.riskScore },
  });

  if (analysis.riskLevel === "HIGH" || analysis.riskLevel === "MEDIUM") {
    appendAuditEvent({
      caseId,
      actorId: "system",
      eventType: "REVIEW_REQUIRED",
      summary: "보안담당자 검토 필요 상태로 전환",
    });
  }

  return NextResponse.json({ analysis });
}
