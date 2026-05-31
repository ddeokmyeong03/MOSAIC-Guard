import Link from "next/link";
import type { MosaicCase } from "@/lib/engine/types";

type Props = { cases: MosaicCase[] };

const domainLabel: Record<string, string> = {
  defense: "국방",
  defense_industry: "방산",
  public: "공공",
  enterprise: "기업",
};

function RiskBadge({ level }: { level?: string }) {
  if (!level) return <span className="text-xs text-slate-500">미분석</span>;
  const cls =
    level === "HIGH" ? "badge-high" : level === "MEDIUM" ? "badge-medium" : "badge-low";
  return <span className={cls}>{level}</span>;
}

export default function RecentCasesTable({ cases }: Props) {
  return (
    <div className="bg-[#0f1520] border border-[#1e2a4a] rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-[#1e2a4a]">
        <h3 className="text-sm font-semibold text-slate-300">최근 검수 케이스</h3>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#1e2a4a] text-xs text-slate-500 uppercase tracking-wider">
            <th className="px-5 py-3 text-left">케이스</th>
            <th className="px-4 py-3 text-left">도메인</th>
            <th className="px-4 py-3 text-left">위험등급</th>
            <th className="px-4 py-3 text-left">원문수</th>
            <th className="px-4 py-3 text-left">생성일</th>
          </tr>
        </thead>
        <tbody>
          {cases.map((c) => (
            <tr
              key={c.id}
              className="border-b border-[#1e2a4a]/50 hover:bg-white/[0.02] transition-colors"
            >
              <td className="px-5 py-3">
                <Link
                  href={`/cases/${c.id}`}
                  className="text-teal-400 hover:text-teal-300 font-medium"
                >
                  {c.title}
                </Link>
              </td>
              <td className="px-4 py-3 text-slate-400">{domainLabel[c.domain] ?? c.domain}</td>
              <td className="px-4 py-3">
                <RiskBadge level={c.analysis?.riskLevel ?? c.expectedRisk} />
              </td>
              <td className="px-4 py-3 text-slate-400">{c.documents.length}</td>
              <td className="px-4 py-3 text-slate-500 text-xs">
                {new Date(c.createdAt).toLocaleDateString("ko-KR")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
