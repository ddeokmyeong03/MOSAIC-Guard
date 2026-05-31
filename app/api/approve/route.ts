import { NextRequest, NextResponse } from "next/server";
import { appendAuditEvent } from "@/lib/engine/auditHashChain";

export async function POST(req: NextRequest) {
  const { caseId, actorId, action } = await req.json() as {
    caseId: string;
    actorId: string;
    action: "approve" | "reject";
  };

  const eventType = action === "approve" ? "REVIEW_APPROVED" : "REVIEW_REJECTED";
  const summary =
    action === "approve"
      ? `보안담당자 승인 완료 (승인자: ${actorId})`
      : `반려 처리 (반려자: ${actorId})`;

  const event = appendAuditEvent({ caseId, actorId, eventType, summary });
  return NextResponse.json({ event });
}
