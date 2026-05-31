export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function truncate(str: string, max = 60): string {
  return str.length > max ? str.slice(0, max) + "…" : str;
}

export function riskLevelLabel(level: string): string {
  const map: Record<string, string> = {
    HIGH: "HIGH — 집적위험 상승",
    MEDIUM: "MEDIUM — 부분 결합",
    LOW: "LOW — 위험 상승 없음",
  };
  return map[level] ?? level;
}
