import { NextRequest, NextResponse } from "next/server";
import { caseStore } from "@/lib/data/caseStore";
import type { MosaicCase, SourceDocument } from "@/lib/engine/types";
import { appendAuditEvent } from "@/lib/engine/auditHashChain";

export async function GET() {
  const cases = caseStore.getAll();
  return NextResponse.json({ cases });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, description, documents, prompt, aiOutput } = body as {
    title: string;
    description: string;
    documents: SourceDocument[];
    prompt: string;
    aiOutput: string;
  };

  if (!title || !documents?.length || !aiOutput) {
    return NextResponse.json({ error: "title, documents, aiOutput은 필수입니다." }, { status: 400 });
  }

  const id = `case-custom-${Date.now()}`;
  const newCase: MosaicCase = {
    id,
    title,
    domain: "defense",
    description: description || "사용자 직접 입력 케이스",
    documents,
    prompt: prompt || "",
    aiOutput,
    createdAt: new Date().toISOString(),
  };

  caseStore.create(newCase);

  // 케이스 생성 감사 이벤트
  appendAuditEvent({
    caseId: id,
    actorId: "사용자",
    eventType: "CASE_CREATED",
    summary: `케이스 생성: ${title}`,
    payload: { documentCount: documents.length },
  });

  return NextResponse.json({ case: newCase }, { status: 201 });
}
