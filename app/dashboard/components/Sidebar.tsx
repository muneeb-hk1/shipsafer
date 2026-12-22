"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import {
  Activity,
  ChevronRight,
  LayoutGrid,
  LogOut,
  X,
} from "lucide-react";

type DashboardView = "dashboard" | "recent-activity";
type SidebarProps = {
  open: boolean;
  onClose: () => void;
  activeView: DashboardView;
  onViewChange: (view: DashboardView) => void;
};

export default function Sidebar({
  open,
  onClose,
  activeView,
  onViewChange,
}: SidebarProps) {
  const { data: session } = useSession();
  const sidebarRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [open]);

  const name = session?.user?.name || "Your account";
  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 hidden border-0 bg-black/30 backdrop-blur-[3px] max-[768px]:block"
          aria-label="Close sidebar"
          onClick={onClose}
        />
      )}
      <aside
        ref={sidebarRef}
        id="dashboard-sidebar"
        aria-label="Workspace sidebar"
        className={`fixed top-0 z-30 flex h-dvh w-60 flex-col overflow-y-auto border-r border-[rgba(24,24,27,0.08)] bg-white px-4 pt-6 pb-5 text-[#18181b] max-[768px]:left-0 max-[768px]:z-50 max-[768px]:w-[260px] max-[768px]:max-w-[85vw] max-[768px]:shadow-[10px_0_40px_rgba(0,0,0,0.12)] max-[768px]:transition-[transform,visibility] max-[768px]:duration-200 min-[768px]:visible min-[768px]:translate-x-0 motion-reduce:transition-none ${open ? "visible translate-x-0" : "invisible -translate-x-full"}`}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
          if (event.key !== "Tab" || !open) return;
          const elements = sidebarRef.current?.querySelectorAll<HTMLElement>(
            "a[href], button:not([disabled])",
          );
          if (!elements?.length) return;
          const first = elements[0];
          const last = elements[elements.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="ss-wordmark text-[24px] text-[#ff4017] no-underline"
          >
            ShipSafer
          </Link>
          <button
            ref={closeRef}
            type="button"
            aria-label="Close sidebar"
            onClick={onClose}
            className="hidden size-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-[#f4f4f5] max-[768px]:inline-flex"
          >
            <X size={18} />
          </button>
        </div>
        <nav
          aria-label="Dashboard navigation"
          className="mt-8 flex flex-col gap-2"
        >
          {(
            [
              { view: "dashboard", label: "Dashboard", icon: LayoutGrid },
              {
                view: "recent-activity",
                label: "Recent Activity",
                icon: Activity,
              },
            ] as const
          ).map(({ view, label, icon: Icon }) => (
            <button
              key={view}
              type="button"
              aria-current={activeView === view ? "page" : undefined}
              className={`flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-left transition-colors duration-150 hover:bg-[#f4f4f5] motion-reduce:transition-none ${activeView === view ? "bg-[#fff1ed] font-medium text-[#18181b]" : "bg-transparent text-[#71717a]"}`}
              onClick={() => {
                onViewChange(view);
                onClose();
              }}
            >
              <Icon size={17} strokeWidth={1.6} />
              {label}
              {activeView === view && (
                <ChevronRight size={14} className="ml-auto" />
              )}
            </button>
          ))}
        </nav>
        <div className="mt-auto pt-16">
          <button
            type="button"
            className="mb-4 flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-left text-[#71717a] hover:bg-[#f4f4f5] hover:text-[#18181b]"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogOut size={16} /> Logout
          </button>
          <div className="flex items-center gap-3 border-t border-black/5 pt-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#ff4017] text-sm font-medium text-white">
              {name.charAt(0).toUpperCase()}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-sm font-medium">{name}</span>
              <small className="text-[11px] text-[#71717a]">Personal workspace</small>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
