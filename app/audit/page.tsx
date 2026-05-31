import AppShell from "@/components/layout/AppShell";
import { caseStore } from "@/lib/data/caseStore";
import Link from "next/link";
import { Hash } from "lucide-react";

export const dynamic = "force-dynamic";

export default function AuditPage() {
  const cases = caseStore.getAll();

  return (
    <AppShell>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">해시체인 감사로그</h1>
          <p className="text-slate-400 text-sm mt-1">
            SHA-256 기반 이벤트 체인. 수정 시 해시 불일치가 발생합니다.
          </p>
        </div>

        <div className="bg-teal-500/5 border border-teal-500/20 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-2 mb-1">
            <Hash className="w-4 h-4 text-teal-400" />
            <span className="text-teal-300 text-sm font-medium">해시체인 감사로그 원리</span>
          </div>
          <p className="text-xs text-slate-400">
            각 이벤트는{" "}
            <code className="bg-slate-800 px-1 rounded">
              SHA-256(이전해시 + 페이로드해시 + 이벤트유형 + 요약)
            </code>{" "}
            으로 생성됩니다. 블록체인이 아닌 단방향 해시 체인으로 이벤트 무결성을 보장합니다.
          </p>
        </div>

        <div className="space-y-3">
          {cases.map((c) => (
            <Link
              key={c.id}
              href={`/cases/${c.id}`}
              className="block bg-[#0f1520] border border-[#1e2a4a] rounded-xl p-4 hover:border-teal-500/30 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white">{c.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    케이스 ID: {c.id} — 케이스 상세에서 감사로그를 확인하세요
                  </p>
                </div>
                <span className="text-xs text-teal-400">상세 보기 →</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
