import { notFound } from "next/navigation";
import { caseStore } from "@/lib/data/caseStore";
import CaseDetailClient from "./CaseDetailClient";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ caseId: string }> };

export default async function CaseDetailPage({ params }: Props) {
  const { caseId } = await params;
  const mosaicCase = caseStore.getById(caseId);
  if (!mosaicCase) notFound();

  return <CaseDetailClient initialCase={mosaicCase} />;
}
