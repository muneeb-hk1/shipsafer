"use client";

import { useEffect, useState } from "react";

const lines = [
  { step: "01", title: "Change analysis", note: "Examined the publishing diff and related application context" },
  { step: "02", title: "Impact analysis", note: "Identified preview, publishing, and navigation as affected features" },
  { step: "03", title: "Application verification", note: "Executed tests against the preview deployment" },
  { step: "04", title: "Release intelligence report", note: "Mobile preview and published navigation failed" },
];

export default function RequestLog() {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const timer = window.setInterval(() => {
      setVisible((current) => {
        if (current >= lines.length) {
          window.clearInterval(timer);
          return current;
        }
        return current + 1;
      });
    }, 700);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="ss-log">
      <div className="flex items-center justify-between border-b border-[rgba(24,24,27,0.08)] px-4 py-3">
        <p className="ss-mono text-[11px] tracking-[0.1em] text-[#a1a1aa] uppercase">Investigation plan</p>
        <span className="ss-pulse size-1.5 rounded-full bg-[#ff4017]" />
      </div>
      <ul className="px-4 py-2">
        {lines.map((line, index) => (
          <li
            key={line.step}
            className="ss-log-line"
            style={{
              opacity: index < visible ? 1 : 0.18,
              transform: index < visible ? "none" : "translateY(6px)",
            }}
          >
            <span className="ss-mono w-8 shrink-0 pt-0.5 text-[12px] text-[#ff4017]">{line.step}</span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-[#18181b]">{line.title}</p>
              <p className="mt-1 text-[13px] leading-5 text-[#71717a]">{line.note}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
