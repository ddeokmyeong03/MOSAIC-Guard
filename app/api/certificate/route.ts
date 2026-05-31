import { NextRequest, NextResponse } from "next/server";
import { caseStore } from "@/lib/data/caseStore";
import { getAuditChain, appendAuditEvent } from "@/lib/engine/auditHashChain";
import { sha256 } from "@/lib/utils/hash";
import type { Certificate } from "@/lib/engine/types";

export async function POST(req: NextRequest) {
  const { caseId } = await req.json();

  const mosaicCase = caseStore.getById(caseId);
  if (!mosaicCase || !mosaicCase.analysis) {
    return NextResponse.json(
      { error: "분석 결과가 없습니다. 먼저 분석을 실행하세요." },
      { status: 400 }
    );
  }

  const { analysis } = mosaicCase;
  const chain = getAuditChain(caseId);

  const outputHash = sha256(mosaicCase.aiOutput);
  const auditRootHash =
    chain.length > 0 ? chain[chain.length - 1].currentHash : sha256("no-audit");

  const certificate: Certificate = {
    certificateId: `CERT-${caseId.toUpperCase()}-${Date.now()}`,
    caseId,
    riskLevel: analysis.riskLevel,
    outputHash,
    auditRootHash,
    issuedAt: new Date().toISOString(),
    status: analysis.riskLevel === "LOW" ? "APPROVED" : "REVIEW_REQUIRED",
  };

  // 인증서 발급 감사 이벤트
  appendAuditEvent({
    caseId,
    actorId: "system",
    eventType: "CERTIFICATE_CREATED",
    summary: `검수 인증서 발급 — ${certificate.certificateId}`,
    payload: { certificateId: certificate.certificateId, outputHash },
  });

  return NextResponse.json({ certificate });
}
