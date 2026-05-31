import type { Certificate } from "@/lib/engine/types";
import { Award } from "lucide-react";

type Props = { certificate: Certificate };

export default function CertificatePanel({ certificate }: Props) {
  const statusLabel = {
    REVIEW_REQUIRED: "보안담당자 검토 필요",
    APPROVED: "승인 완료",
    REJECTED: "반려",
  };

  const statusColor = {
    REVIEW_REQUIRED: "text-orange-400 border-orange-500/50 bg-orange-900/10",
    APPROVED: "text-green-400 border-green-500/50 bg-green-900/10",
    REJECTED: "text-red-400 border-red-500/50 bg-red-900/10",
  };

  return (
    <div className="bg-[#0a0d1f] border border-teal-500/30 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Award className="w-5 h-5 text-teal-400" />
        <h3 className="text-sm font-semibold text-teal-300">검수 인증서</h3>
      </div>

      <div className={`border rounded-lg p-3 mb-4 ${statusColor[certificate.status]}`}>
        <span className="text-sm font-bold">{statusLabel[certificate.status]}</span>
      </div>

      <div className="space-y-2.5 font-mono text-xs">
        <Row label="인증서 ID" value={certificate.certificateId} />
        <Row label="위험등급" value={certificate.riskLevel} />
        <Row label="발급일시" value={new Date(certificate.issuedAt).toLocaleString("ko-KR")} />
        <Row
          label="산출물 해시"
          value={`${certificate.outputHash.slice(0, 20)}…`}
          className="text-teal-300"
        />
        <Row
          label="감사루트 해시"
          value={`${certificate.auditRootHash.slice(0, 20)}…`}
          className="text-teal-300"
        />
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  className = "text-slate-300",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className="flex gap-2">
      <span className="text-slate-500 w-24 flex-shrink-0">{label}</span>
      <span className={className}>{value}</span>
    </div>
  );
}
