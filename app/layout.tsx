import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MOSAIC-Guard — AI 출력단 집적위험 검수",
  description: "AI 산출물이 원문보다 더 위험해졌는지를 검수하는 보안검수 PoC",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-[#0d1117] text-[#e8ecf4]">{children}</body>
    </html>
  );
}
