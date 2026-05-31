import AppShell from "@/components/layout/AppShell";
import NewCaseForm from "./NewCaseForm";
import { PlusCircle } from "lucide-react";

export default function NewCasePage() {
  return (
    <AppShell>
      <div className="p-8 max-w-3xl">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <PlusCircle className="w-5 h-5 text-teal-400" />
            <h1 className="text-2xl font-bold text-white">새 케이스 만들기</h1>
          </div>
          <p className="text-slate-400 text-sm">
            원문 문서와 AI 산출물을 직접 입력하면 집적위험을 분석합니다.
          </p>
          <div className="mt-3 bg-teal-500/5 border border-teal-500/20 rounded-lg px-4 py-3">
            <p className="text-xs text-teal-300 font-medium">가상자료만 입력하세요</p>
            <p className="text-xs text-slate-500 mt-0.5">
              실제 군 정보, 실제 부대명, 실제 작전정보는 입력하지 않습니다.
              모든 입력 데이터는 이 세션 동안만 유지되며 서버 재시작 시 초기화됩니다.
            </p>
          </div>
        </div>

        <NewCaseForm />
      </div>
    </AppShell>
  );
}
