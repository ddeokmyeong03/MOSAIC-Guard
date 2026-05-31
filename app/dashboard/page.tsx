import AppShell from "@/components/layout/AppShell";
import MetricCard from "@/components/dashboard/MetricCard";
import RecentCasesTable from "@/components/dashboard/RecentCasesTable";
import { caseStore } from "@/lib/data/caseStore";
import { Shield, AlertTriangle, FileSearch, Hash } from "lucide-react";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const cases = caseStore.getAll();
  const analyzed = cases.filter((c) => c.analysis);
  const highCount = cases.filter(
    (c) => (c.analysis?.riskLevel ?? c.expectedRisk) === "HIGH"
  ).length;
  const mappingRate =
    analyzed.length > 0
      ? Math.round(
          (analyzed.filter((c) => (c.analysis?.evidenceMappings?.length ?? 0) > 0).length /
            analyzed.length) *
            100
        )
      : 0;

  return (
    <AppShell>
      <div className="p-8">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">검수 대시보드</h1>
          <p className="text-slate-400 text-sm mt-1">
            AI 산출물 집적위험 현황 — 모든 데이터는 가상자료입니다
          </p>
        </div>

        {/* 핵심 메시지 배너 */}
        <div className="mb-8 bg-teal-500/5 border border-teal-500/20 rounded-xl p-4">
          <p className="text-teal-300 text-sm font-medium">
            MOSAIC-Guard는 민감정보 탐지기가 아닙니다.
          </p>
          <p className="text-slate-400 text-xs mt-1">
            AI 산출물이 원문보다 더 위험해졌는지를 검수합니다. 최종 판단은 보안담당자가 합니다.
          </p>
        </div>

        {/* 메트릭 카드 */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <MetricCard
            title="총 검수 케이스"
            value={cases.length}
            icon={FileSearch}
            accent="teal"
          />
          <MetricCard
            title="HIGH 위험 케이스"
            value={highCount}
            sub="집적위험 상승 탐지"
            icon={AlertTriangle}
            accent="red"
          />
          <MetricCard
            title="근거문서 매핑률"
            value={`${mappingRate}%`}
            sub="분석된 케이스 기준"
            icon={Shield}
            accent="orange"
          />
          <MetricCard
            title="감사로그 보호"
            value="해시체인"
            sub="SHA-256 기반"
            icon={Hash}
            accent="slate"
          />
        </div>

        {/* 위험 분포 */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {(["HIGH", "MEDIUM", "LOW"] as const).map((level) => {
            const count = cases.filter(
              (c) => (c.analysis?.riskLevel ?? c.expectedRisk) === level
            ).length;
            const colorMap = {
              HIGH: "border-red-500/50 bg-red-900/10 text-red-400",
              MEDIUM: "border-orange-500/50 bg-orange-900/10 text-orange-400",
              LOW: "border-green-500/50 bg-green-900/10 text-green-400",
            };
            const labelMap = {
              HIGH: "집적위험 상승",
              MEDIUM: "부분 결합",
              LOW: "위험 상승 없음",
            };
            return (
              <div
                key={level}
                className={`border rounded-xl p-5 ${colorMap[level]}`}
              >
                <div className="text-3xl font-bold">{count}</div>
                <div className="text-sm font-semibold mt-1">{level}</div>
                <div className="text-xs opacity-70 mt-0.5">{labelMap[level]}</div>
              </div>
            );
          })}
        </div>

        {/* 케이스 테이블 */}
        <RecentCasesTable cases={cases} />
      </div>
    </AppShell>
  );
}
