"use client";

import { useSession } from "next-auth/react";
import { PanelLeft, ShieldCheck } from "lucide-react";

type NavbarProps = {
  sidebarOpen: boolean;
  onMenuClick: () => void;
  activeView: "dashboard" | "recent-activity";
};

export default function Navbar({ onMenuClick, sidebarOpen, activeView }: NavbarProps) {
  const { data: session } = useSession();
  return (
    <header className="flex min-h-[73px] items-center justify-between gap-4 border-b border-[rgba(24,24,27,0.08)] bg-white px-6 py-4 max-[768px]:px-4">
      <div className="flex items-center gap-2.5 text-sm font-medium">
        <button type="button" aria-label="Open sidebar" aria-controls="dashboard-sidebar" aria-expanded={sidebarOpen} onClick={onMenuClick} className="hidden size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[#f4f4f5] max-[768px]:inline-flex">
          <PanelLeft size={18} />
        </button>
        {/* <span>{activeView === "dashboard" ? "Dashboard" : "Recent Activity"}</span> */}
        <span className="max-w-60 truncate text-sm text-[#71717a] max-[768px]:hidden">Hi{session?.user?.name ? `, ${session.user.name}` : ""}</span>

      </div>
      <div className="flex min-w-0 items-center gap-4">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#fff1ed] px-3 py-2 text-xs font-medium whitespace-nowrap">
          <ShieldCheck size={14} className="text-[#ff4017]" />
          Release intelligence
        </span>
      </div>
    </header>
  );
}
