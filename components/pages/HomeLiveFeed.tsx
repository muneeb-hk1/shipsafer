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
        {shown.map((item) => (
          <article key={`${item.repo}-${item.number}`} className="ss-card flex min-h-[188px] min-w-0 flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-[rgba(61,59,79,0.12)] px-4 py-3">
              <p className="ss-mono truncate text-[11px] tracking-[0.08em] text-[#6b6980] uppercase">{item.repo}</p>
              <span className="ss-pill shrink-0">{item.category}</span>
            </div>
            <div className="flex flex-1 flex-col px-4 py-4">
              <p className="ss-mono text-[11px] text-[#28e99f]">shipsafer</p>
              <p className="mt-2 text-base font-semibold leading-6 text-[#3d3b4f]">{item.title}</p>
            </div>
            <div className="border-t border-[rgba(61,59,79,0.12)] bg-[#e4e4e4] px-4 py-3 text-center">
              <span className="ss-mono text-[11px] tracking-[0.12em] text-[#3d3b4f] uppercase">See PR → #{item.number}</span>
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
