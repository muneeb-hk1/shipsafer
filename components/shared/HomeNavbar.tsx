"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const navLinks = [
  { href: "#workflow", label: "How it works" },
  { href: "#examples", label: "Examples" },
  { href: "#features", label: "Checks" },
];

export default function HomeNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[rgba(24,24,27,0.08)] bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-[68px] max-w-[1180px] items-center justify-between px-5" aria-label="Main navigation">
        <Link href="/" className="ss-wordmark text-[22px] text-[#ff4017]" aria-label="ShipSafer home">
          ShipSafer
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="text-[15px] text-[#18181b] hover:text-[#ff4017]">
              {link.label}
            </a>
          ))}
          <Link href="/login" className="text-[15px] text-[#18181b] hover:text-[#ff4017]">
            Log in
          </Link>
          <Link href="/signup" className="ss-btn ss-btn-dark min-h-9 px-4">
            Sign up
          </Link>
        </div>

        <button
          className="inline-flex size-10 items-center justify-center rounded-[10px] bg-[#f4f4f5] md:hidden"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="home-mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      <nav
        id="home-mobile-menu"
        aria-label="Mobile navigation"
        className="mx-4 mb-3 rounded-[15px] border border-[rgba(24,24,27,0.1)] bg-white px-5 py-3 shadow-[0_12px_16px_-4px_rgba(0,0,0,0.08)] md:hidden"
        hidden={!menuOpen}
      >
        {navLinks.map((link) => (
          <a key={link.href} href={link.href} className="block py-3 text-sm" onClick={() => setMenuOpen(false)}>
            {link.label}
          </a>
        ))}
        <Link href="/login" className="block py-3 text-sm" onClick={() => setMenuOpen(false)}>
          Log in
        </Link>
        <Link href="/signup" className="ss-btn ss-btn-dark mt-2 mb-2 w-full" onClick={() => setMenuOpen(false)}>
          Sign up
        </Link>
      </nav>
    </header>
  );
}
