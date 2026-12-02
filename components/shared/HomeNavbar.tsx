"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Menu, ShieldCheck, X } from "lucide-react";

export default function HomeNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-[#ffffffed] font-[family-name:var(--font-geist-sans),Arial,sans-serif] font-normal text-[#242424] backdrop-blur-[14px] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-solid [&_a:focus-visible]:outline-[#242424] [&_a:focus-visible]:outline-offset-[5px] [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-solid [&_button:focus-visible]:outline-[#242424] [&_button:focus-visible]:outline-offset-[5px]">
      <div className="mx-auto flex h-[78px] max-w-[1280px] items-center gap-[30px] px-6 max-[700px]:h-[72px] max-[700px]:gap-[13px] max-[700px]:px-5">
        <Link href="/" className="inline-flex items-center gap-2 text-[21px] font-[550] tracking-[-1px] max-[700px]:text-[19px] max-[700px]:[&>svg]:w-[25px]" aria-label="ShipSafer home" onClick={() => setMenuOpen(false)}><ShieldCheck size={28} strokeWidth={1.7} aria-hidden="true" />ShipSafer</Link>
        <nav className="ml-[38px] flex items-center gap-[30px] text-sm text-[#656565] [&_a:hover]:text-[#171717] max-[700px]:hidden" aria-label="Main navigation"><a href="#workflow">Workflow</a><a href="#features">Features</a></nav>
        <Link className="ml-auto inline-flex min-h-10 items-center justify-center rounded-full bg-[#242424] px-5 py-[9px] text-sm text-white transition-[background] duration-200 hover:bg-[#454545] motion-reduce:transition-none max-[700px]:min-h-[37px] max-[700px]:px-[15px] max-[700px]:py-2 max-[700px]:text-xs" href="/login">Get started</Link>
        <button ref={menuButtonRef} className="hidden size-11 cursor-pointer items-center justify-center rounded-full bg-[#f3f3f3] max-[700px]:inline-flex max-[700px]:size-[38px]" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="home-mobile-menu" onClick={() => setMenuOpen(!menuOpen)} onKeyDown={(event) => { if (event.key === "Escape") setMenuOpen(false); }}>
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
      <nav id="home-mobile-menu" aria-label="Mobile navigation" className="border-b border-[#ededed] bg-white px-6 pt-2 pb-5 min-[701px]:hidden [&_a]:block [&_a]:py-[13px] [&_a]:text-base" hidden={!menuOpen} onKeyDown={(event) => { if (event.key === "Escape") { setMenuOpen(false); menuButtonRef.current?.focus(); } }}>
        <a href="#workflow" onClick={() => setMenuOpen(false)}>Workflow</a><a href="#features" onClick={() => setMenuOpen(false)}>Features</a><Link href="/login" onClick={() => setMenuOpen(false)}>Get started</Link>
      </nav>
    </header>
  );
}
