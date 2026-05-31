"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, LayoutDashboard, FileText, Activity, PlusCircle } from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "대시보드", icon: LayoutDashboard },
  { href: "/cases", label: "검수 케이스", icon: FileText },
  { href: "/audit", label: "감사로그", icon: Activity },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 min-h-screen bg-[#0a0d1f] border-r border-[#1e2a4a] flex flex-col">
      {/* 로고 */}
      <div className="px-5 py-5 border-b border-[#1e2a4a]">
        <div className="flex items-center gap-2">
          <Shield className="text-teal-400 w-6 h-6" />
          <div>
            <div className="text-sm font-bold text-white tracking-widest">MOSAIC</div>
            <div className="text-xs text-teal-400 font-semibold tracking-widest">GUARD</div>
          </div>
        </div>
        <p className="text-[10px] text-slate-500 mt-1 leading-tight">AI 출력단 집적위험 검수</p>
      </div>

      {/* 새 케이스 버튼 */}
      <div className="px-3 pt-3 pb-1">
        <Link
          href="/cases/new"
          className="flex items-center gap-2 w-full px-3 py-2 bg-teal-600/20 hover:bg-teal-600/30 border border-teal-500/30 text-teal-400 text-sm font-medium rounded-lg transition-colors"
        >
          <PlusCircle className="w-4 h-4 flex-shrink-0" />
          새 케이스 만들기
        </Link>
      </div>

      {/* 네비게이션 */}
      <nav className="flex-1 px-3 py-2 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== "/cases" && pathname.startsWith(href + "/"));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? "bg-teal-500/10 text-teal-400 font-medium"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* 하단 상태 */}
      <div className="px-5 py-4 border-t border-[#1e2a4a]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
          <span className="text-xs text-slate-500">PoC 데모 모드</span>
        </div>
        <p className="text-[10px] text-slate-600 mt-1">모든 데이터는 가상자료</p>
      </div>
    </aside>
  );
}
