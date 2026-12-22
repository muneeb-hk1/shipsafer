import Link from "next/link";
import HomeLiveFeed from "@/components/pages/HomeLiveFeed";
import HeroStack from "@/components/pages/HeroStack";
import RequestLog from "@/components/pages/RequestLog";
import Reveal from "@/components/pages/Reveal";

const installationUrl = "https://github.com/apps/shipsaferauth/installations/new";

const workflow = [
  {
    title: "Connect the repository",
    copy: "Install ShipSafer on GitHub and choose the projects that should be checked before merge.",
    tone: "bg-[#fff4ef]",
    preview: ["acme/storefront", "acme/api-service", "acme/accounts"],
  },
  {
    title: "Open the preview",
    copy: "Each pull request gets a live preview. ShipSafer runs page, API, and flow checks against that build.",
    tone: "bg-[#f4f7f4]",
    preview: ["preview.acme.dev/pr-184", "GET /api/health", "POST /checkout"],
  },
  {
    title: "Read the failing request",
    copy: "A 200 is not enough. ShipSafer inspects the response body and records the break that would reach users.",
    tone: "bg-[#f6f4fb]",
    preview: ["HTTP 200", "address: empty", "merge held"],
  },
  {
    title: "Hold the merge",
    copy: "Failed checks stay visible on the pull request so a broken release does not reach users.",
    tone: "bg-[#fbf8ef]",
    preview: ["Checkout flow failed", "API health failed", "Auth redirect passed"],
  },
];

const anatomy = [
  { title: "Page health", copy: "Catch preview pages that error, hang, or fail to load before merge." },
  { title: "API health", copy: "Check health routes, webhooks, and cached catalog responses on the preview." },
  { title: "UI flows", copy: "Run checkout, auth, and other user journeys against the pull request preview." },
  { title: "Visual diffs", copy: "Flag layout drift, covered prices, and broken mobile screens." },
  { title: "Perf budgets", copy: "Hold merges when a preview waits on unused calls or slow routes." },
  { title: "Merge gates", copy: "Failed preview checks stay on the pull request so the release can be held." },
];

const featuredFindings = [
  {
    repo: "acme/storefront",
    category: "UI Flow",
    title: "Guest checkout skipped address validation",
    detail: "The preview accepted an empty shipping address and continued to payment.",
  },
  {
    repo: "acme/api-service",
    category: "API",
    title: "Health route stayed 200 while the database was down",
    detail: "The status endpoint never touched the database, so the outage stayed hidden.",
  },
  {
    repo: "acme/accounts",
    category: "Auth",
    title: "A used recovery link remained valid",
    detail: "A used recovery link could change the password again after a successful reset.",
  },
];

const liveFindings = [
  { category: "UI Flow", title: "Checkout continues after the shipping quote fails", repo: "acme/storefront", number: "128" },
  { category: "API", title: "Order webhook retries create duplicate fulfillments", repo: "acme/api-service", number: "214" },
  { category: "Visual", title: "Sale badge covers the product price on small screens", repo: "acme/storefront", number: "131" },
  { category: "Auth", title: "Team invite can be accepted from a revoked session", repo: "acme/accounts", number: "87" },
  { category: "Perf", title: "Dashboard waterfall waits on an unused analytics call", repo: "acme/console", number: "56" },
  { category: "Page Health", title: "Password reset page errors when the token is missing", repo: "acme/accounts", number: "90" },
  { category: "Logic", title: "Timezone offset is applied twice to reminder emails", repo: "acme/console", number: "61" },
  { category: "Security", title: "Preview deploy URL is guessable from the PR number", repo: "acme/preview", number: "19" },
  { category: "API", title: "Rate-limit headers disappear on the cached catalog route", repo: "acme/api-service", number: "220" },
];

const faqs = [
  {
    q: "What does ShipSafer check?",
    a: "Page health, API health, UI flows, visual diffs, performance budgets, and merge gates on the pull request preview.",
  },
  {
    q: "Do I need to change my GitHub workflow?",
    a: "Connect the repository, open a pull request, and review the failed checks before merge.",
  },
  {
    q: "Where do results show up?",
    a: "The dashboard lists connected repositories and open pull requests. Failed preview checks stay attached to the change.",
  },
];

const marqueeItems = ["Page health", "API health", "UI flows", "Visual diffs", "Perf budgets", "Merge gates"];

export default function Hero() {
  return (
    <main className="ss-shell min-h-screen text-[#18181b]" id="top">
      <section className="relative overflow-hidden px-5 pt-28 pb-16 md:pt-32" aria-labelledby="hero-title">
        <div className="mx-auto grid max-w-[1080px] items-center gap-14 lg:grid-cols-[1fr_0.92fr]">
          <div className="max-w-xl">
            <p className="ss-mono text-[11px] tracking-[0.16em] text-[#a1a1aa] uppercase">Preview checks for GitHub</p>
            <h1 id="hero-title" className="ss-display mt-4 text-[clamp(2.5rem,4.6vw,3.6rem)] leading-[1.05]">
              Catch the break
              <br />
              before merge
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-7 text-[#71717a]">
              ShipSafer checks the live pull request preview and holds the merge when a real break would reach users.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/signup" className="ss-btn ss-btn-dark">
                Get started
              </Link>
              <a href={installationUrl} target="_blank" rel="noopener noreferrer" className="ss-btn ss-btn-ghost">
                Connect GitHub
              </a>
            </div>
          </div>

          <HeroStack />
        </div>
      </section>

      <section className="overflow-hidden border-y border-[rgba(24,24,27,0.08)] py-4" aria-label="Check types">
        <div className="ss-marquee gap-10 pr-10">
          {[...marqueeItems, ...marqueeItems].map((item, index) => (
            <span key={`${item}-${index}`} className="ss-mono text-[12px] tracking-[0.14em] text-[#71717a] uppercase">
              {item}
            </span>
          ))}
        </div>
      </section>

      <section className="border-y border-[rgba(24,24,27,0.08)] px-5 py-10" aria-label="ShipSafer in numbers">
        <div className="mx-auto grid max-w-[1180px] gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { value: "6", label: "Check types" },
            { value: "Every PR", label: "Preview checks" },
            { value: "Live", label: "Preview builds" },
            { value: "Hold", label: "Failed merges" },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <p className="ss-display text-4xl">{item.value}</p>
              <p className="ss-mono mt-2 text-[11px] tracking-[0.12em] text-[#71717a] uppercase">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 py-20" id="workflow" aria-labelledby="workflow-title">
        <div className="mx-auto max-w-[1180px]">
          <Reveal>
            <h2 id="workflow-title" className="ss-display max-w-3xl text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[1.02]">
              Checks that work on the live preview
            </h2>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#71717a]">
              ShipSafer follows the pull request from install to merge gate, and keeps a failed build off production.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {workflow.map((item, index) => (
              <Reveal key={item.title} delay={index * 70}>
                <article className="overflow-hidden rounded-[18px] border border-[rgba(24,24,27,0.1)] bg-white">
                  <div className={`${item.tone} px-6 py-8`}>
                    <div className="ss-card mx-auto max-w-sm space-y-2 p-4">
                      {item.preview.map((line) => (
                        <p key={line} className="ss-mono rounded-[10px] bg-[#f4f4f5] px-3 py-2 text-[12px] text-[#3f3f46]">
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>
                  <div className="px-6 py-6">
                    <h3 className="text-xl font-medium">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#71717a]">{item.copy}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[rgba(24,24,27,0.08)] px-5 py-20" aria-labelledby="anatomy-title">
        <div className="mx-auto max-w-[1180px]">
          <Reveal>
            <h2 id="anatomy-title" className="ss-display text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[1.02]">
              What a preview check covers
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {anatomy.map((item, index) => (
              <Reveal key={item.title} delay={index * 40}>
                <article className="h-full rounded-[18px] border border-[rgba(24,24,27,0.1)] bg-white p-6">
                  <p className="ss-mono text-[11px] tracking-[0.12em] text-[#ff4017] uppercase">0{index + 1}</p>
                  <h3 className="mt-3 text-lg font-medium">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#71717a]">{item.copy}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-20" id="examples" aria-labelledby="examples-title">
        <div className="mx-auto grid max-w-[1080px] items-center gap-10 lg:grid-cols-[1fr_0.92fr]">
          <Reveal>
            <p className="ss-mono text-[12px] tracking-[0.12em] text-[#a1a1aa] uppercase">preview.acme.dev/pr-184</p>
            <h2 id="examples-title" className="ss-display mt-3 text-[clamp(1.9rem,3.6vw,2.8rem)] leading-[1.08]">
              HTTP 200. The checkout body was empty.
            </h2>
            <p className="mt-4 max-w-md text-base leading-7 text-[#71717a]">
              The preview answered, the payload failed, and the merge stayed blocked.
            </p>
          </Reveal>
          <Reveal delay={80}>
            <RequestLog />
          </Reveal>
        </div>
        <div className="mx-auto mt-16 max-w-[1080px]">
          <Reveal>
            <p className="max-w-2xl text-[clamp(1.4rem,3vw,2rem)] leading-snug font-medium">
              See the break before your users do.
            </p>
            <p className="mt-3 max-w-xl text-base text-[#71717a]">
              Open the pull request, read what failed, and merge only when the preview is safe.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {featuredFindings.map((card, index) => (
              <Reveal key={card.repo} delay={index * 80}>
                <article className="ss-review">
                  <div className="flex items-center justify-between gap-3 px-5 pt-5">
                    <p className="ss-mono text-[11px] tracking-[0.08em] text-[#a1a1aa] uppercase">{card.repo}</p>
                    <span className="ss-pill">{card.category}</span>
                  </div>
                  <div className="px-5 pt-4">
                    <h3 className="text-lg font-medium leading-6">{card.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-[#71717a]">{card.detail}</p>
                  </div>
                  <div className="mx-5 mt-4 rounded-[12px] bg-[#18181b] px-3 py-3">
                    <p className="ss-mono text-[11px] text-white/70">preview check · failed · merge held</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-[rgba(24,24,27,0.08)] px-5 py-4">
                    <span className="inline-flex items-center gap-2 text-xs text-[#ff4017]">
                      <span className="ss-pulse size-1.5 rounded-full bg-[#ff4017]" />
                      Failed
                    </span>
                    <span className="ss-mono text-[11px] tracking-[0.08em] text-[#71717a] uppercase">Review</span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[rgba(24,24,27,0.08)] px-5 py-20" id="features" aria-labelledby="live-title">
        <div className="mx-auto max-w-[1080px]">
          <Reveal>
            <h2 id="live-title" className="ss-display text-[clamp(2rem,4vw,3rem)]">
              Catching breaks in real time
            </h2>
            <p className="mt-3 max-w-xl text-[#71717a]">
              Illustrative findings from preview checks, API health, and release gates.
            </p>
          </Reveal>
          <div className="mt-10">
            <HomeLiveFeed items={liveFindings} />
          </div>
        </div>
      </section>

      <section className="border-t border-[rgba(24,24,27,0.08)] px-5 py-20" aria-labelledby="faq-title">
        <div className="mx-auto max-w-[860px]">
          <Reveal>
            <h2 id="faq-title" className="ss-display text-center text-[clamp(2rem,4vw,3rem)]">
              Questions, answered.
            </h2>
          </Reveal>
          <div className="mt-8 divide-y divide-[rgba(24,24,27,0.08)] overflow-hidden rounded-[18px] border border-[rgba(24,24,27,0.1)] bg-white">
            {faqs.map((item) => (
              <details key={item.q} className="px-5 py-4">
                <summary className="cursor-pointer font-medium">{item.q}</summary>
                <p className="mt-2 text-sm leading-6 text-[#71717a]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#18181b] px-5 py-20 text-white" aria-labelledby="cta-title">
        <Reveal>
          <div className="mx-auto max-w-[1180px]">
            <h2 id="cta-title" className="ss-display text-[clamp(2.2rem,4.5vw,3.6rem)]">
              Catch bugs humans miss on the preview
            </h2>
            <p className="mt-4 max-w-xl text-white/65">
              Connect GitHub and review preview failures before merge.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="ss-btn ss-btn-dark">
                Start now
              </Link>
              <a href={installationUrl} target="_blank" rel="noopener noreferrer" className="ss-btn bg-white/10 text-white">
                Connect GitHub
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      <footer className="bg-[#18181b] text-white">
        <div className="mx-auto grid max-w-[1180px] gap-8 border-t border-white/10 px-5 py-12 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <Link href="/" className="ss-wordmark text-[22px] text-white">ShipSafer</Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-white/60">
              Catch broken flows, API failures, and regressions before they reach users.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <span className="ss-mono text-[11px] tracking-[0.12em] text-white/45 uppercase">Product</span>
            <a href="#examples" className="text-sm text-white/75 hover:text-white">Examples</a>
            <a href="#features" className="text-sm text-white/75 hover:text-white">Checks</a>
            <Link href="/signup" className="text-sm text-white/75 hover:text-white">Sign up</Link>
          </div>
          <div className="flex flex-col gap-3">
            <span className="ss-mono text-[11px] tracking-[0.12em] text-white/45 uppercase">Account</span>
            <Link href="/login" className="text-sm text-white/75 hover:text-white">Log in</Link>
            <a href={installationUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-white/75 hover:text-white">
              Connect GitHub
            </a>
            <p className="text-sm text-white/45">© 2026 ShipSafer</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
