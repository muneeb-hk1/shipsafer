import Link from "next/link";
import type { SVGProps } from "react";
import { Activity, Check, ChevronDown, CircleDot, FolderGit2, GitBranch, GitPullRequest, Globe2, LayoutGrid, LockKeyhole, ShieldCheck } from "lucide-react";

const installationUrl = "https://github.com/apps/shipsaferauth/installations/new";

function Github({ size = 18, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.4-1.22.71-1.5-2.5-.29-5.13-1.25-5.13-5.57 0-1.23.44-2.24 1.16-3.03-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.16a10.8 10.8 0 0 1 5.63 0c2.15-1.46 3.09-1.16 3.09-1.16.61 1.55.23 2.7.11 2.98.72.79 1.16 1.8 1.16 3.03 0 4.33-2.63 5.28-5.14 5.56.4.35.76 1.03.76 2.08v3.1c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z" /></svg>;
}

function ConnectGitHub() {
  return (
    <a className="inline-flex min-h-[46px] items-center justify-center gap-[9px] rounded-full px-[23px] py-[11px] text-[15px] leading-normal no-underline transition-[background,transform] duration-200 hover:-translate-y-px motion-reduce:transition-none max-[700px]:min-h-[45px] max-[700px]:px-5 max-[700px]:py-2.5 max-[700px]:text-sm bg-[#242424] text-white hover:bg-[#454545]" href={installationUrl} target="_blank" rel="noopener noreferrer">
      <Github size={18} aria-hidden="true" />Connect GitHub
    </a>
  );
}

function RepositoryPreview() {
  return (
    <figure className="m-0 overflow-hidden rounded-t-xl border border-b-0 border-[#dcdcdc] bg-white text-left shadow-[0_12px_50px_#0000000d]" aria-label="Illustrative ShipSafer repository dashboard">
      <div className="flex h-[42px] items-center justify-between gap-3 border-b border-[#eaeaea] bg-[#fcfcfc] px-4 text-xs text-[#858585] [&>span]:flex [&>span]:items-center [&>span]:gap-1.5 max-[700px]:h-[34px] max-[700px]:px-2.5 max-[700px]:text-[9px]">
        <span className="[&>i]:size-2 [&>i]:rounded-full [&>i]:bg-[#dedede] max-[700px]:[&>i]:size-1.5" aria-hidden="true"><i /><i /><i /></span>
        <span><LockKeyhole size={12} aria-hidden="true" /> shipsafer / workspace</span>
        <span className="text-[11px] max-[700px]:hidden!">Example workspace</span>
      </div>
      <div className="grid min-h-[385px] grid-cols-[190px_minmax(0,1fr)] max-[1000px]:grid-cols-[155px_minmax(0,1fr)] max-[700px]:block max-[700px]:min-h-0">
        <div className="flex flex-col gap-2 border-r border-[#ededed] bg-[#fafafa] px-3.5 pt-[25px] pb-4 max-[700px]:hidden" aria-hidden="true">
          <div className="flex items-center gap-2 px-2 text-[17px] font-semibold tracking-[-.7px]"><ShieldCheck size={23} /> ShipSafer</div>
          <span className="px-2.5 pt-[27px] pb-[5px] text-[10px] tracking-[.08em] text-[#939393]">WORKSPACE</span>
          <div className="flex items-center gap-[9px] rounded-[7px] bg-[#eaeaea] p-2.5 text-xs"><LayoutGrid size={16} /> Overview</div>
          <div className="flex items-center gap-[9px] rounded-[7px] p-2.5 text-xs text-[#777]"><Activity size={16} /> Recent activity</div>
          <div className="mt-auto flex items-center gap-2 pt-10 text-[11px] text-[#666] [&>span]:grid [&>span]:size-[25px] [&>span]:place-items-center [&>span]:rounded-full [&>span]:border [&>span]:border-[#e0e0e0] [&>span]:text-[10px] [&>svg]:ml-auto"><span>Y</span> Your workspace <ChevronDown size={14} /></div>
        </div>
        <div className="min-w-0 px-[27px] pt-[29px] pb-5 max-[1000px]:px-[18px] max-[1000px]:pt-[25px] max-[1000px]:pb-[18px] max-[700px]:px-3.5 max-[700px]:pt-[23px] max-[700px]:pb-[19px]">
          <div className="flex items-center justify-between gap-2.5 [&_h2]:mt-0 [&_h2]:mb-[5px] [&_h2]:text-[19px] [&_h2]:font-medium [&_h2]:tracking-[-.7px] [&_p]:m-0 [&_p]:text-[11px] [&_p]:text-[#8c8c8c] max-[700px]:[&_h2]:text-base max-[700px]:[&_p]:max-w-[180px] max-[700px]:[&_p]:text-[9px] max-[700px]:[&_p]:leading-normal"><div><h2>Repository overview</h2><p>A little clarity before your next big release.</p></div><span className="flex items-center gap-1.5 rounded-md border border-[#e5e5e5] px-[9px] py-1.5 text-[10px] max-[700px]:p-[5px] max-[700px]:text-[0px]"><Github size={15} /> Connected</span></div>
          <div className="my-6 grid grid-cols-4 gap-2.5 max-[1000px]:gap-1.5 max-[700px]:my-[17px] max-[700px]:grid-cols-2 max-[700px]:gap-[7px]">
            {[
              { label: "Repositories", value: "06", icon: FolderGit2 },
              { label: "Open pull requests", value: "12", icon: GitPullRequest },
              { label: "Public repositories", value: "02", icon: Globe2 },
              { label: "Private repositories", value: "04", icon: LockKeyhole },
            ].map(({ label, value, icon: Icon }) => (
              <div className="rounded-lg border border-[#eaeaea] px-[11px] pt-[13px] pb-2.5 [&>span]:flex [&>span]:items-center [&>span]:gap-[5px] [&>span]:text-[9px] [&>span]:whitespace-nowrap [&>span]:text-[#777] [&>span_svg]:shrink-0 [&_strong]:mt-2.5 [&_strong]:block [&_strong]:text-[27px] [&_strong]:font-medium [&_strong]:tracking-[-1px] max-[1000px]:px-[7px] max-[1000px]:py-2.5 max-[1000px]:[&>span]:gap-1 max-[1000px]:[&>span]:text-[8px] max-[1000px]:[&>span_svg]:w-3 max-[700px]:px-2.5 max-[700px]:py-[9px] max-[700px]:[&>span]:text-[9px] max-[700px]:[&_strong]:mt-1 max-[700px]:[&_strong]:text-[22px]" key={label}><span><Icon size={15} />{label}</span><strong>{value}</strong></div>
            ))}
          </div>
          <div className="mb-3 flex items-center justify-between gap-2.5 text-[11px] [&>span:first-child]:flex [&>span:first-child]:items-center [&>span:first-child]:gap-[7px] [&>span:last-child]:text-[10px] [&>span:last-child]:text-[#929292] max-[700px]:text-[9px] max-[700px]:[&>span:last-child]:hidden"><span><FolderGit2 size={17} /> acme / storefront <ChevronDown size={14} /></span><span>Open pull requests</span></div>
          <div className="rounded-lg border border-[#eaeaea]">
            {[
              { title: "Improve the checkout experience", branch: "feat/checkout", number: "128", time: "2 hours ago" },
              { title: "Update account settings", branch: "feat/settings", number: "127", time: "4 hours ago" },
              { title: "Fix mobile navigation", branch: "fix/mobile-nav", number: "126", time: "6 hours ago" },
            ].map((pull) => (
              <div className="flex items-center gap-[11px] px-3 py-3.5 [&+div]:border-t [&+div]:border-[#efefef] [&>div]:min-w-0 [&_strong]:block [&_strong]:text-[11px] [&_strong]:font-medium [&>div>span]:mt-1 [&>div>span]:flex [&>div>span]:items-center [&>div>span]:gap-[5px] [&>div>span]:text-[9px] [&>div>span]:text-[#999] max-[700px]:gap-[7px] max-[700px]:px-2 max-[700px]:py-3 max-[700px]:[&_strong]:text-[9px] max-[700px]:[&>div>span]:text-[8px]" key={pull.number}>
                <GitPullRequest size={19} className="shrink-0 text-[#50936b] max-[700px]:w-[15px]" aria-hidden="true" />
                <div><strong>{pull.title}</strong><span>#{pull.number} <GitBranch size={12} aria-hidden="true" /> {pull.branch}</span></div>
                <span className="ml-auto text-[9px] whitespace-nowrap text-[#999] max-[1000px]:hidden">{pull.time}</span><span className="rounded-[20px] bg-[#edf5ef] px-[7px] py-[3px] text-[9px] text-[#4f7d5e] max-[1000px]:ml-auto max-[700px]:px-[5px] max-[700px]:py-0.5 max-[700px]:text-[8px]">Open</span>
              </div>
            ))}
          </div>
          <div className="mt-[17px] flex items-center justify-center gap-1.5 text-[10px] text-[#929292] max-[700px]:text-[8px]"><Check size={14} aria-hidden="true" /> Your repositories. Your pull requests. One place.</div>
        </div>
      </div>
    </figure>
  );
}

export default function Hero() {
  return (
    <main className="bg-white font-[family-name:var(--font-geist-sans),Arial,sans-serif] font-normal text-[#202020] antialiased [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-solid [&_a:focus-visible]:outline-[#252525] [&_a:focus-visible]:outline-offset-[5px] [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-solid [&_button:focus-visible]:outline-[#252525] [&_button:focus-visible]:outline-offset-[5px] [&_section[id]]:scroll-mt-[100px]" id="top">
      <section className="mx-auto max-w-[1280px] px-6 pt-[150px] pb-[100px] min-[1500px]:pt-[172px] max-[700px]:px-[18px] max-[700px]:pt-[124px] max-[700px]:pb-[65px]" aria-labelledby="hero-title">
        <div className="text-center [&>h1]:m-0 [&>h1]:text-[clamp(3rem,5.3vw,4.5rem)] [&>h1]:font-medium [&>h1]:leading-[1.08] [&>h1]:tracking-[-.065em] max-[700px]:[&>h1]:text-[clamp(2.8rem,10vw,4rem)] [&>p]:mx-auto [&>p]:mt-[23px] [&>p]:mb-[26px] [&>p]:text-[19px] [&>p]:leading-[1.6] [&>p]:tracking-[-.025em] [&>p]:text-[#636363] max-[700px]:[&>p]:mt-[22px] max-[700px]:[&>p]:mb-[25px] max-[700px]:[&>p]:max-w-[360px] max-[700px]:[&>p]:text-base max-[700px]:[&>p]:leading-[1.7]">
          <span className="mb-[22px] inline-flex items-center gap-2 text-sm text-[#626262] max-[700px]:mb-5 max-[700px]:text-xs"><ShieldCheck size={15} aria-hidden="true" /> A little more confidence. Every push.</span>
          <h1 id="hero-title">Meet ShipSafer.</h1>
          <p>Your next push to production, with peace of mind.<br className="max-[700px]:hidden" /> Catch broken flows, API failures, and performance<br className="max-[700px]:hidden" /> regressions before they reach your users.</p>
          <div className="flex flex-wrap items-center justify-center gap-2.5"><ConnectGitHub /><Link href="/login" className="inline-flex min-h-[46px] items-center justify-center gap-[9px] rounded-full px-[23px] py-[11px] text-[15px] leading-normal no-underline transition-[background,transform] duration-200 hover:-translate-y-px motion-reduce:transition-none max-[700px]:min-h-[45px] max-[700px]:px-5 max-[700px]:py-2.5 max-[700px]:text-sm bg-[#f0f0f0] text-[#282828] hover:bg-[#e5e5e5]">Get started</Link></div>
        </div>
        <div className="mt-16 overflow-hidden rounded-[25px] border border-[#e9e9e9] bg-[radial-gradient(ellipse_at_50%_0,#f4f4f4,#e9eaeb)] px-[65px] pt-[62px] min-[1500px]:mt-[76px] max-[1000px]:px-[30px] max-[1000px]:pt-[35px] max-[700px]:mt-[43px] max-[700px]:rounded-[17px] max-[700px]:px-[18px] max-[700px]:pt-6"><RepositoryPreview /></div>
      </section>
      <section className="mx-auto grid max-w-[1120px] grid-cols-2 gap-[90px] px-6 pt-[26px] pb-[100px] [&_h2]:m-0 [&_h2]:text-[clamp(2rem,3.7vw,3rem)] [&_h2]:font-[450] [&_h2]:leading-[1.13] [&_h2]:tracking-[-.055em] [&_p]:mt-0 [&_p]:mb-[15px] [&_p]:text-[17px] [&_p]:leading-[1.7] [&_p]:tracking-[-.02em] [&_p]:text-[#666] max-[1000px]:gap-[45px] max-[700px]:grid-cols-1 max-[700px]:gap-6 max-[700px]:pt-3 max-[700px]:pb-[50px] max-[700px]:[&_h2]:text-[36px] max-[700px]:[&_p]:text-base" id="workflow" aria-labelledby="statement-title">
        <h2 id="statement-title">Build freely.<br />Ship with confidence.</h2>
        <div><p>Great releases start with a clear view of what’s changing. Bring your GitHub repositories and open pull requests into one workspace.</p><p>Less jumping between tabs. More focus on the code that matters.</p></div>
      </section>
      <section className="mx-auto max-w-[1120px] px-6 pt-[50px] pb-[110px] max-[700px]:px-[18px] max-[700px]:pt-[35px] max-[700px]:pb-[65px]" id="features" aria-labelledby="features-title">
        <div className="mb-11 text-center [&_h2]:mb-[15px] [&_h2]:text-[clamp(1.9rem,3.2vw,2.6rem)] [&_h2]:font-[450] [&_h2]:leading-[1.2] [&_h2]:tracking-[-.05em] [&_p]:text-[17px] [&_p]:leading-[1.6] [&_p]:text-[#6b6b6b] max-[700px]:mb-[30px] max-[700px]:[&_p]:mx-auto max-[700px]:[&_p]:my-0 max-[700px]:[&_p]:max-w-[280px] max-[700px]:[&_p]:text-base"><h2 id="features-title">Your workflow. A clearer view.</h2><p>Keep your projects close and your next release in sight.</p></div>
        <div className="grid grid-cols-2 gap-6 max-[700px]:grid-cols-1 max-[700px]:gap-[18px]">
          <article className="overflow-hidden rounded-[22px] bg-[#f5f5f5] px-8 pt-8 [&_h3]:mt-0 [&_h3]:mb-2.5 [&_h3]:text-[21px] [&_h3]:font-[450] [&_h3]:tracking-[-.04em] [&>p]:m-0 [&>p]:max-w-[390px] [&>p]:text-base [&>p]:leading-[1.65] [&>p]:text-[#707070] max-[700px]:rounded-[18px] max-[700px]:px-[23px] max-[700px]:pt-[25px] max-[700px]:[&_h3]:text-xl">
            <h3>All your repositories, together</h3><p>Connect GitHub and find your public and private projects in one place.</p>
            <div className="mt-[35px] -mb-3 min-h-[220px] rounded-t-xl border border-[#e7e7e7] bg-white p-[21px] shadow-[0_6px_25px_#00000006] max-[700px]:mt-7 max-[700px]:p-[17px]" aria-label="Example repository list">
              <div className="flex items-center gap-2 pb-[15px] text-sm [&>span]:ml-auto [&>span]:text-xs [&>span]:text-[#999]"><Github size={19} /> Your repositories <span>Example</span></div>
              {[{ name: "storefront", icon: Globe2, branch: "TypeScript" }, { name: "api-service", icon: LockKeyhole, branch: "TypeScript" }, { name: "design-system", icon: Globe2, branch: "CSS" }].map(({ name, icon: Icon, branch }) => (
                <div className="flex items-center gap-2.5 border-t border-[#eee] py-[15px] text-xs text-[#777] [&_strong]:font-medium [&_strong]:text-[#3d3d3d] [&>span]:ml-auto [&>span]:text-[11px] max-[700px]:gap-[7px] max-[700px]:[&>span]:text-[10px]" key={name}><FolderGit2 size={18} /><strong>{name}</strong><span>{branch}</span><Icon size={14} /></div>
              ))}
            </div>
          </article>
          <article className="overflow-hidden rounded-[22px] bg-[#f5f5f5] px-8 pt-8 [&_h3]:mt-0 [&_h3]:mb-2.5 [&_h3]:text-[21px] [&_h3]:font-[450] [&_h3]:tracking-[-.04em] [&>p]:m-0 [&>p]:max-w-[390px] [&>p]:text-base [&>p]:leading-[1.65] [&>p]:text-[#707070] max-[700px]:rounded-[18px] max-[700px]:px-[23px] max-[700px]:pt-[25px] max-[700px]:[&_h3]:text-xl">
            <h3>Stay close to every pull request</h3><p>Pick a repository and see its open pull requests, with automatic refreshes as you work.</p>
            <div className="mt-[35px] -mb-3 min-h-[220px] rounded-t-xl border border-[#e7e7e7] bg-white p-[21px] shadow-[0_6px_25px_#00000006] max-[700px]:mt-7 max-[700px]:p-[17px] [&_h4]:mt-3.5 [&_h4]:mb-[17px] [&_h4]:text-base [&_h4]:font-medium [&_h4]:tracking-[-.025em] max-[700px]:[&_h4]:text-sm">
              <div className="flex items-center gap-2 pb-[15px] text-sm [&>span]:ml-auto [&>span]:text-xs [&>span]:text-[#999]"><GitPullRequest size={19} /> Pull request <span>Example</span></div>
              <h4>Improve the checkout experience</h4>
              <div className="flex items-center gap-2.5 [&>span]:inline-flex [&>span]:items-center [&>span]:gap-[5px] [&>span]:rounded-[5px] [&>span]:bg-[#f4f4f4] [&>span]:px-2 [&>span]:py-[5px] [&>span]:font-[family-name:var(--font-geist-mono),monospace] [&>span]:text-[11px] [&>span]:text-[#777]"><span><GitBranch size={13} /> feat/checkout</span><span>main</span></div>
              <div className="mt-7 flex items-center justify-between border-t border-[#eee] pt-3.5 text-[11px] text-[#999] [&>span:first-child]:flex [&>span:first-child]:items-center [&>span:first-child]:gap-[5px] [&>span:first-child]:text-[#508061]"><span><CircleDot size={15} /> Open</span><span>#128 in storefront</span></div>
            </div>
          </article>
        </div>
      </section>
      <section className="border-t border-[#ededed] px-6 pt-[98px] pb-[104px] text-center [&>svg]:mx-auto [&>svg]:mb-[25px] [&_h2]:mb-[15px] [&_h2]:text-[clamp(1.9rem,3.2vw,2.6rem)] [&_h2]:font-[450] [&_h2]:leading-[1.2] [&_h2]:tracking-[-.05em] [&_p]:mb-[25px] [&_p]:text-[17px] [&_p]:leading-[1.6] [&_p]:text-[#6b6b6b] max-[700px]:px-[22px] max-[700px]:py-[65px] max-[700px]:[&_h2]:mx-auto max-[700px]:[&_h2]:max-w-[320px]" aria-labelledby="cta-title">
        <ShieldCheck size={42} strokeWidth={1.4} aria-hidden="true" />
        <h2 id="cta-title">Make your next push a safer one.</h2><p>Bring your GitHub workflow into ShipSafer.</p>
        <div className="flex flex-wrap items-center justify-center gap-2.5"><ConnectGitHub /><Link href="/login" className="inline-flex min-h-[46px] items-center justify-center gap-[9px] rounded-full px-[23px] py-[11px] text-[15px] leading-normal no-underline transition-[background,transform] duration-200 hover:-translate-y-px motion-reduce:transition-none max-[700px]:min-h-[45px] max-[700px]:px-5 max-[700px]:py-2.5 max-[700px]:text-sm bg-[#f0f0f0] text-[#282828] hover:bg-[#e5e5e5]">Get started</Link></div>
      </section>
      <footer className="mx-auto flex max-w-[1232px] items-center gap-[25px] border-t border-[#ededed] px-6 py-[30px] text-sm [&_p]:m-0 [&_p]:text-[#888] [&>a:last-child]:ml-auto [&_a:hover]:text-[#777] max-[700px]:mx-[18px] max-[700px]:flex-wrap max-[700px]:gap-[15px] max-[700px]:px-[5px] max-[700px]:py-[25px] max-[700px]:[&_p]:order-3 max-[700px]:[&_p]:basis-full max-[700px]:[&_p]:text-xs"><Link href="/" className="flex items-center gap-2 text-lg font-[550] tracking-[-.7px]"><ShieldCheck size={22} aria-hidden="true" /> ShipSafer</Link><p>Built for the confidence to ship.</p><Link href="/login">Get started</Link></footer>
    </main>
  );
}
