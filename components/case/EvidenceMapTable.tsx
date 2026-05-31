import type { EvidenceMapping } from "@/lib/engine/types";

type Props = { mappings: EvidenceMapping[] };

const typeLabel: Record<string, string> = {
  DATE_TIME: "일시",
  LOCATION: "위치",
  PERSONNEL_SCALE: "인원규모",
  EQUIPMENT_STATUS: "장비상태",
  ROUTE: "이동경로",
  VULNERABILITY: "취약점",
  MISSION_OR_ACTIVITY: "임무/활동",
  ORGANIZATION: "조직",
  SUPPLY_RISK: "보급위험",
  TEST_RESULT: "시험결과",
  DEFECT: "결함",
  PRICING_STRATEGY: "가격전략",
  BUSINESS_RISK: "사업위험",
};

const typeBadge: Record<string, string> = {
  DATE_TIME: "bg-blue-500/20 text-blue-300",
  LOCATION: "bg-purple-500/20 text-purple-300",
  PERSONNEL_SCALE: "bg-orange-500/20 text-orange-300",
  EQUIPMENT_STATUS: "bg-yellow-500/20 text-yellow-300",
  ROUTE: "bg-cyan-500/20 text-cyan-300",
  VULNERABILITY: "bg-red-500/20 text-red-300",
  MISSION_OR_ACTIVITY: "bg-green-500/20 text-green-300",
};

export default function EvidenceMapTable({ mappings }: Props) {
  if (mappings.length === 0) {
    return (
      <p className="text-slate-500 text-sm py-4">근거문서 매핑 정보가 없습니다.</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-xs text-slate-500 uppercase tracking-wider border-b border-[#1e2a4a]">
            <th className="py-3 pr-4 text-left">산출물 표현</th>
            <th className="py-3 pr-4 text-left">유형</th>
            <th className="py-3 pr-4 text-left">근거문서</th>
            <th className="py-3 pr-4 text-left">원문 문장</th>
            <th className="py-3 text-left">신뢰도</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#1e2a4a]/50">
          {mappings.map((m) => (
            <tr key={m.id} className="hover:bg-white/[0.02]">
              <td className="py-3 pr-4">
                <code className="text-xs bg-slate-800 px-1.5 py-0.5 rounded text-teal-300">
                  {m.outputSpan}
                </code>
              </td>
              <td className="py-3 pr-4">
                <span
                  className={`text-xs px-2 py-0.5 rounded ${
                    typeBadge[m.riskType] ?? "bg-slate-500/20 text-slate-300"
                  }`}
                >
                  {typeLabel[m.riskType] ?? m.riskType}
                </span>
              </td>
              <td className="py-3 pr-4">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">
                    {m.sourceDocId}
                  </span>
                  <span className="text-xs text-slate-400">{m.sourceDocTitle}</span>
                </div>
              </td>
              <td className="py-3 pr-4">
                <p className="text-xs text-slate-400 max-w-xs">{m.sourceSentence}</p>
              </td>
              <td className="py-3">
                <div className="flex items-center gap-1.5">
                  <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-500 rounded-full"
                      style={{ width: `${Math.round(m.confidence * 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-400">{Math.round(m.confidence * 100)}%</span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
