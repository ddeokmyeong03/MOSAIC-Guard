import { notFound } from "next/navigation";
import CaseDetailClient from "./CaseDetailClient";
import type { MosaicCase } from "@/lib/engine/types";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ caseId: string }> };

export default async function CaseDetailPage({ params }: Props) {
  const { caseId } = await params;

  // 스토어 직접 접근 대신 API 경유 — Turbopack 모듈 인스턴스 분리 문제 방지
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/cases/${caseId}`, { cache: "no-store" });

  if (!res.ok) notFound();

  const data = await res.json();
  const mosaicCase: MosaicCase = data.case;

  return <CaseDetailClient initialCase={mosaicCase} />;
}
