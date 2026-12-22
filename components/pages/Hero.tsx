import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import HomeLiveFeed from "@/components/pages/HomeLiveFeed";
import PixelField from "@/components/pages/PixelField";
import Reveal from "@/components/pages/Reveal";

const installationUrl = "https://github.com/apps/shipsaferauth/installations/new";

const workflow = [
  {
    step: "STEP 01",
    title: "Connect the repository",
    copy: "Install ShipSafer on GitHub and choose the projects that should be checked before merge.",
  },
  {
    step: "STEP 02",
    title: "Open the preview",
    copy: "Each pull request gets a live preview. ShipSafer runs page, API, and flow checks against that build.",
  },
  {
    step: "STEP 03",
    title: "Hold the merge",
    copy: "Failed checks stay visible on the pull request so a broken release does not reach users.",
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

export default function Hero() {
  return (
    <main className="ss-shell min-h-screen text-[#3d3b4f]" id="top">
      <section className="ss-hero-wash relative overflow-hidden px-5 pt-36 pb-0 md:pt-40" aria-labelledby="hero-title">
        <div className="relative mx-auto grid max-w-[1180px] gap-10 pb-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="ss-mono text-[12px] tracking-[0.14em] text-[#d1e5ff]/70 uppercase">fig 1. preview check agent</p>
            <h1 id="hero-title" className="ss-display mt-5 max-w-3xl text-[clamp(2.6rem,6vw,4.4rem)] leading-[0.98] text-[#d1e5ff]">
              The preview checker that catches real breaks
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-7 text-[#d1e5ff]/75">
              ShipSafer is built to surface the bugs that slip through pull request review.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href={installationUrl} target="_blank" rel="noopener noreferrer" className="ss-btn ss-btn-ghost">
                Connect GitHub
              </a>
              <Link href="/signup" className="ss-btn ss-btn-black">
                Get started
              </Link>
            </div>
            <p className="ss-mono mt-4 text-[12px] tracking-[0.08em] text-[#d1e5ff]/55 uppercase">
              Set up in 5 minutes • Preview checks on every PR
            </p>
          </div>

          <div className="border border-[rgba(209,229,255,0.18)] bg-[#343246] p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="ss-mono text-[11px] tracking-[0.1em] text-[#d1e5ff]/60 uppercase">acme/storefront · PR #184</p>
              <span className="ss-mono text-[11px] tracking-[0.1em] text-[#ffb4b4] uppercase">Merge held</span>
            </div>
            <ul className="mt-4 divide-y divide-[rgba(209,229,255,0.1)]">
              {[
                { label: "Checkout flow", result: "Failed on empty address", ok: false },
                { label: "API health", result: "Returned 503", ok: false },
                { label: "Visual diff", result: "Mobile layout drifted", ok: false },
                { label: "Auth redirect", result: "Session stayed intact", ok: true },
              ].map((item) => (
                <li key={item.label} className="flex items-start gap-3 py-3">
                  {item.ok ? (
                    <CheckCircle2 className="mt-0.5 text-[#28e99f]" size={16} />
                  ) : (
                    <XCircle className="mt-0.5 text-[#ffb4b4]" size={16} />
                  )}
                  <div>
                    <p className="text-sm font-medium text-[#d1e5ff]">{item.label}</p>
                    <p className="text-sm text-[#d1e5ff]/60">{item.result}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="relative h-28 border-t border-dashed border-[rgba(209,229,255,0.25)] md:h-36">
          <PixelField tone="slate" />
        </div>
      </section>

      <section className="border-b border-[rgba(61,59,79,0.12)] px-5 py-16" id="workflow" aria-labelledby="workflow-title">
        <div className="mx-auto max-w-[1180px]">
          <Reveal>
            <p className="ss-kicker">[ How it works ]</p>
            <h2 id="workflow-title" className="ss-display mt-3 text-[clamp(2rem,4vw,3.2rem)]">
              How it works
            </h2>
          </Reveal>
          <div className="ss-gridline mt-10 border border-[rgba(61,59,79,0.14)] p-6 md:p-8">
            <div className="grid gap-8 md:grid-cols-3">
              {workflow.map((item, index) => (
                <Reveal key={item.step} delay={index * 80}>
                  <article>
                    <p className="ss-mono text-[12px] tracking-[0.12em] text-[#5882ff]">{item.step}</p>
                    <h3 className="mt-3 text-xl font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#6b6980]">{item.copy}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-16" aria-labelledby="anatomy-title">
        <div className="mx-auto max-w-[1180px]">
          <div className="ss-hatch mb-10 h-10 border-y border-[rgba(61,59,79,0.12)]" />
          <Reveal>
            <p className="ss-kicker">[ Anatomy of a preview check ]</p>
            <h2 id="anatomy-title" className="ss-display mt-3 text-[clamp(2rem,4vw,3.2rem)] text-[#5882ff]">
              The anatomy of a ShipSafer PR check
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-px bg-[rgba(61,59,79,0.14)] md:grid-cols-2 xl:grid-cols-3">
            {anatomy.map((item, index) => (
              <Reveal key={item.title} delay={index * 50}>
                <article className="h-full bg-[#e9e9e9] p-6">
                  <p className="ss-mono text-[11px] tracking-[0.12em] text-[#6b6980] uppercase">0{index + 1}</p>
                  <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#6b6980]">{item.copy}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[rgba(61,59,79,0.12)]" id="examples" aria-labelledby="examples-title">
        <div className="relative overflow-hidden bg-[#c8f7df] px-5 py-16 text-center">
          <div className="absolute inset-0 opacity-80">
            <PixelField tone="mint" />
          </div>
          <div className="relative mx-auto max-w-4xl">
            <p className="ss-mono text-[12px] tracking-[0.14em] text-[#3d3b4f]/70 uppercase">preview.acme.dev/pr-184</p>
            <h2 id="examples-title" className="ss-display mt-3 text-[clamp(1.55rem,3.4vw,2.7rem)] leading-[1.05] md:whitespace-nowrap">
              HTTP 200. The checkout body was empty.
            </h2>
            <p className="mt-3 text-base text-[#3d3b4f]/75 md:text-lg">
              The preview answered, the payload failed, and the merge stayed blocked.
            </p>
            <div className="mx-auto mt-6 max-w-2xl border border-[rgba(61,59,79,0.16)] bg-[#f4f4f4]/90 px-4 py-3 text-left">
              <p className="ss-mono text-[12px] leading-6 text-[#3d3b4f]">
                GET&nbsp;&nbsp;/api/health&nbsp;&nbsp;&nbsp;200&nbsp;&nbsp;db: connection refused
                <br />
                POST /checkout&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;200&nbsp;&nbsp;address: empty
                <br />
                GET&nbsp;&nbsp;/reset?token=…&nbsp;200&nbsp;&nbsp;token: reusable
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[1180px] px-5 py-14">
          <Reveal>
            <p className="mx-auto max-w-2xl text-center text-[clamp(1.35rem,3vw,1.9rem)] leading-snug font-semibold">
              See the break before your users do.
            </p>
            <p className="mx-auto mt-3 max-w-xl text-center text-base text-[#6b6980]">
              Open the pull request, read what failed, and merge only when the preview is safe.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {featuredFindings.map((card, index) => (
              <Reveal key={card.repo} delay={index * 80}>
                <article className="ss-card flex h-full flex-col">
                  <div className="flex items-center justify-between gap-3 border-b border-[rgba(61,59,79,0.12)] px-4 py-3">
                    <p className="ss-mono text-[11px] tracking-[0.08em] text-[#6b6980] uppercase">{card.repo}</p>
                    <span className="ss-pill">{card.category}</span>
                  </div>
                  <div className="flex flex-1 flex-col px-4 py-4">
                    <p className="ss-mono text-[11px] text-[#28e99f]">shipsafer</p>
                    <h3 className="mt-2 text-lg font-semibold leading-6">{card.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-[#6b6980]">{card.detail}</p>
                  </div>
                  <div className="border-t border-[rgba(61,59,79,0.12)] bg-[#e4e4e4] px-4 py-3 text-center">
                    <span className="ss-mono text-[11px] tracking-[0.12em] uppercase">See finding →</span>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-16" id="features" aria-labelledby="live-title">
        <div className="mx-auto max-w-[1180px]">
          <Reveal>
            <p className="ss-kicker">[ Live findings ]</p>
            <h2 id="live-title" className="ss-display mt-3 text-[clamp(2rem,4vw,3.2rem)]">
              Catching breaks in real time
            </h2>
            <p className="mt-3 max-w-2xl text-[#6b6980]">
              Illustrative findings from preview checks, API health, and release gates.
            </p>
          </Reveal>
          <div className="mt-10">
            <HomeLiveFeed items={liveFindings} />
          </div>
        </div>
      </section>

      <section className="border-t border-[rgba(61,59,79,0.12)] px-5 py-16" aria-labelledby="faq-title">
        <div className="mx-auto max-w-[860px]">
          <Reveal>
            <p className="ss-kicker text-center">[ FAQ ]</p>
            <h2 id="faq-title" className="ss-display mt-3 text-center text-[clamp(2rem,4vw,3rem)]">
              Questions, answered.
            </h2>
          </Reveal>
          <div className="mt-8 divide-y divide-[rgba(61,59,79,0.12)] border border-[rgba(61,59,79,0.14)] bg-[#f4f4f4]">
            {faqs.map((item) => (
              <details key={item.q} className="px-5 py-4">
                <summary className="cursor-pointer font-medium">{item.q}</summary>
                <p className="mt-2 text-sm leading-6 text-[#6b6980]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="ss-hero-wash px-5 py-20 text-center" aria-labelledby="cta-title">
        <Reveal>
          <h2 id="cta-title" className="ss-display text-[clamp(2rem,4vw,3.2rem)] text-[#d1e5ff]">
            Catch bugs humans miss on the preview
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[#d1e5ff]/70">
            Connect GitHub and review preview failures before merge.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="ss-btn ss-btn-black">
              Start now
            </Link>
            <a href={installationUrl} target="_blank" rel="noopener noreferrer" className="ss-btn ss-btn-ghost">
              Connect GitHub
            </a>
          </div>
        </Reveal>
      </section>

      <footer className="border-t border-[rgba(61,59,79,0.12)] bg-[#e9e9e9]">
        <div className="mx-auto grid max-w-[1180px] gap-8 px-5 py-12 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <Link href="/" className="ss-wordmark text-[22px]">ShipSafer</Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-[#6b6980]">
              Catch broken flows, API failures, and regressions before they reach users.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <span className="ss-mono text-[11px] tracking-[0.12em] uppercase">Product</span>
            <a href="#examples" className="text-sm text-[#6b6980] hover:text-[#3d3b4f]">Examples</a>
            <a href="#features" className="text-sm text-[#6b6980] hover:text-[#3d3b4f]">Checks</a>
            <Link href="/signup" className="text-sm text-[#6b6980] hover:text-[#3d3b4f]">Sign up</Link>
          </div>
          <div className="flex flex-col gap-3">
            <span className="ss-mono text-[11px] tracking-[0.12em] uppercase">Account</span>
            <Link href="/login" className="text-sm text-[#6b6980] hover:text-[#3d3b4f]">Log in</Link>
            <a href={installationUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-[#6b6980] hover:text-[#3d3b4f]">
              Connect GitHub
            </a>
            <p className="text-sm text-[#6b6980]">© 2026 ShipSafer</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
