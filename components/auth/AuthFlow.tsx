"use client";

import { useEffect, useState } from "react";

const steps = [
  {
    id: "01",
    title: "Pull request opened",
    shortTitle: "PR opened",
    log: "gh pr view 184  →  acme/storefront",
  },
  {
    id: "02",
    title: "Preview deployed",
    shortTitle: "Preview up",
    log: "preview.acme.dev/pr-184  ready",
  },
  {
    id: "03",
    title: "Checks run on the build",
    shortTitle: "Checks run",
    log: "POST /checkout  200  address: empty",
  },
  {
    id: "04",
    title: "Merge held",
    shortTitle: "Merge held",
    log: "gate: fail  ·  3 checks blocked",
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
    <div className="flex h-full flex-col justify-between overflow-hidden bg-[#3d3b4f] px-4 py-3 text-[#d1e5ff] lg:px-8 lg:py-6">
      <div className="hidden lg:block">
        <p className="ss-mono text-[11px] tracking-[0.14em] text-[#d1e5ff]/60 uppercase">fig 2. preview check flow</p>
        <h2 className="ss-display mt-3 max-w-md text-[clamp(1.5rem,2.4vw,2.2rem)] leading-[1.05]">
          From pull request to merge gate
        </h2>
        <p className="mt-2 max-w-md text-sm leading-6 text-[#d1e5ff]/70">
          ShipSafer deploys the preview, inspects the response, and holds a failed merge.
        </p>
      </div>

      <ol className="hidden space-y-2 lg:mt-6 lg:block">
        {steps.map((step, index) => {
          const current = index === active;
          return (
            <li
              key={step.id}
              className={`border px-3 py-2 transition-colors ${
                current ? "border-[#28e99f] bg-[#343246]" : "border-[rgba(209,229,255,0.14)] bg-transparent"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="ss-mono text-[11px] tracking-[0.12em] text-[#28e99f]">{step.id}</p>
                <span className={`ss-mono text-[10px] tracking-[0.12em] uppercase ${current ? "text-[#28e99f]" : "text-[#d1e5ff]/40"}`}>
                  {current ? "running" : index < active ? "done" : "queued"}
                </span>
              </div>
              <p className="mt-0.5 text-sm font-medium">{step.title}</p>
              <p className="ss-mono mt-0.5 text-[12px] text-[#d1e5ff]/65">{step.log}</p>
            </li>
          );
        })}
      </ol>

      <div className="lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <p className="ss-mono text-[10px] tracking-[0.14em] text-[#d1e5ff]/60 uppercase">preview check flow</p>
          <p className="ss-mono text-[10px] tracking-[0.12em] text-[#28e99f] uppercase">
            {currentStep.id} running
          </p>
        </div>
        <ol className="mt-2 grid grid-cols-4 gap-1.5">
          {steps.map((step, index) => {
            const current = index === active;
            return (
              <li
                key={step.id}
                className={`border px-1 py-1.5 text-center ${
                  current ? "border-[#28e99f] bg-[#343246]" : "border-[rgba(209,229,255,0.14)]"
                }`}
              >
                <p className="ss-mono text-[10px] text-[#28e99f]">{step.id}</p>
                <p className="mt-0.5 text-[10px] leading-4 text-[#d1e5ff]">{step.shortTitle}</p>
              </li>
            );
          })}
        </ol>
        <p className="ss-mono mt-2 truncate text-[11px] text-[#d1e5ff]/70">{currentStep.log}</p>
      </div>

      <p className="ss-mono mt-4 hidden text-[11px] tracking-[0.08em] text-[#d1e5ff]/45 uppercase lg:block">
        illustrative run · pr #184 · merge held
      </p>
    </div>
  );
}
