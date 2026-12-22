"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, ShieldCheck, X } from "lucide-react";

const navLinks = [
  { href: "#workflow", label: "How it works" },
  { href: "#examples", label: "Examples" },
  { href: "#features", label: "Checks" },
];

export default function HomeNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="bg-[#28e99f] px-4 py-2 text-center text-[13px] font-medium text-[#1d3b2d]">
        Preview checks on every pull request.{" "}
        <a href="#examples" className="underline underline-offset-2">
          See findings →
        </a>
      </div>
      <nav className="border-b border-[rgba(61,59,79,0.12)] bg-[#e9e9e9]/95 backdrop-blur" aria-label="Main navigation">
        <div className="mx-auto flex h-[64px] max-w-[1180px] items-center justify-between px-5">
          <Link href="/" className="flex items-center gap-2" aria-label="ShipSafer home">
            <span className="grid size-8 place-items-center bg-[#3d3b4f] text-[#d1e5ff]">
              <ShieldCheck size={16} />
            </span>
            <span className="ss-wordmark text-[20px]">ShipSafer</span>
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            {navLinks.map((link) => (
              <a key={link.href} href={link.href} className="ss-mono text-[11px] tracking-[0.12em] text-[#3d3b4f] uppercase hover:text-[#5882ff]">
                {link.label}
              </a>
            ))}
            <Link href="/login" className="ss-mono text-[11px] tracking-[0.12em] text-[#3d3b4f] uppercase">
              Log in
            </Link>
            <Link href="/signup" className="ss-btn ss-btn-dark min-h-9 px-4 text-sm">
              Sign up
            </Link>
          </div>

          <button
            className="inline-flex size-10 items-center justify-center border border-[rgba(61,59,79,0.16)] bg-[#f4f4f4] md:hidden"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="home-mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <nav
        id="home-mobile-menu"
        aria-label="Mobile navigation"
        className="mx-4 mt-2 border border-[rgba(61,59,79,0.16)] bg-[#f4f4f4] px-5 py-3 md:hidden"
        hidden={!menuOpen}
      >
        {navLinks.map((link) => (
          <a key={link.href} href={link.href} className="ss-mono block py-3 text-sm uppercase" onClick={() => setMenuOpen(false)}>
            {link.label}
          </a>
        ))}
        <Link href="/login" className="ss-mono block py-3 text-sm uppercase" onClick={() => setMenuOpen(false)}>
          Log in
        </Link>
        <Link href="/signup" className="ss-btn ss-btn-dark mt-2 mb-2 w-full" onClick={() => setMenuOpen(false)}>
          Sign up
        </Link>
      </nav>
    </header>
  );
}
