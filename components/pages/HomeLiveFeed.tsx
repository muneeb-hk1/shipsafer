"use client";

import { useState } from "react";

export type LiveFinding = {
  category: string;
  title: string;
  repo: string;
  number: string;
};

export default function HomeLiveFeed({ items }: { items: LiveFinding[] }) {
  const [visible, setVisible] = useState(6);
  const shown = items.slice(0, visible);

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((item, index) => (
          <article
            key={`${item.repo}-${item.number}`}
            className="ss-soft-card"
            style={{ animationDelay: `${index * 70}ms` }}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="ss-mono truncate text-[11px] tracking-[0.08em] text-[#a1a1aa] uppercase">{item.repo}</p>
              <span className="ss-pill shrink-0">{item.category}</span>
            </div>
            <p className="mt-4 text-[16px] font-medium leading-6 text-[#18181b]">{item.title}</p>
            <div className="mt-5 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs text-[#ff4017]">
                <span className="ss-pulse size-1.5 rounded-full bg-[#ff4017]" />
                Failed
              </span>
              <span className="ss-mono text-[11px] tracking-[0.08em] text-[#71717a] uppercase">PR #{item.number}</span>
            </div>
          </article>
        ))}
      </div>
      {visible < items.length ? (
        <div className="mt-8 flex justify-center">
          <button type="button" className="ss-btn ss-btn-dark" onClick={() => setVisible(items.length)}>
            Load more
          </button>
        </div>
      ) : null}
    </div>
  );
}
