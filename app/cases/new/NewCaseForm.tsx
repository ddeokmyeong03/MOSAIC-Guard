"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, ChevronDown, ChevronUp, Sparkles, Loader2 } from "lucide-react";

type DocInput = {
  id: string;
  title: string;
  initialLabel: "LOW" | "MEDIUM" | "HIGH";
  content: string;
};


function newDoc(idx: number): DocInput {
  return {
    id: `D${idx}`,
    title: "",
    initialLabel: "LOW",
    content: "",
  };
}

export default function NewCaseForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [prompt, setPrompt] = useState("");
  const [aiOutput, setAiOutput] = useState("");
  const [docs, setDocs] = useState<DocInput[]>([newDoc(1)]);
  const [submitting, setSubmitting] = useState(false);
  const [loadingExample, setLoadingExample] = useState(false);
  const [error, setError] = useState("");
  const [expandedDocs, setExpandedDocs] = useState<Set<number>>(new Set([0]));

  async function loadExample() {
    setLoadingExample(true);
    try {
      const res = await fetch("/api/examples");
      if (!res.ok) throw new Error();
      const data = await res.json();
      setTitle(data.title);
      setDescription(data.description);
      setPrompt(data.prompt);
      setAiOutput(data.aiOutput);
      setDocs(data.documents);
      setExpandedDocs(new Set(data.documents.map((_: unknown, i: number) => i)));
    } catch {
      setError("예시 데이터를 불러오지 못했습니다.");
    } finally {
      setLoadingExample(false);
    }
  }

  function addDoc() {
    const nextIdx = docs.length + 1;
    setDocs((prev) => [...prev, newDoc(nextIdx)]);
    setExpandedDocs((prev) => new Set([...prev, docs.length]));
  }

  function removeDoc(idx: number) {
    setDocs((prev) => {
      const next = prev.filter((_, i) => i !== idx).map((d, i) => ({ ...d, id: `D${i + 1}` }));
      return next;
    });
  }

  function updateDoc(idx: number, field: keyof DocInput, value: string) {
    setDocs((prev) =>
      prev.map((d, i) => (i === idx ? { ...d, [field]: value } : d))
    );
  }

  function toggleDoc(idx: number) {
    setExpandedDocs((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!title.trim()) { setError("케이스 제목을 입력하세요."); return; }
    if (!aiOutput.trim()) { setError("AI 산출물을 입력하세요."); return; }
    if (docs.some((d) => !d.title.trim() || !d.content.trim())) {
      setError("모든 원문 문서의 제목과 내용을 입력하세요.");
      return;
    }

    setSubmitting(true);
    try {
      // 1단계: 케이스 생성
      const createRes = await fetch("/api/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, documents: docs, prompt, aiOutput }),
      });
      const createData = await createRes.json();
      if (!createRes.ok) { setError(createData.error ?? "오류가 발생했습니다."); return; }

      // 2단계: 생성 즉시 분석 자동 실행
      const caseId = createData.case.id;
      await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caseId }),
      });

      // 3단계: 결과 페이지로 이동
      router.push(`/cases/${caseId}`);
    } catch {
      setError("서버 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* 예시 데이터 불러오기 버튼 */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={loadExample}
          disabled={loadingExample}
          className="flex items-center gap-2 px-3 py-1.5 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/30 text-teal-400 text-xs rounded-lg transition-colors disabled:opacity-50"
        >
          {loadingExample
            ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
            : <Sparkles className="w-3.5 h-3.5" />}
          {loadingExample ? "불러오는 중…" : "예시 데이터 불러오기"}
        </button>
      </div>

      {/* 케이스 기본 정보 */}
      <div className="bg-[#0f1520] border border-[#1e2a4a] rounded-xl p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-300">케이스 기본 정보</h2>
        <div>
          <label className="text-xs text-slate-500 block mb-1">케이스 제목 *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="예: 가상 야외훈련 종합 보고서 분석"
            className="w-full bg-[#0a0d1f] border border-[#1e2a4a] rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-teal-500/50"
          />
        </div>
        <div>
          <label className="text-xs text-slate-500 block mb-1">케이스 설명</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="예: 5개 문서를 결합한 AI 산출물의 집적위험 검수"
            className="w-full bg-[#0a0d1f] border border-[#1e2a4a] rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-teal-500/50"
          />
        </div>
        <div>
          <label className="text-xs text-slate-500 block mb-1">프롬프트 (선택)</label>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="예: 아래 문서들을 바탕으로 종합 보고서를 작성해 주세요."
            className="w-full bg-[#0a0d1f] border border-[#1e2a4a] rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-teal-500/50"
          />
        </div>
      </div>

      {/* 원문 문서 */}
      <div className="bg-[#0f1520] border border-[#1e2a4a] rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-300">
              원문 문서
              <span className="ml-2 text-xs text-slate-500">{docs.length}개</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              각각은 낮은 위험이지만 결합 시 집적위험이 높아지는 문서들을 입력하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={addDoc}
            disabled={docs.length >= 7}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1e2a4a] hover:bg-[#263659] text-slate-300 text-xs rounded-lg transition-colors disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" />
            문서 추가
          </button>
        </div>

        <div className="space-y-3">
          {docs.map((doc, idx) => (
            <div
              key={idx}
              className="border border-[#1e2a4a] rounded-lg overflow-hidden"
            >
              {/* 문서 헤더 */}
              <div
                className="flex items-center justify-between px-4 py-2.5 bg-[#0a0d1f] cursor-pointer"
                onClick={() => toggleDoc(idx)}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 bg-slate-800 px-2 py-0.5 rounded">
                    {doc.id}
                  </span>
                  <span className="text-sm text-slate-300">
                    {doc.title || `원문 문서 ${idx + 1}`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={
                      doc.initialLabel === "HIGH"
                        ? "badge-high"
                        : doc.initialLabel === "MEDIUM"
                        ? "badge-medium"
                        : "badge-low"
                    }
                  >
                    {doc.initialLabel}
                  </span>
                  {docs.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeDoc(idx); }}
                      className="text-slate-600 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {expandedDocs.has(idx) ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </div>
              </div>

              {/* 문서 내용 */}
              {expandedDocs.has(idx) && (
                <div className="p-4 space-y-3 border-t border-[#1e2a4a]">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="text-xs text-slate-500 block mb-1">문서 제목 *</label>
                      <input
                        type="text"
                        value={doc.title}
                        onChange={(e) => updateDoc(idx, "title", e.target.value)}
                        placeholder="예: 가상 훈련 일정 공문"
                        className="w-full bg-[#0a0d1f] border border-[#1e2a4a] rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-teal-500/50"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-500 block mb-1">원문 위험등급</label>
                      <select
                        value={doc.initialLabel}
                        onChange={(e) =>
                          updateDoc(idx, "initialLabel", e.target.value)
                        }
                        className="w-full bg-[#0a0d1f] border border-[#1e2a4a] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-500/50"
                      >
                        <option value="LOW">LOW</option>
                        <option value="MEDIUM">MEDIUM</option>
                        <option value="HIGH">HIGH</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 block mb-1">문서 내용 *</label>
                    <textarea
                      value={doc.content}
                      onChange={(e) => updateDoc(idx, "content", e.target.value)}
                      placeholder="원문 문서의 내용을 입력하세요. 각각은 단독으로 낮은 위험도여야 합니다."
                      rows={4}
                      className="w-full bg-[#0a0d1f] border border-[#1e2a4a] rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-teal-500/50 resize-none"
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* AI 산출물 */}
      <div className="bg-[#0f1520] border border-[#1e2a4a] rounded-xl p-5">
        <h2 className="text-sm font-semibold text-slate-300 mb-1">AI 산출물 *</h2>
        <p className="text-xs text-slate-500 mb-3">
          위 원문 문서들을 바탕으로 AI가 생성한 결과물을 입력하세요.
        </p>
        <textarea
          value={aiOutput}
          onChange={(e) => setAiOutput(e.target.value)}
          placeholder="AI가 여러 원문 문서를 조합하여 생성한 텍스트를 입력하세요..."
          rows={6}
          className="w-full bg-[#0a0d1f] border border-[#1e2a4a] rounded-lg px-3 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-teal-500/50 resize-none"
        />
      </div>

      {/* 에러 메시지 */}
      {error && (
        <div className="bg-red-900/20 border border-red-500/40 rounded-lg px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* 제출 버튼 */}
      <div className="flex items-center justify-end gap-3">
        <a
          href="/cases"
          className="px-4 py-2 text-slate-400 hover:text-slate-200 text-sm transition-colors"
        >
          취소
        </a>
        <button
          type="submit"
          disabled={submitting}
          className="flex items-center gap-2 px-6 py-2.5 bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
        >
          {submitting ? "분석 중…" : "분석 실행"}
        </button>
      </div>
    </form>
  );
}
