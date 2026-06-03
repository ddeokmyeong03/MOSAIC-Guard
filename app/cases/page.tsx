import AppShell from "@/components/layout/AppShell";
import Link from "next/link";
import type { MosaicCase } from "@/lib/engine/types";
import { ChevronRight, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

function RiskBadge({ level }: { level?: string }) {
  if (!level) return <span className="badge-low">미분석</span>;
  if (level === "HIGH") return <span className="badge-high">HIGH</span>;
  if (level === "MEDIUM") return <span className="badge-medium">MEDIUM</span>;
  return <span className="badge-low">LOW</span>;
}

export default async function CasesPage() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/cases`, { cache: "no-store" });
  const data = await res.json();
  const cases: MosaicCase[] = data.cases ?? [];

  return (
    <AppShell>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">검수 케이스</h1>
          <p className="text-slate-400 text-sm mt-1">AI 산출물 집적위험 검수 목록</p>
        </div>

        <div className="space-y-3">
          {cases.map((c) => {
            const level = c.analysis?.riskLevel ?? c.expectedRisk;
            const borderColor =
              level === "HIGH"
                ? "border-red-500/30 hover:border-red-500/60"
                : level === "MEDIUM"
                ? "border-orange-500/30 hover:border-orange-500/60"
                : "border-green-500/30 hover:border-green-500/60";

            return (
              <Link
                key={c.id}
                href={`/cases/${c.id}`}
                className={`block bg-[#0f1520] border ${borderColor} rounded-xl p-5 transition-all hover:bg-[#111827]`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      <FileText className="w-5 h-5 text-slate-500" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-white font-medium">{c.title}</span>
                        <RiskBadge level={level} />
                      </div>
                      <p className="text-slate-400 text-sm mt-1">{c.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                        <span>원문 {c.documents.length}개</span>
                        <span>
                          {c.analysis
                            ? `점수: ${c.analysis.riskScore} / 근거매핑: ${c.analysis.evidenceMappings.length}건`
                            : "분석 전"}
                        </span>
                        <span>{new Date(c.createdAt).toLocaleDateString("ko-KR")}</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
