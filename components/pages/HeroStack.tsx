"use client";

import { useEffect, useState } from "react";

const cards = [
  { kind: "Finding", title: "Checkout skipped address validation", detail: "POST /checkout  200  address: empty" },
  { kind: "Task", title: "Hold merge on PR #184", detail: "3 checks failed on the preview build" },
  { kind: "Finding", title: "Health route hid a database outage", detail: "GET /api/health  200  db: connection refused" },
  { kind: "Notice", title: "Merge stayed blocked", detail: "Preview answered, payload failed" },
  { kind: "Finding", title: "Used recovery link remained valid", detail: "GET /reset?token=…  200  token: reusable" },
  { kind: "Task", title: "Review visual drift on mobile", detail: "Sale badge covers the product price" },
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
