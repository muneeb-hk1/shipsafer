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
    <header className="flex min-h-[73px] items-center justify-between gap-4 border-b border-[rgba(61,59,79,0.12)] bg-[#eeeeee] px-6 py-4 max-[768px]:px-4">
      <div className="flex items-center gap-2.5 text-sm font-medium">
        <button type="button" aria-label="Open sidebar" aria-controls="dashboard-sidebar" aria-expanded={sidebarOpen} onClick={onMenuClick} className="hidden size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#f8fafc] max-[768px]:inline-flex">
          <PanelLeft size={18} />
        </button>
        <span>{activeView === "dashboard" ? "Dashboard" : "Recent Activity"}</span>
      </div>
      <div className="flex min-w-0 items-center gap-4">
        <span className="max-w-60 truncate text-sm text-[#6b7280] max-[768px]:hidden">Welcome{session?.user?.name ? `, ${session.user.name}` : ""}</span>
        <span className="inline-flex items-center gap-2 rounded-full bg-[#f8fafc] px-3 py-2 text-xs font-medium whitespace-nowrap">
          <ShieldCheck size={14} className="text-[#16a34a]" />
          Your workspace
        </span>
      </div>
    </header>
  );
}
