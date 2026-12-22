"use client";

import Link from "next/link";
import Logo from "@/components/shared/Logo";

export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 z-50 w-full border-b border-[rgba(24,24,27,0.08)] bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-[1120px] items-center justify-between px-5">
        <Logo />
        <Link href="/login" className="ss-btn ss-btn-dark min-h-10 px-4">
          Get started
        </Link>
      </div>
    </header>
  );
}
