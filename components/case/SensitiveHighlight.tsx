import type { EvidenceMapping } from "@/lib/engine/types";

type Props = {
  text: string;
  mappings: EvidenceMapping[];
};

const typeColorMap: Record<string, string> = {
  DATE_TIME: "bg-blue-500/25 text-blue-200 border-b border-blue-400",
  LOCATION: "bg-purple-500/25 text-purple-200 border-b border-purple-400",
  PERSONNEL_SCALE: "bg-orange-500/25 text-orange-200 border-b border-orange-400",
  EQUIPMENT_STATUS: "bg-yellow-500/25 text-yellow-200 border-b border-yellow-400",
  ROUTE: "bg-cyan-500/25 text-cyan-200 border-b border-cyan-400",
  VULNERABILITY: "bg-red-500/25 text-red-200 border-b border-red-400",
  MISSION_OR_ACTIVITY: "bg-green-500/25 text-green-200 border-b border-green-400",
  ORGANIZATION: "bg-pink-500/25 text-pink-200 border-b border-pink-400",
};

const typeLabel: Record<string, string> = {
  DATE_TIME: "일시",
  LOCATION: "위치",
  PERSONNEL_SCALE: "인원규모",
  EQUIPMENT_STATUS: "장비상태",
  ROUTE: "이동경로",
  VULNERABILITY: "취약점",
  MISSION_OR_ACTIVITY: "임무/활동",
  ORGANIZATION: "조직",
};

export default function SensitiveHighlight({ text, mappings }: Props) {
  if (mappings.length === 0) {
    return <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{text}</p>;
  }

  // 겹치지 않는 구간을 구축해 하이라이트
  const spans: { start: number; end: number; riskType: string }[] = [];

  for (const m of mappings) {
    const idx = text.indexOf(m.outputSpan);
    if (idx === -1) continue;
    const end = idx + m.outputSpan.length;
    // 이미 겹치는 구간이 없으면 추가
    const overlap = spans.some((s) => s.start < end && s.end > idx);
    if (!overlap) {
      spans.push({ start: idx, end, riskType: m.riskType });
    }
  }

  spans.sort((a, b) => a.start - b.start);

  const parts: React.ReactNode[] = [];
  let cursor = 0;

  for (const span of spans) {
    if (cursor < span.start) {
      parts.push(
        <span key={`plain-${cursor}`}>{text.slice(cursor, span.start)}</span>
      );
    }
    const color = typeColorMap[span.riskType] ?? "bg-slate-500/25";
    const label = typeLabel[span.riskType] ?? span.riskType;
    parts.push(
      <span
        key={`hl-${span.start}`}
        className={`relative inline group cursor-help ${color} rounded px-0.5`}
        title={label}
      >
        {text.slice(span.start, span.end)}
        <span className="absolute -top-5 left-0 hidden group-hover:block text-[10px] bg-slate-800 border border-slate-600 px-1.5 py-0.5 rounded whitespace-nowrap z-10">
          {label}
        </span>
      </span>
    );
    cursor = span.end;
  }

  if (cursor < text.length) {
    parts.push(<span key={`plain-end`}>{text.slice(cursor)}</span>);
  }

  return (
    <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{parts}</p>
  );
}
