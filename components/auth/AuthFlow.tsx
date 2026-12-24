"use client";

import { useEffect, useState } from "react";

const steps = [
  {
    id: "01",
    title: "Developer opens a pull request",
    shortTitle: "PR opened",
    log: "GitHub receives the proposed code changes",
  },
  {
    id: "02",
    title: "Change analysis",
    shortTitle: "Change",
    log: "Examines the code diff and related application context",
  },
  {
    id: "03",
    title: "Impact analysis",
    shortTitle: "Impact",
    log: "Identifies affected features, APIs, components and services",
  },
  {
    id: "04",
    title: "Test generation",
    shortTitle: "Tests",
    log: "Creates relevant test scenarios for the identified changes",
  },
  {
    id: "05",
    title: "Application verification",
    shortTitle: "Verify",
    log: "Executes tests against the preview deployment",
  },
  {
    id: "06",
    title: "Release intelligence report",
    shortTitle: "Report",
    log: "Failure evidence, risk assessment and recommendations",
  },
];

export default function AuthFlow() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % steps.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  const currentStep = steps[active];

  return (
    <div className="flex h-full flex-col justify-between overflow-hidden bg-[#fafafa] px-4 py-3 text-[#18181b] lg:px-8 lg:py-6">
      <div className="hidden lg:block">
        <p className="ss-mono text-[11px] tracking-[0.14em] text-[#71717a] uppercase">How ShipSafer works</p>
        <h2 className="ss-display mt-3 max-w-md text-[clamp(1.5rem,2.4vw,2.2rem)] leading-[1.05]">
          From pull request to release intelligence
        </h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-[#71717a]">
          ShipSafer understands software changes, investigates their potential impact, and helps developers make safer release decisions.
        </p>
      </div>

      <ol className="hidden space-y-2 lg:mt-4 lg:block">
        {steps.map((step, index) => {
          const current = index === active;
          return (
            <li
              key={step.id}
              className={`rounded-[14px] border px-3 py-2 transition-colors ${
                current ? "border-[#ff4017]/40 bg-white shadow-[0_12px_16px_-4px_rgba(0,0,0,0.08)]" : "border-[rgba(24,24,27,0.1)] bg-white/70"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="ss-mono text-[11px] tracking-[0.12em] text-[#ff4017]">{step.id}</p>
                <span className={`ss-mono text-[10px] tracking-[0.12em] uppercase ${current ? "text-[#ff4017]" : "text-[#a1a1aa]"}`}>
                  {current ? "running" : index < active ? "done" : "queued"}
                </span>
              </div>
              <p className="mt-0.5 text-sm font-medium">{step.title}</p>
              <p className="ss-mono mt-0.5 text-[12px] text-[#71717a]">{step.log}</p>
            </li>
          );
        })}
      </ol>

      <div className="lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <p className="ss-mono text-[10px] tracking-[0.14em] text-[#71717a] uppercase">How ShipSafer works</p>
          <p className="ss-mono text-[10px] tracking-[0.12em] text-[#ff4017] uppercase">
            {currentStep.id} running
          </p>
        </div>
        <ol className="mt-2 grid grid-cols-3 gap-1.5">
          {steps.map((step, index) => {
            const current = index === active;
            return (
              <li
                key={step.id}
                className={`rounded-[10px] border px-1 py-1.5 text-center ${
                  current ? "border-[#ff4017]/40 bg-white" : "border-[rgba(24,24,27,0.1)] bg-white/70"
                }`}
              >
                <p className="ss-mono text-[10px] text-[#ff4017]">{step.id}</p>
                <p className="mt-0.5 text-[10px] leading-4 text-[#18181b]">{step.shortTitle}</p>
              </li>
            );
          })}
        </ol>
        <p className="ss-mono mt-2 truncate text-[11px] text-[#71717a]">{currentStep.log}</p>
      </div>

      <p className="ss-mono mt-4 hidden text-[11px] tracking-[0.08em] text-[#a1a1aa] uppercase lg:block">
        illustrative run · pr #128 · high risk
      </p>
    </div>
  );
}
