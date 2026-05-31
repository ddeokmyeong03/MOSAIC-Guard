import type { LucideIcon } from "lucide-react";

type Props = {
  title: string;
  value: string | number;
  sub?: string;
  icon: LucideIcon;
  accent?: "teal" | "red" | "orange" | "slate";
};

const accentMap = {
  teal: "text-teal-400 bg-teal-400/10",
  red: "text-red-400 bg-red-400/10",
  orange: "text-orange-400 bg-orange-400/10",
  slate: "text-slate-400 bg-slate-400/10",
};

export default function MetricCard({ title, value, sub, icon: Icon, accent = "teal" }: Props) {
  const colors = accentMap[accent];
  return (
    <div className="bg-[#0f1520] border border-[#1e2a4a] rounded-xl p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider">{title}</p>
          <p className="text-3xl font-bold text-white mt-1">{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
        </div>
        <div className={`p-2 rounded-lg ${colors}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
