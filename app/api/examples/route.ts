import { NextResponse } from "next/server";
import { seedCases } from "@/lib/data/seedCases";

// 새 케이스 생성 폼의 "예시 데이터 불러오기"용 엔드포인트
// seed 케이스 중 가장 풍부한 case-003(HIGH)을 기본 예시로 제공
export function GET() {
  const example = seedCases.find((c) => c.id === "case-003") ?? seedCases[0];

  return NextResponse.json({
    title: example.title,
    description: example.description,
    prompt: example.prompt,
    aiOutput: example.aiOutput,
    documents: example.documents,
  });
}
