"use client";

import { useEffect, useState } from "react";

const cards = [
  { kind: "High risk", title: "PR #128 · Update publishing functionality", detail: "5 affected features · 12 tests · 2 failures" },
  { kind: "Passed", title: "Build and website publishing", detail: "CI/CD deployed the application successfully" },
  { kind: "Failed", title: "Mobile preview", detail: "Shared publishing state broke mobile rendering" },
  { kind: "Failed", title: "Published website navigation", detail: "Regression detected after the latest release" },
  { kind: "Finding", title: "Regression detected", detail: "Mobile preview rendering is affected by publishing changes" },
  { kind: "Action", title: "Review before merging", detail: "Fix the shared preview state and detected regressions" },
];

export default function HeroStack() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % cards.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="ss-stack" aria-hidden="false">
      {cards.map((card, index) => {
        const offset = (index - active + cards.length) % cards.length;
        const visible = offset < 4;
        const depth = visible ? offset : 4;
        const hidden = !visible;
        return (
          <article
            key={card.title}
            className="ss-stack-card"
            hidden={hidden}
            style={{
              opacity: visible ? 1 - depth * 0.18 : 0,
              transform: `translateY(${depth * 78}px) scale(${1 - depth * 0.06})`,
              zIndex: 10 - depth,
              pointerEvents: depth === 0 ? "auto" : "none",
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium">{card.title}</p>
              <span className="ss-pill">{card.kind}</span>
            </div>
            <p className="ss-mono mt-2 text-[12px] text-[#71717a]">{card.detail}</p>
          </article>
        );
      })}
    </div>
  );
}
