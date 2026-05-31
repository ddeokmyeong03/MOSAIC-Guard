import { NextRequest, NextResponse } from "next/server";
import { appendAuditEvent, getAuditChain } from "@/lib/engine/auditHashChain";
import type { AuditEventType } from "@/lib/engine/types";

export async function GET(req: NextRequest) {
  const caseId = req.nextUrl.searchParams.get("caseId");
  if (!caseId) {
    return NextResponse.json({ error: "caseId 파라미터가 필요합니다." }, { status: 400 });
  }
  const events = getAuditChain(caseId);
  return NextResponse.json({ events });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { caseId, actorId, eventType, summary } = body as {
    caseId: string;
    actorId: string;
    eventType: AuditEventType;
    summary: string;
  };

  if (!caseId || !actorId || !eventType || !summary) {
    return NextResponse.json({ error: "필수 파라미터가 누락되었습니다." }, { status: 400 });
  }

  const event = appendAuditEvent({ caseId, actorId, eventType, summary });
  return NextResponse.json({ event });
}
