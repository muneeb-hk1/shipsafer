# ShipSafer

**Verify what users can actually do before you merge.**

ShipSafer is an early-stage developer tool being built to verify web application changes on pull-request previews. Its goal is to help teams find broken pages, APIs and user journeys, understand failures, and verify fixes before changes reach production.

The repository currently includes authentication, a GitHub repository and pull-request dashboard, and a basic API health checker. The complete automated verification workflow described below is under development.

## Why ShipSafer exists

A successful build tells you the application can build. A passing test suite tells you the assertions in that suite passed. A critical workflow can still break when the suite does not cover it.

For example, a shared session change might let a user sign in while preventing them from publishing a website. If the publishing journey is missing from the checks, the pipeline can pass while that feature fails for users.

ShipSafer's product goal is to answer:

> Does this change preserve the behavior our users depend on, and what evidence supports that result?

## Who it helps

| Who | Problem | Intended benefit |
|---|---|---|
| Solo developers and founders | Limited time to manually check important flows | Repeatable preview checks before merging |
| Small engineering teams | Reviewing code and reproducing failures takes time | One report connecting the PR, failed journey and reproduction evidence |
| QA engineers | Repeated regression checks consume investigation time | Automate configured journeys and investigate failures with traces |
| Teams using AI coding tools | Changes can affect behavior outside the edited file | Independently verify outcomes against acceptance criteria |
| Engineering leads | A green build may leave important coverage gaps | See verified behavior, failures and unresolved checks before release |
| Product users | Broken releases interrupt important tasks | Fewer escaped regressions as teams expand verified coverage |

These are intended outcomes. ShipSafer has not yet established measured reductions in bugs, cost or review time.

## Planned workflow

1. A developer opens or updates a GitHub pull request.
2. ShipSafer identifies the preview deployment for that exact commit.
3. It checks configured pages, APIs and important user journeys.
4. It collects failures with screenshots, traces, logs and reproduction steps.
5. Where a comparable baseline exists, it checks whether the failure also occurs on the base branch.
6. An AI assistant explains likely causes using the collected evidence.
7. A new commit triggers a fresh run to verify the fix.
8. A GitHub check reports the result so maintainers can require it before merging.

This workflow is a roadmap. Missing previews, unavailable test accounts and incomplete required checks should remain visible instead of being reported as passes.

## Why choose ShipSafer alongside GitHub and CI/CD?

ShipSafer's proposed advantage is a focused verification workflow: connect a change to a running preview, exercise important behavior, explain what failed and verify the correction in one place.

GitHub remains the place to collaborate on code. CI/CD remains the automation that builds, tests and delivers it. CI/CD is a practice and a category of tooling; ShipSafer is intended to add a specialized verification layer to that workflow.

### Comparison with other tools

The ShipSafer column describes intended differentiation. Features listed as planned below are still under development.

| Tool or category | Existing strength | ShipSafer's intended additional value |
|---|---|---|
| [GitHub pull requests](https://docs.github.com/en/pull-requests/get-started/about-pull-requests) | Proposing, reviewing and merging code changes | Connect review decisions to evidence from running the matching preview |
| [GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions), and CI/CD tools such as Jenkins or GitLab CI/CD | Automating configured build, test and deployment jobs | Package preview verification, failure investigation and retesting into a focused workflow |
| [Playwright](https://playwright.dev/docs/ci-intro) and browser-test suites | Running authored browser tests in CI with reports and traces | Coordinate preview selection, affected journeys and PR-level findings around browser execution |
| [SonarQube Cloud](https://docs.sonarsource.com/sonarqube-cloud/standards/quality-gates) | Applying quality gates to code-analysis results | Add runtime evidence about configured pages, APIs and business workflows |
| [Snyk Code](https://docs.snyk.io/scan-fix-and-prevent/scan-with-snyk/snyk-code) and [Snyk Open Source](https://docs.snyk.io/scan-fix-and-prevent/scan-with-snyk/snyk-open-source) | Finding source-code vulnerabilities and dependency security or license risks | Add functional verification of application behavior alongside security checks |

GitHub Actions can already run comprehensive browser and API tests, and Playwright already provides detailed traces. Teams with mature suites can build much of this workflow themselves. ShipSafer's opportunity is to reduce setup and investigation work and make coverage gaps easier to see.

### Where ShipSafer aims to be a better fit

- **Preview verification:** Keep the exact PR commit, deployed preview and observed result connected.
- **User-journey context:** Report which task broke, with its expected and observed behavior.
- **Reproducible findings:** Put the failed action, request, screenshot and trace alongside the report.
- **Change-aware checks:** Identify indirectly affected behavior and missing scenarios as change analysis develops.
- **Verified fixes:** Replay the original failing scenario after a correction.
- **Clear coverage:** Distinguish passed, failed, skipped, blocked and inconclusive checks.

These are product goals. Calling ShipSafer universally better than established tools would require a working product and evidence comparing detection quality, false alarms, execution time and setup effort.

## Current implementation status

Based on a source review on 30 December 2026. Existing code does not imply that every integration has been validated against live services.

| Area | Status | What exists today |
|---|---|---|
| Accounts | Implemented | Email/password signup and login, plus password-reset handling |
| OAuth | Configured; integration incomplete | Google and GitHub providers exist; app user IDs are currently populated only for credentials login |
| GitHub dashboard | Partial | Repository and selected-repository PR readers exist; repository listing requires a saved user GitHub connection, and connection onboarding is incomplete |
| GitHub webhook | Partial | Receives and logs events; signature verification and run scheduling are pending |
| API health checker | Basic | Requests three hard-coded paths and reports HTTP status, response time and success; response-body and business-rule validation are pending |
| Check orchestration | Incomplete | Calls preview lookup and page-check routes that are absent, uses localhost URLs and omits API-check results from its response |
| Browser checks and evidence | Planned | Page discovery, functional tests, screenshots, traces and baseline comparisons |
| AI investigation | Planned | Change analysis, failure explanations, suggested fixes and fix verification |
| Merge protection | Planned | Publish checks for the current commit and support required-check rules |

The current check runner cannot provide the planned end-to-end PR verification flow. See the [feature roadmap](ShipSafer-Features.md) for the detailed implementation plan.

## Roadmap

1. **Core verification:** Complete GitHub onboarding, verified webhooks, preview detection, page and API checks, evidence collection and GitHub check reporting.
2. **Change analysis and AI investigation:** Map affected behavior, identify missing tests, investigate failures and verify proposed fixes.
3. **Advanced quality checks:** Add visual, responsive, cross-browser, accessibility, performance and API contract checks.
4. **Release intelligence:** Connect release history and confirmed incidents to future verification priorities.

The first milestone is a complete demonstration: a PR introduces a reproducible failure, ShipSafer reports it on the correct commit, and a corrected commit receives a fresh passing result.

## Technology

- Next.js 16 App Router, React 19 and TypeScript
- Tailwind CSS 4 and reusable UI components
- NextAuth v4 for authentication
- PostgreSQL with Prisma ORM 7
- Octokit for GitHub API access
- Resend for password-reset email

Browser automation and AI investigation are planned additions; the current dependencies do not include a browser-test runner or an AI SDK.

## Local development

Install dependencies using a Node.js version compatible with the installed Next.js release:

```sh
npm install
```

Provide a PostgreSQL database and server-side environment configuration. Prisma CLI reads `.env` through `dotenv/config`; Next.js also supports `.env.local`. If database settings are only in `.env.local`, make sure `DATABASE_URL` is also available to Prisma CLI commands.

| Environment variables | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection |
| `AUTH_SECRET`, `NEXTAUTH_URL` | Authentication secret and application URL; use `http://localhost:3000` locally |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Google OAuth provider configuration |
| `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` | GitHub OAuth provider configuration |
| `GITHUB_APP_ID`, `GITHUB_PRIVATE_KEY`, `GITHUB_INSTALLATION_ID` | GitHub App installation access used by routes calling the installation client |
| `GITHUB_TOKEN_ENCRYPTION_KEY` | Key required by user-token storage helpers; see `lib/token-encryption.ts` for the required format |
| `RESEND_API_KEY`, `EMAIL_FROM`, `APP_URL` | Password-reset email delivery and link origin |

Environment variables alone do not complete the pending GitHub connection flow. See [password-reset setup](docs/password-reset.md) for email configuration and verification.

Apply the included migrations to your development database, then start the app:

```sh
npx prisma migrate deploy
npm run dev
```

Open [localhost:3000](http://localhost:3000). The development and build scripts generate Prisma Client automatically.

```sh
npm run lint
npm run build
npm start
```

`npm start` serves an existing production build. These commands run the application and its configured checks; they do not implement the planned preview-testing workflow.

## Deploy on Vercel

Set `GITHUB_APP_ID`, `GITHUB_PRIVATE_KEY`, and `GITHUB_INSTALLATION_ID` in the
Vercel project's Environment Variables for each environment using the GitHub App
integration, then redeploy. Use the App ID, the downloaded PEM private key, and
the installation ID for the repositories the app can access. The private key
supports both actual line breaks and literal `\n` separators. Keep these values
server-only; do not prefix them with `NEXT_PUBLIC_`.

GitHub credentials are checked when a GitHub API route is requested. Builds can
complete without them, but GitHub App requests require all three settings.

The `allowScripts` entries in `package.json` approve the installed Prisma and
resolver setup scripts for npm versions that enforce install-script approval.
Review these entries when upgrading those packages.

The current Next.js React, import, and accessibility ESLint plugins require
ESLint 9. Keep that compatible version until those plugins support ESLint 10;
the ESLint deprecation warning does not fail the build.

If Vercel logs `Unknown env config "cache-dir"`, check the project's Vercel
environment variables for `NPM_CONFIG_CACHE_DIR` (case-insensitive). Remove that
deprecated setting or use `NPM_CONFIG_CACHE` for an npm cache path. This
repository does not set `cache-dir`; a value injected by Vercel's build tooling
must be corrected there.

## Project documentation

- [Architecture and codebase guide](ARCHITECHTURE.md)
- [Detailed feature roadmap](ShipSafer-Features.md)
- [Password-reset setup](docs/password-reset.md)
