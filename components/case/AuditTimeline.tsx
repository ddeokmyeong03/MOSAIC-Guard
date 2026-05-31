import type { AuditEvent } from "@/lib/engine/types";

type Props = { events: AuditEvent[] };

const eventIcon: Record<string, string> = {
  CASE_CREATED: "📁",
  DOCUMENTS_UPLOADED: "📄",
  AI_OUTPUT_SUBMITTED: "🤖",
  RISK_ANALYZED: "🔍",
  REVIEW_REQUIRED: "⚠️",
  REVIEW_APPROVED: "✅",
  REVIEW_REJECTED: "❌",
  CERTIFICATE_CREATED: "🏆",
};

const eventLabel: Record<string, string> = {
  CASE_CREATED: "케이스 생성",
  DOCUMENTS_UPLOADED: "문서 업로드",
  AI_OUTPUT_SUBMITTED: "AI 산출물 제출",
  RISK_ANALYZED: "위험 분석 완료",
  REVIEW_REQUIRED: "보안검토 필요",
  REVIEW_APPROVED: "승인 완료",
  REVIEW_REJECTED: "반려",
  CERTIFICATE_CREATED: "검수 인증서 발급",
};

export default function AuditTimeline({ events }: Props) {
  if (events.length === 0) {
    return (
      <p className="text-slate-500 text-sm py-4">감사 이벤트가 없습니다.</p>
    );
  }

  return (
    <div className="space-y-3">
      {events.map((event, idx) => (
        <div key={event.id} className="flex gap-3">
          {/* 타임라인 선 */}
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-[#1e2a4a] border border-[#2e3d5a] flex items-center justify-center text-sm flex-shrink-0">
              {eventIcon[event.eventType] ?? "📌"}
            </div>
            {idx < events.length - 1 && (
              <div className="w-px flex-1 bg-[#1e2a4a] my-1" />
            )}
          </div>

          {/* 이벤트 내용 */}
          <div className="flex-1 pb-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-medium text-slate-200">
                {eventLabel[event.eventType] ?? event.eventType}
              </span>
              <span className="text-xs text-slate-500">
                {new Date(event.timestamp).toLocaleString("ko-KR")}
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-2">{event.summary}</p>

            {/* 해시 정보 */}
            <div className="bg-[#0a0d1f] rounded-lg p-2.5 space-y-1.5 font-mono">
              <div className="flex items-start gap-2">
                <span className="text-[10px] text-slate-600 w-20 flex-shrink-0">PREV HASH</span>
                <span className="text-[10px] text-slate-500 break-all">{event.previousHash.slice(0, 32)}…</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[10px] text-slate-600 w-20 flex-shrink-0">CURR HASH</span>
                <span className="text-[10px] text-teal-400 break-all">{event.currentHash.slice(0, 32)}…</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
