"use client";

import { useEffect, useState } from "react";

const lines = [
  { method: "GET", path: "/api/health", status: "200", note: "db: connection refused" },
  { method: "POST", path: "/checkout", status: "200", note: "address: empty" },
  { method: "GET", path: "/reset?token=…", status: "200", note: "token: reusable" },
];

export default function RequestLog() {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setVisible(lines.length);
      return;
    }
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
        <p className="ss-mono text-[11px] tracking-[0.1em] text-[#a1a1aa] uppercase">preview request log</p>
        <span className="ss-pulse size-1.5 rounded-full bg-[#ff4017]" />
      </div>
      <ul className="px-4 py-3">
        {lines.map((line, index) => (
          <li
            key={line.path}
            className="ss-log-line"
            style={{
              opacity: index < visible ? 1 : 0.18,
              transform: index < visible ? "none" : "translateY(6px)",
            }}
          >
            <span className="ss-mono w-10 shrink-0 text-[12px] text-[#71717a]">{line.method}</span>
            <span className="ss-mono min-w-0 flex-1 text-[12px] text-[#18181b]">{line.path}</span>
            <span className="ss-mono shrink-0 text-[12px] text-[#71717a]">{line.status}</span>
            <span className="ss-mono w-full pl-10 text-[12px] text-[#ff4017] sm:w-auto sm:pl-0">{line.note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
