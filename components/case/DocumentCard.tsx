import type { SourceDocument } from "@/lib/engine/types";

type Props = { doc: SourceDocument; isInvolved?: boolean };

const labelColor = {
  LOW: "badge-low",
  MEDIUM: "badge-medium",
  HIGH: "badge-high",
};

export default function DocumentCard({ doc, isInvolved = false }: Props) {
  return (
    <div
      className={`rounded-xl border p-4 transition-all ${
        isInvolved
          ? "border-teal-500/50 bg-teal-500/5"
          : "border-[#1e2a4a] bg-[#0f1520]"
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 bg-slate-800 px-2 py-0.5 rounded">
            {doc.id}
          </span>
          {isInvolved && (
            <span className="text-xs text-teal-400 font-semibold">산출물에 반영됨</span>
          )}
        </div>
        <span className={labelColor[doc.initialLabel]}>{doc.initialLabel}</span>
      </div>
      <h4 className="text-sm font-semibold text-white mb-2">{doc.title}</h4>
      <p className="text-xs text-slate-400 leading-relaxed line-clamp-4">{doc.content}</p>
    </div>
  );
}
