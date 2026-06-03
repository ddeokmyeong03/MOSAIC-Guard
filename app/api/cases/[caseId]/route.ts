import { NextRequest, NextResponse } from "next/server";
import { caseStore } from "@/lib/data/caseStore";

type Params = { params: Promise<{ caseId: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { caseId } = await params;
  const mosaicCase = caseStore.getById(caseId);
  if (!mosaicCase) {
    return NextResponse.json({ error: "케이스를 찾을 수 없습니다." }, { status: 404 });
  }
  return NextResponse.json({ case: mosaicCase });
}
