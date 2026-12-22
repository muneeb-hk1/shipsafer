"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 z-50 w-full border-b border-[rgba(61,59,79,0.12)] bg-[#e9e9e9]/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-[1120px] items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid size-8 place-items-center bg-[#3d3b4f] text-[#d1e5ff]">
            <ShieldCheck size={16} />
          </span>
          <span className="ss-wordmark text-[22px]">ShipSafer</span>
        </Link>
        <Link href="/login" className="ss-btn ss-btn-dark min-h-10 px-4 text-sm">
          Get started
        </Link>
      </div>
    </header>
  );
}
