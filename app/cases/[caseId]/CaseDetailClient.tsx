"use client";

import { useState } from "react";
import type { MosaicCase, AuditEvent, Certificate } from "@/lib/engine/types";
import AppShell from "@/components/layout/AppShell";
import DocumentCard from "@/components/case/DocumentCard";
import RiskSummaryCard from "@/components/case/RiskSummaryCard";
import EvidenceMapTable from "@/components/case/EvidenceMapTable";
import AuditTimeline from "@/components/case/AuditTimeline";
import CertificatePanel from "@/components/case/CertificatePanel";
import SensitiveHighlight from "@/components/case/SensitiveHighlight";
import { Play, Hash, Award, CheckCircle, XCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";

type Props = { initialCase: MosaicCase };

export default function CaseDetailClient({ initialCase }: Props) {
  const [mosaicCase, setMosaicCase] = useState<MosaicCase>(initialCase);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState<string | null>(null);

  const analysis = mosaicCase.analysis;

  async function runAnalysis() {
    setLoading("analyze");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caseId: mosaicCase.id }),
      });
      const data = await res.json();
      setMosaicCase((prev) => ({ ...prev, analysis: data.analysis }));
      await fetchAudit();
    } finally {
      setLoading(null);
    }
  }

  async function fetchAudit() {
    const res = await fetch(`/api/audit?caseId=${mosaicCase.id}`);
    const data = await res.json();
    setAuditEvents(data.events ?? []);
  }

  async function generateAudit() {
    setLoading("audit");
    try {
      await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseId: mosaicCase.id,
          actorId: "보안담당자",
          eventType: "DOCUMENTS_UPLOADED",
          summary: "원문 문서 확인 및 AI 산출물 검수 시작",
        }),
      });
      await fetchAudit();
    } finally {
      setLoading(null);
    }
  }

  async function issueCertificate() {
    setLoading("cert");
    try {
      const res = await fetch("/api/certificate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caseId: mosaicCase.id }),
      });
      const data = await res.json();
      if (data.certificate) setCertificate(data.certificate);
      await fetchAudit();
    } finally {
      setLoading(null);
    }
  }

  async function approve(action: "approve" | "reject") {
    setLoading(action);
    try {
      await fetch("/api/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caseId: mosaicCase.id, actorId: "보안담당자", action }),
      });
      await fetchAudit();
    } finally {
      setLoading(null);
    }
  }

  const riskLevel = analysis?.riskLevel;

  return (
    <AppShell>
      <div className="p-6">
        {/* 헤더 */}
        <div className="mb-6">
          <Link
            href="/cases"
            className="text-xs text-slate-500 hover:text-slate-300 flex items-center gap-1 mb-3"
          >
            <ArrowLeft className="w-3 h-3" />
            케이스 목록
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-bold text-white">{mosaicCase.title}</h1>
              <p className="text-slate-400 text-sm mt-1">{mosaicCase.description}</p>
            </div>
            {riskLevel && (
              <span
                className={`text-sm font-bold px-3 py-1.5 rounded-lg border ${
                  riskLevel === "HIGH"
                    ? "border-red-500/50 bg-red-900/20 text-red-400"
                    : riskLevel === "MEDIUM"
                    ? "border-orange-500/50 bg-orange-900/20 text-orange-400"
                    : "border-green-500/50 bg-green-900/20 text-green-400"
                }`}
              >
                {riskLevel}
              </span>
            )}
          </div>
        </div>

        {/* 액션 버튼 */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={runAnalysis}
            disabled={loading !== null}
            className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            {loading === "analyze" ? "분석 중…" : "분석 실행"}
          </button>
          <button
            onClick={generateAudit}
            disabled={loading !== null}
            className="flex items-center gap-2 px-4 py-2 bg-[#1e2a4a] hover:bg-[#263659] text-slate-300 text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
          >
            <Hash className="w-4 h-4" />
            {loading === "audit" ? "생성 중…" : "감사로그 생성"}
          </button>
          {analysis && (
            <button
              onClick={issueCertificate}
              disabled={loading !== null}
              className="flex items-center gap-2 px-4 py-2 bg-[#1e2a4a] hover:bg-[#263659] text-slate-300 text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              <Award className="w-4 h-4" />
              {loading === "cert" ? "발급 중…" : "검수 인증서 발급"}
            </button>
          )}
          {analysis && (
            <>
              <button
                onClick={() => approve("approve")}
                disabled={loading !== null}
                className="flex items-center gap-2 px-4 py-2 bg-green-900/30 hover:bg-green-900/50 text-green-400 text-sm font-medium rounded-lg border border-green-500/30 transition-colors disabled:opacity-50"
              >
                <CheckCircle className="w-4 h-4" />
                승인
              </button>
              <button
                onClick={() => approve("reject")}
                disabled={loading !== null}
                className="flex items-center gap-2 px-4 py-2 bg-red-900/30 hover:bg-red-900/50 text-red-400 text-sm font-medium rounded-lg border border-red-500/30 transition-colors disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" />
                반려
              </button>
            </>
          )}
        </div>

        {/* 메인 레이아웃: 원문 | AI 산출물 | 분석 결과 */}
        <div className="grid grid-cols-12 gap-4 mb-6">
          {/* 원문 문서 (좌측) */}
          <div className="col-span-3">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              원문 문서 ({mosaicCase.documents.length}개)
            </h2>
            <div className="space-y-3">
              {mosaicCase.documents.map((doc) => (
                <DocumentCard
                  key={doc.id}
                  doc={doc}
                  isInvolved={analysis?.involvedDocumentIds.includes(doc.id)}
                />
              ))}
            </div>
          </div>

          {/* AI 산출물 (중앙) */}
          <div className="col-span-5">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              AI 산출물
            </h2>
            <div className="bg-[#0f1520] border border-[#1e2a4a] rounded-xl p-5 h-full">
              <div className="mb-3">
                <p className="text-xs text-slate-500 mb-1">프롬프트</p>
                <p className="text-xs text-slate-400 bg-black/20 rounded p-2 italic">
                  {mosaicCase.prompt}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-2">산출물</p>
                {analysis ? (
                  <SensitiveHighlight
                    text={mosaicCase.aiOutput}
                    mappings={analysis.evidenceMappings}
                  />
                ) : (
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {mosaicCase.aiOutput}
                  </p>
                )}
                {analysis && (
                  <p className="text-[10px] text-slate-600 mt-3">
                    색상 표시: 민감요소 하이라이트 (마우스를 올리면 유형 확인)
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 분석 결과 (우측) */}
          <div className="col-span-4">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              분석 결과
            </h2>
            {analysis ? (
              <RiskSummaryCard analysis={analysis} />
            ) : (
              <div className="bg-[#0f1520] border border-[#1e2a4a] rounded-xl p-5 text-center">
                <p className="text-slate-500 text-sm">분석 실행 전</p>
                <p className="text-slate-600 text-xs mt-1">
                  위의 &apos;분석 실행&apos; 버튼을 클릭하세요
                </p>
              </div>
            )}

            {/* 인증서 */}
            {certificate && (
              <div className="mt-4">
                <CertificatePanel certificate={certificate} />
              </div>
            )}
          </div>
        </div>

        {/* 근거문서 매핑 테이블 */}
        {analysis && (
          <div className="bg-[#0f1520] border border-[#1e2a4a] rounded-xl p-5 mb-4">
            <h2 className="text-sm font-semibold text-slate-300 mb-4">
              근거문서 매핑
              <span className="ml-2 text-xs text-slate-500">
                {analysis.evidenceMappings.length}건
              </span>
            </h2>
            <EvidenceMapTable mappings={analysis.evidenceMappings} />
          </div>
        )}

        {/* 감사로그 타임라인 */}
        {auditEvents.length > 0 && (
          <div className="bg-[#0f1520] border border-[#1e2a4a] rounded-xl p-5">
            <h2 className="text-sm font-semibold text-slate-300 mb-4">
              해시체인 감사로그
              <span className="ml-2 text-xs text-slate-500">{auditEvents.length}개 이벤트</span>
            </h2>
            <AuditTimeline events={auditEvents} />
          </div>
        )}
      </div>
    </AppShell>
  );
}
