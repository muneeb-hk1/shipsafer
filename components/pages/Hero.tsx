import Link from "next/link";
import Logo from "@/components/shared/Logo";
import HomeLiveFeed from "@/components/pages/HomeLiveFeed";
import HeroStack from "@/components/pages/HeroStack";
import RequestLog from "@/components/pages/RequestLog";
import ReleaseReport from "@/components/pages/ReleaseReport";
import Reveal from "@/components/pages/Reveal";

const installationUrl = "https://github.com/apps/shipsaferauth/installations/new";

const existingTools = [
  { title: "GitHub", copy: "Code and collaboration" },
  { title: "Actions / Jenkins", copy: "CI/CD automation" },
  { title: "Vercel / AWS", copy: "Deployment" },
  { title: "Playwright", copy: "Browser testing" },
  { title: "Monitoring", copy: "Production reliability" },
];

const openQuestions = [
  "What could break because of a particular code change?",
  "Which existing features depend on the modified code?",
  "Which test scenarios are missing?",
  "Why did a deployment fail?",
  "Is a pull request safe enough to merge?",
  "Did the latest release introduce a regression?",
];

const workflow = [
  {
    title: "Developer opens a pull request",
    copy: "GitHub receives the proposed code changes.",
    tone: "bg-[#fff4ef]",
    preview: ["PR opened", "Proposed code changes", "GitHub receives the diff"],
  },
  {
    title: "Change analysis",
    copy: "ShipSafer examines the code diff and related application context.",
    tone: "bg-[#f4f7f4]",
    preview: ["PR description", "Changed files", "Application architecture"],
  },
  {
    title: "Impact analysis",
    copy: "Identifies potentially affected features, APIs, components and services.",
    tone: "bg-[#f6f4fb]",
    preview: ["Affected features", "API endpoints", "Dependent services"],
  },
  {
    title: "Test generation",
    copy: "Creates relevant test scenarios for the identified changes.",
    tone: "bg-[#fbf8ef]",
    preview: ["Relevant scenarios", "Browser tests", "API tests"],
  },
  {
    title: "Application verification",
    copy: "Executes tests against the preview deployment.",
    tone: "bg-[#f4f7fb]",
    preview: ["Preview deployment", "Browser behaviour", "API behaviour"],
  },
  {
    title: "Release intelligence report",
    copy: "Provides failure evidence, risk assessment and recommendations.",
    tone: "bg-[#fff4ef]",
    preview: ["Failure evidence", "Risk assessment", "Recommendations"],
  },
];

const comparison = [
  { capability: "Source code management", github: "Yes", cicd: "—", shipsafer: "Integrates" },
  { capability: "Pull request management", github: "Yes", cicd: "—", shipsafer: "Analyses PRs" },
  { capability: "Build automation", github: "Through Actions", cicd: "Yes", shipsafer: "Uses existing results" },
  { capability: "Automated deployment", github: "Through integrations", cicd: "Yes", shipsafer: "Verifies releases" },
  { capability: "Test execution", github: "Through Actions", cicd: "Yes", shipsafer: "Generates and executes relevant tests" },
  { capability: "Change impact analysis", github: "Limited, tool-dependent", cicd: "Requires additional tooling", shipsafer: "Core feature" },
  { capability: "Failure investigation", github: "Requires developer or additional tools", cicd: "Reports failures", shipsafer: "AI-assisted investigation" },
  { capability: "Release risk assessment", github: "Tool-dependent", cicd: "Based on configured rules", shipsafer: "Evidence-based assessment" },
  { capability: "Production regression analysis", github: "Through integrations", cicd: "Requires monitoring tools", shipsafer: "Connects changes to regressions" },
];

const features = [
  {
    title: "Change Intelligence",
    copy: "Reads the PR, diff, and app structure to see what changed.",
  },
  {
    title: "Impact Analysis",
    copy: "Finds affected features, APIs, and dependent services.",
  },
  {
    title: "Autonomous Testing",
    copy: "Creates and runs relevant browser and API tests.",
  },
  {
    title: "Root Cause Analysis",
    copy: "Uses failures, logs, and the diff to suggest likely causes.",
  },
  {
    title: "Release Risk Intelligence",
    copy: "Scores risk from tests, dependencies, and past failures.",
  },
  {
    title: "Production Intelligence",
    copy: "Links production errors to recent releases and regressions.",
  },
];

const productivity = [
  {
    title: "Reduces manual testing",
    copy: "Developers spend less time deciding which parts of the application need to be tested after each change.",
  },
  {
    title: "Reduces debugging time",
    copy: "Instead of receiving only a failed test message, developers receive relevant logs, screenshots, reproduction steps and likely causes.",
  },
  {
    title: "Improves code review",
    copy: "Reviewers can understand the broader functional impact of a pull request, not just its changed lines of code.",
  },
  {
    title: "Reduces context switching",
    copy: "ShipSafer can bring findings from GitHub, deployment platforms, testing tools and monitoring systems into a single PR report.",
  },
  {
    title: "Improves AI-generated code reliability",
    copy: "As developers increasingly use AI coding agents, ShipSafer could independently verify whether generated changes behave as intended and whether they introduce unintended side effects.",
  },
  {
    title: "Builds engineering knowledge",
    copy: "Over time, ShipSafer could maintain a map of application dependencies, critical user journeys, previous failures and release history, making future investigations more informed.",
  },
];

const audiences = [
  "Software engineers",
  "QA engineers",
  "DevOps engineers",
  "Engineering managers",
  "Startups without dedicated testing teams",
  "Development agencies managing multiple applications",
  "Teams building software using AI coding agents",
];

const liveFindings = [
  { category: "Passed", title: "Build completed on the preview deployment", repo: "lestow", number: "128", status: "Passed" as const },
  { category: "Passed", title: "Website publishing continued to work", repo: "lestow", number: "128", status: "Passed" as const },
  { category: "Passed", title: "Desktop preview rendered as expected", repo: "lestow", number: "128", status: "Passed" as const },
  { category: "Failed", title: "Mobile preview rendering failed after publishing changes", repo: "lestow", number: "128", status: "Failed" as const },
  { category: "Failed", title: "Published website navigation failed", repo: "lestow", number: "128", status: "Failed" as const },
  { category: "Impact", title: "Shared publishing state affected mobile preview", repo: "lestow", number: "128", status: "Review" as const },
];

const faqs = [
  {
    q: "What is ShipSafer?",
    a: "ShipSafer is an AI-powered engineering agent that understands software changes, investigates their potential impact, validates application behaviour, and helps developers make safer release decisions.",
  },
  {
    q: "Does ShipSafer replace GitHub or CI/CD?",
    a: "Rather than replacing GitHub or CI/CD pipelines, ShipSafer works on top of existing development infrastructure to provide an intelligent layer between code and production.",
  },
  {
    q: "How is ShipSafer different from GitHub Actions?",
    a: "GitHub Actions is a general-purpose automation platform capable of running custom build, testing and deployment workflows. ShipSafer's differentiation would not be its ability to execute commands. It would be its ability to decide what to investigate, what needs testing, and how to interpret the results.",
  },
  {
    q: "Where do findings show up?",
    a: "The agent can then publish its findings directly within the GitHub pull request, allowing developers to review the results without switching platforms.",
  },
];

const marqueeItems = [
  "Change Intelligence",
  "Impact Analysis",
  "Autonomous Testing",
  "Root Cause Analysis",
  "Release Risk Intelligence",
  "Production Intelligence",
];

export default function Hero() {
  return (
    <main className="ss-shell min-h-screen text-[#18181b]" id="top">
      <section className="relative overflow-hidden px-5 pt-28 pb-16 md:pt-32" aria-labelledby="hero-title">
        <div className="mx-auto grid max-w-[1080px] items-center gap-14 lg:grid-cols-[1fr_0.92fr]">
          <div className="max-w-xl">
            <h1 id="hero-title" className="ss-display mt-4 text-[clamp(2.3rem,4.4vw,3.4rem)] leading-[1.08]">
              ShipSafer — An AI Release Intelligence Agent
            </h1>
            <p className="mt-5 max-w-md text-[16px] leading-7 text-[#71717a]">
              Understands code changes, checks impact, and helps you ship safer.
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

      <section className="overflow-hidden border-y border-[rgba(24,24,27,0.08)] py-4" aria-label="Core capabilities">
        <div className="ss-marquee gap-10 pr-10">
          {[...marqueeItems, ...marqueeItems].map((item, index) => (
            <span key={`${item}-${index}`} className="ss-mono text-[10px] tracking-[0.12em] text-[#71717a] uppercase">
              {item}
            </span>
          ))}
        </div>
      </section>

      <section className="border-y border-[rgba(24,24,27,0.08)] px-5 py-10" aria-label="ShipSafer in numbers">
        <div className="mx-auto grid max-w-[1180px] gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { value: "6", label: "Core features" },
            { value: "Every PR", label: "Change analysis" },
            { value: "Preview", label: "Application verification" },
            { value: "Evidence", label: "Release risk" },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <p className="ss-display text-4xl">{item.value}</p>
              <p className="ss-mono mt-2 text-[11px] tracking-[0.12em] text-[#71717a] uppercase">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-5 py-20" id="problem" aria-labelledby="problem-title">
        <div className="mx-auto max-w-[1180px]">
          <Reveal>
            <h2 id="problem-title" className="ss-section-title mt-3 max-w-2xl">
              The problem ShipSafer solves
            </h2>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#71717a]">
              Modern developers already have access to powerful development tools. However, developers still need to manually understand what a change can break. ShipSafer aims to automate and simplify this engineering work.
            </p>
          </Reveal>
          <div className="mt-10 overflow-hidden rounded-[18px] border border-[rgba(24,24,27,0.1)] bg-white">
            <div className="grid md:grid-cols-5">
              {existingTools.map((item, index) => (
                <article
                  key={item.title}
                  className={`px-5 py-5 ${index < existingTools.length - 1 ? "border-b border-[rgba(24,24,27,0.08)] md:border-r md:border-b-0" : ""}`}
                >
                  <p className="ss-mono text-[11px] tracking-[0.12em] text-[#ff4017] uppercase">0{index + 1}</p>
                  <h3 className="mt-2 text-[15px] font-medium">{item.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#71717a]">{item.copy}</p>
                </article>
              ))}
            </div>
          </div>
          <Reveal>
            <p className="mt-12 text-lg font-medium">However, developers still need to manually understand:</p>
          </Reveal>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {openQuestions.map((question, index) => (
              <Reveal key={question} delay={index * 40}>
                <article className="flex items-start gap-3 rounded-[16px] border border-[rgba(24,24,27,0.1)] bg-[#fafafa] px-4 py-4">
                  <span className="ss-mono mt-0.5 text-[11px] text-[#ff4017]">0{index + 1}</span>
                  <p className="text-sm leading-6">{question}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[rgba(24,24,27,0.08)] px-5 py-20" id="workflow" aria-labelledby="workflow-title">
        <div className="mx-auto max-w-[1180px]">
          <Reveal>
            <h2 id="workflow-title" className="ss-section-title mt-3 max-w-2xl">
              How ShipSafer works
            </h2>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#71717a]">
              The agent can then publish its findings directly within the GitHub pull request, allowing developers to review the results without switching platforms.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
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
                    <p className="ss-mono text-[11px] tracking-[0.12em] text-[#ff4017] uppercase">0{index + 1}</p>
                    <h3 className="mt-2 text-xl font-medium">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#71717a]">{item.copy}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 py-20" id="compare" aria-labelledby="compare-title">
        <div className="mx-auto max-w-[1180px]">
          <Reveal>
            <h2 id="compare-title" className="ss-section-title mt-3 max-w-3xl">
              How ShipSafer differs from GitHub and CI/CD
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#71717a]">
              GitHub and CI/CD run the workflow. ShipSafer decides what to investigate, test, and how to read the results.
            </p>
          </Reveal>
          <Reveal>
            <div className="ss-table-wrap mt-10">
              <table className="ss-table">
                <thead>
                  <tr>
                    <th>Capability</th>
                    <th>GitHub</th>
                    <th>CI/CD</th>
                    <th>ShipSafer (proposed)</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.map((row) => (
                    <tr key={row.capability}>
                      <th scope="row">{row.capability}</th>
                      <td>{row.github}</td>
                      <td>{row.cicd}</td>
                      <td>{row.shipsafer}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-[rgba(24,24,27,0.08)] px-5 py-20" id="features" aria-labelledby="features-title">
        <div className="mx-auto max-w-[1180px]">
          <Reveal>
            <h2 id="features-title" className="ss-section-title mt-3">
              Core features of ShipSafer
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {features.map((item, index) => (
              <Reveal key={item.title} delay={index * 40}>
                <article className="h-full rounded-[18px] border border-[rgba(24,24,27,0.1)] bg-white p-6">
                  <p className="ss-mono text-[11px] tracking-[0.12em] text-[#ff4017] uppercase">0{index + 1}</p>
                  <h3 className="mt-3 text-[17px] font-medium text-[#18181b]">{item.title}</h3>
                  <p className="mt-2 text-[15px] leading-7 text-[#3f3f46]">{item.copy}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#fafafa] px-5 py-20" id="example" aria-labelledby="example-title">
        <div className="mx-auto max-w-[1080px]">
          <Reveal>
            <h2 id="example-title" className="ss-section-title">
              Real-world example using Lestow
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-[#71717a]">
              A publishing change passed CI, then broke mobile preview. ShipSafer reported the risk before merge.
            </p>
          </Reveal>
          <div className="mt-10 grid items-start gap-6 lg:grid-cols-2">
            <Reveal>
              <ReleaseReport />
            </Reveal>
            <Reveal delay={80}>
              <RequestLog />
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t border-[rgba(24,24,27,0.08)] px-5 py-20" aria-labelledby="live-title">
        <div className="mx-auto max-w-[1080px]">
          <Reveal>
            <h2 id="live-title" className="ss-section-title">
              PR #128 findings
            </h2>
            <p className="mt-3 max-w-xl text-[#71717a]">
              Illustrative report, not an actual Lestow test result.
            </p>
          </Reveal>
          <div className="mt-10">
            <HomeLiveFeed items={liveFindings} />
          </div>
        </div>
      </section>

      <section className="border-t border-[rgba(24,24,27,0.08)] px-5 py-20" id="productivity" aria-labelledby="productivity-title">
        <div className="mx-auto max-w-[1180px]">
          <Reveal>
            <h2 id="productivity-title" className="ss-section-title mt-3 max-w-3xl">
              How ShipSafer improves developer productivity
            </h2>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#71717a]">
              Its primary goal is to help engineering teams ship faster without compromising software reliability.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {productivity.map((item, index) => (
              <Reveal key={item.title} delay={index * 40}>
                <article className="h-full rounded-[18px] border border-[rgba(24,24,27,0.1)] bg-white p-6">
                  <p className="ss-mono text-[11px] tracking-[0.12em] text-[#ff4017] uppercase">0{index + 1}</p>
                  <h3 className="mt-3 text-[17px] font-medium text-[#18181b]">{item.title}</h3>
                  <p className="mt-2 text-[15px] leading-7 text-[#3f3f46]">{item.copy}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[rgba(24,24,27,0.08)] px-5 py-20" id="agent" aria-labelledby="agent-title">
        <div className="mx-auto max-w-[1180px]">
          <Reveal>
            <h2 id="agent-title" className="ss-section-title mt-3 max-w-2xl">
              What makes ShipSafer an agent?
            </h2>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-[#71717a]">
              A traditional automation workflow follows predefined instructions. An intelligent agent can examine available information, create an investigation plan, use tools, evaluate results and adjust its approach.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <Reveal>
              <article className="h-full rounded-[18px] border border-[rgba(24,24,27,0.1)] bg-white p-6">
                <p className="ss-mono text-[11px] tracking-[0.12em] text-[#71717a] uppercase">Traditional automation</p>
                <ol className="mt-5 space-y-3">
                  {["Receive trigger", "Execute predefined tests", "Return results"].map((step, index) => (
                    <li key={step} className="flex items-center gap-3 rounded-[12px] bg-[#f4f4f5] px-4 py-3 text-sm">
                      <span className="ss-mono text-[11px] text-[#71717a]">0{index + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
                <p className="ss-mono mt-5 text-[11px] tracking-[0.12em] text-[#71717a] uppercase">Rule-based execution</p>
              </article>
            </Reveal>
            <Reveal delay={80}>
              <article className="h-full rounded-[18px] border border-[rgba(255,64,23,0.2)] bg-[#fff8f6] p-6">
                <p className="ss-mono text-[11px] tracking-[0.12em] text-[#ff4017] uppercase">ShipSafer Agent</p>
                <ol className="mt-5 space-y-3">
                  {[
                    "Understand changes",
                    "Plan investigation",
                    "Select and execute tools",
                    "Evaluate evidence",
                    "Investigate further",
                    "Recommend actions",
                  ].map((step, index) => (
                    <li key={step} className="flex items-center gap-3 rounded-[12px] bg-white px-4 py-3 text-sm">
                      <span className="ss-mono text-[11px] text-[#ff4017]">0{index + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
                <p className="ss-mono mt-5 text-[11px] tracking-[0.12em] text-[#ff4017] uppercase">Context-aware execution</p>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="px-5 py-20" id="audience" aria-labelledby="audience-title">
        <div className="mx-auto max-w-[1180px]">
          <Reveal>
            <h2 id="audience-title" className="ss-section-title mt-3">
              Who would use ShipSafer?
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-x-10 gap-y-0 md:grid-cols-2">
            {audiences.map((item, index) => (
              <Reveal key={item} delay={index * 40}>
                <article className="flex items-center gap-4 border-b border-[rgba(24,24,27,0.08)] py-4">
                  <span className="ss-mono text-[11px] text-[#ff4017]">0{index + 1}</span>
                  <p className="text-[15px] font-medium text-[#18181b]">{item}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[rgba(24,24,27,0.08)] px-5 py-20" id="vision" aria-labelledby="vision-title">
        <div className="mx-auto max-w-[1180px]">
          <Reveal>
            <h2 id="vision-title" className="ss-section-title mt-3 max-w-2xl">
              Long-term product vision
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#71717a]">
              ShipSafer can grow from a PR testing agent into a release intelligence platform. First, it should prove it can find bugs that current workflows miss.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              { title: "GitHub", copy: "GitHub manages your code." },
              { title: "CI/CD", copy: "CI/CD automates your workflows." },
              { title: "ShipSafer", copy: "ShipSafer helps you understand the consequences of shipping a change." },
            ].map((item, index) => (
              <Reveal key={item.title} delay={index * 60}>
                <article className={`h-full rounded-[18px] border p-6 ${item.title === "ShipSafer" ? "border-[rgba(255,64,23,0.2)] bg-[#fff8f6]" : "border-[rgba(24,24,27,0.1)] bg-white"}`}>
                  <p className="ss-mono text-[11px] tracking-[0.12em] text-[#ff4017] uppercase">Product positioning</p>
                  <h3 className="mt-3 text-xl font-medium">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#71717a]">{item.copy}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <p className="mt-10 max-w-3xl text-lg leading-8 text-[#3f3f46]">
              The ultimate vision is not simply to automate software delivery, but to make software delivery more intelligent, reliable and productive.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-[rgba(24,24,27,0.08)] px-5 py-20" aria-labelledby="faq-title">
        <div className="mx-auto grid max-w-[1080px] gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <h2 id="faq-title" className="ss-section-title">
              Questions
            </h2>
            <p className="mt-3 max-w-sm text-[15px] leading-7 text-[#71717a]">
              Short answers about what ShipSafer does and how it works with GitHub and CI/CD.
            </p>
          </Reveal>
          <Reveal delay={60}>
            <div className="ss-faq">
              {faqs.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p className="text-sm leading-6 text-[#3f3f46]">{item.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-[#18181b] px-5 py-20 text-white" aria-labelledby="cta-title">
        <Reveal>
          <div className="mx-auto max-w-[1180px]">
            <h2 id="cta-title" className="ss-section-title">
              ShipSafer — An AI Release Intelligence Agent
            </h2>
            <p className="mt-4 max-w-xl text-white/65">
              Rather than replacing GitHub or CI/CD pipelines, ShipSafer works on top of existing development infrastructure to provide an intelligent layer between code and production.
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
            <Logo tone="dark" />
            <p className="mt-3 max-w-xs text-sm leading-6 text-white/60">
              ShipSafer — The intelligence layer between code and production.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <span className="ss-mono text-[11px] tracking-[0.12em] text-white/45 uppercase">Product</span>
            <a href="#workflow" className="text-sm text-white/75 hover:text-white">How it works</a>
            <a href="#features" className="text-sm text-white/75 hover:text-white">Features</a>
            <a href="#example" className="text-sm text-white/75 hover:text-white">Example</a>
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
