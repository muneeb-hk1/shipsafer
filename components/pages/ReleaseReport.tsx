const checks = [
  { name: "Build", result: "Passed" },
  { name: "Website publishing", result: "Passed" },
  { name: "Desktop preview", result: "Passed" },
  { name: "Mobile preview", result: "Failed" },
  { name: "Published website navigation", result: "Failed" },
];

export default function ReleaseReport() {
  return (
    <article className="ss-report" aria-label="Illustrative ShipSafer release analysis">
      <div className="flex items-center justify-between gap-3 border-b border-[rgba(24,24,27,0.08)] px-5 py-4">
        <div className="min-w-0">
          <p className="ss-mono text-[11px] tracking-[0.12em] text-[#a1a1aa] uppercase">ShipSafer Release Analysis</p>
          <h3 className="mt-1 text-base font-medium">PR #128 · Update publishing functionality</h3>
        </div>
        <span className="ss-pill shrink-0">High risk</span>
      </div>

      <div className="grid grid-cols-3 gap-3 px-5 py-4">
        {[
          { label: "Features", value: "5" },
          { label: "Tests", value: "12" },
          { label: "Failures", value: "2" },
        ].map((item) => (
          <div key={item.label} className="rounded-[12px] bg-[#f4f4f5] px-3 py-3 text-center">
            <p className="ss-display text-2xl">{item.value}</p>
            <p className="ss-mono mt-1 text-[10px] tracking-[0.08em] text-[#71717a] uppercase">{item.label}</p>
          </div>
        ))}
      </div>

      <ul className="divide-y divide-[rgba(24,24,27,0.08)] px-5">
        {checks.map((check) => {
          const failed = check.result === "Failed";
          return (
            <li key={check.name} className="flex items-center justify-between gap-3 py-3">
              <span className="text-sm">{check.name}</span>
              <span className={`ss-mono text-[11px] tracking-[0.08em] uppercase ${failed ? "text-[#ff4017]" : "text-[#15803d]"}`}>
                {check.result}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="space-y-3 px-5 py-4">
        <div className="rounded-[12px] bg-[#fff1ed] px-4 py-3">
          <p className="ss-mono text-[11px] tracking-[0.1em] text-[#ff4017] uppercase">Regression detected</p>
          <p className="mt-1 text-sm leading-6 text-[#3f3f46]">
            Mobile preview rendering is affected by changes to the shared publishing state.
          </p>
        </div>
        <div className="rounded-[12px] bg-[#18181b] px-4 py-3 text-white">
          <p className="ss-mono text-[11px] tracking-[0.1em] text-white/55 uppercase">Recommended action</p>
          <p className="mt-1 text-sm leading-6 text-white/85">
            Review the shared preview state and fix the detected regressions before merging.
          </p>
        </div>
      </div>
      <p className="border-t border-[rgba(24,24,27,0.08)] px-5 py-3 text-xs text-[#a1a1aa]">
        Illustrative report, not an actual Lestow test result.
      </p>
    </article>
  );
}
