import type { AnalysisResult } from "@/lib/engine/types";
import { AlertTriangle, CheckCircle, AlertCircle, ArrowRightLeft } from "lucide-react";

type Props = { analysis: AnalysisResult };

export default function RiskSummaryCard({ analysis }: Props) {
  const { riskLevel, riskScore, crossDocumentCount, involvedDocumentIds, riskReasons, recommendation, exit } =
    analysis;

  const levelConfig = {
    HIGH: {
      icon: AlertTriangle,
      labelClass: "text-red-400",
      borderClass: "border-red-500/50 bg-red-900/10",
      barColor: "bg-red-500",
    },
    MEDIUM: {
      icon: AlertCircle,
      labelClass: "text-orange-400",
      borderClass: "border-orange-500/50 bg-orange-900/10",
      barColor: "bg-orange-500",
    },
    LOW: {
      icon: CheckCircle,
      labelClass: "text-green-400",
      borderClass: "border-green-500/50 bg-green-900/10",
      barColor: "bg-green-500",
    },
  };

  const config = levelConfig[riskLevel];
  const Icon = config.icon;

  return (
    <div className={`rounded-xl border p-5 ${config.borderClass}`}>
      {/* 위험 등급 헤더 */}
      <div className="flex items-center gap-3 mb-4">
        <Icon className={`w-6 h-6 ${config.labelClass}`} />
        <div>
          <div className={`text-xl font-bold ${config.labelClass}`}>
            원문 대비 집적위험 {riskLevel}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">
            {riskLevel === "HIGH"
              ? "집적위험 상승"
              : riskLevel === "MEDIUM"
              ? "부분 결합"
              : "위험 상승 없음"}
          </div>
        </div>
      </div>

      {/* 점수 바 */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-slate-400 mb-1">
          <span>집적위험 점수</span>
          <span className="font-bold text-white">{riskScore} / 100</span>
        </div>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${config.barColor}`}
            style={{ width: `${riskScore}%` }}
          />
        </div>
      </div>

      {/* 통계 */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-black/20 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-white">{crossDocumentCount}</div>
          <div className="text-xs text-slate-400">결합 원문 수</div>
        </div>
        <div className="bg-black/20 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-white">{involvedDocumentIds.join(", ")}</div>
          <div className="text-xs text-slate-400">관여 문서 ID</div>
        </div>
      </div>

      {/* 위험 사유 */}
      {riskReasons.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider">위험 사유</p>
          <ul className="space-y-1">
            {riskReasons.map((r, i) => (
              <li key={i} className="text-xs text-slate-300 flex items-start gap-1.5">
                <span className="text-teal-400 mt-0.5">•</span>
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 권고 */}
      <div className="bg-black/20 rounded-lg p-3 mb-3">
        <p className="text-xs text-slate-500 mb-1">검수 권고</p>
        <p className="text-xs text-slate-300 leading-relaxed">{recommendation}</p>
      </div>

      {/* 두 갈래 출구 */}
      {exit && (
        <div className="rounded-lg border border-slate-700/50 bg-slate-900/30 p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <ArrowRightLeft className="w-3.5 h-3.5 text-teal-400" />
            <p className="text-xs text-teal-400 font-semibold">조치 경로 제시</p>
          </div>
          {exit.type === "pass" ? (
            <p className="text-xs text-green-400">{exit.msg}</p>
          ) : (
            <div className="space-y-2">
              {exit.exit_A && (
                <div className="bg-black/20 rounded p-2">
                  <p className="text-[10px] text-orange-400 font-semibold mb-0.5">경로 A — 우연 포함</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{exit.exit_A}</p>
                </div>
              )}
              {exit.exit_B && (
                <div className="bg-black/20 rounded p-2">
                  <p className="text-[10px] text-blue-400 font-semibold mb-0.5">경로 B — 보안 흐름</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{exit.exit_B}</p>
                </div>
              )}
              {exit.note && (
                <p className="text-[10px] text-slate-500 italic">{exit.note}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
