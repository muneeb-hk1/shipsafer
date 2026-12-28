# ShipSafer Architecture

This file is a reading guide for the current ShipSafer codebase. It explains what the product does, how a request moves, how files connect, and what each remaining project file is for.

ShipSafer is one Next.js application. The landing page, login, dashboard, API routes, authentication, database access, GitHub calls, and password-reset email all live in this repo and run as one Node.js process.

The product goal: a developer signs in, connects GitHub, sees repositories and pull requests, and later runs automated checks on a pull-request preview before merge. Accounts, the dashboard, repository listing, pull-request listing, password reset, and a partial check runner exist in code. Several later testing features are still incomplete.

---

## 1. Big picture

```text
                         ┌─────────────────────────────────────┐
                         │              Browser                │
                         │  landing, login, signup, dashboard  │
                         └─────────────────┬───────────────────┘
                                           │
                                           ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                         Next.js 16 App Router                            │
│                                                                          │
│  Pages (app/)  ──►  React components  ──►  fetch("/api/...")             │
│                                                                          │
│  Route handlers (app/api/)                                               │
│       │                                                                  │
│       ├── auth.ts + NextAuth     JWT cookie session                      │
│       ├── lib/prisma.ts          Prisma ──► PostgreSQL                   │
│       ├── lib/github-user.ts     user GitHub token ──► GitHub API        │
│       ├── lib/github.ts          GitHub App install ──► GitHub API       │
│       └── lib/password-reset.ts  Resend ──► email                        │
└──────────────────────────────────────────────────────────────────────────┘
                                           ▲
                                           │
                         GitHub webhook POST /api/webhooks/github
```

There is no separate backend server. A page is a React file under `app/`. An API endpoint is a `route.ts` file under `app/api/`. Shared server helpers live in `lib/`. The database schema lives in `prisma/`.

---

## 2. Technology stack

| Layer | What is used | Role in ShipSafer |
| --- | --- | --- |
| App framework | Next.js 16 App Router, React 19, TypeScript | Pages, layouts, and API routes in one project |
| Styling | Tailwind CSS 4, `app/globals.css`, shadcn/ui, Base UI | Visual system and form controls |
| Fonts | Inter and DM Mono | Body text, headings, and mono labels |
| Icons | Lucide, plus the ShipSafer SVG mark | Dashboard icons and the product logo |
| Auth | NextAuth.js 4, bcryptjs | Login, OAuth, JWT session cookie |
| Database | PostgreSQL | Users and GitHub connection rows |
| ORM | Prisma 7, `@prisma/adapter-pg`, `pg` | Schema, migrations, typed queries |
| GitHub | Octokit | Repository, pull request, and commit reads |
| Email | Resend | Password-reset messages |
| Runtime secrets | Environment variables | Database URL, auth secrets, GitHub keys, email keys |

`package.json` scripts:

- `npm run dev` runs `prisma generate`, then starts Next.js on port 3009.
- `npm run build` runs `prisma generate`, then `next build`.
- `npm start` serves the production build.
- `npm run lint` runs ESLint.

`allowScripts` lets Prisma and `unrs-resolver` run install scripts. Database migrations are a separate Prisma command. The build generates the Prisma client; it does not apply migrations.

---

## 3. How a request moves

Every browser visit goes through the root layout first.

```text
Browser requests a URL
        │
        ▼
app/layout.tsx
  loads Inter + DM Mono
  loads globals.css
  sets favicon metadata
  wraps children in AuthSessionProvider
  renders NavbarWrapper
        │
        ├── URL is a page  → app/.../page.tsx
        └── URL is /api/*  → app/api/.../route.ts
```

### Page request

1. `app/layout.tsx` builds the HTML shell.
2. `NavbarWrapper` looks at the current path and chooses a navbar, or hides it.
3. The matching `page.tsx` renders.
4. Client components may then call `/api/...` with `fetch`.

### API request

1. Next.js matches the folder path under `app/api/` to a `route.ts` file.
2. The exported `GET` or `POST` function runs on the server.
3. The handler may read the session, query PostgreSQL, call GitHub, or send email.
4. It returns JSON. The browser component updates its local React state from that JSON.

There is no `middleware.ts`. Route protection is done inside the page or API handler that needs it.

---

## 4. URL map

| URL | File | Who can open it | What happens |
| --- | --- | --- | --- |
| `/` | `app/page.tsx` | Anyone | Landing page |
| `/login` | `app/(auth)/login/page.tsx` | Anyone | Login form |
| `/signup` | `app/(auth)/signup/page.tsx` | Anyone | Signup form |
| `/reset-password?token=...` | `app/(auth)/reset-password/page.tsx` | Anyone with the email link | Choose a new password |
| `/dashboard` | `app/dashboard/page.tsx` | Signed-in users | Workspace UI; unsigned users are redirected to `/login` |
| `/icon.svg` | `app/icon.svg` | Anyone | Browser tab icon |
| `/favicon.ico` | `app/favicon.ico` | Anyone | Fallback favicon |
| `/apple-icon` | `app/apple-icon.tsx` | Anyone | Apple touch icon |
| `/api/auth/*` | `app/api/auth/[...nextauth]/route.ts` | NextAuth | Sign-in, sign-out, session |
| `/api/signup` | `app/api/signup/route.ts` | Anyone | Create an email/password user |
| `/api/forgot-password` | `app/api/forgot-password/route.ts` | Anyone | Start password reset |
| `/api/reset-password` | `app/api/reset-password/route.ts` | Anyone with a valid token | Save the new password |
| `/api/github/repositories` | `app/api/github/repositories/route.ts` | Session with `user.id` | List the user's GitHub App repositories |
| `/api/github/pulls?owner=&repo=` | `app/api/github/pulls/route.ts` | Any signed-in session | List open pull requests for one repo |
| `/api/github/pulls/recent` | `app/api/github/pulls/recent/route.ts` | Anyone | Hard-coded repo's recent PRs |
| `/api/github/commits` | `app/api/github/commits/route.ts` | Anyone | Hard-coded repo's recent commits |
| `/api/checks/api` | `app/api/checks/api/route.ts` | Anyone | HTTP checks against a preview URL |
| `/api/checks/run` | `app/api/checks/run/route.ts` | Anyone | Orchestrates preview + page + API checks |
| `/api/webhooks/github` | `app/api/webhooks/github/route.ts` | Anyone who can POST | Logs GitHub events |

The `(auth)` folder is a Next.js route group. Parentheses keep the files organized, and they do not appear in the URL. So `app/(auth)/login/page.tsx` is served at `/login`.

---

## 5. How the UI is assembled

```text
app/layout.tsx
 ├── AuthSessionProvider          makes useSession() / signIn() / signOut() work
 ├── NavbarWrapper
 │    ├── "/"                     HomeNavbar
 │    ├── "/login" "/signup" "/dashboard"   no shared navbar
 │    └── every other path        Navbar
 └── page children
      ├── "/"                     Hero (landing)
      ├── "/login" or "/signup"   AuthPage
      ├── "/reset-password"       ResetPasswordForm
      └── "/dashboard"            MainLayout
           ├── Sidebar
           ├── Navbar (dashboard header)
           └── Hero (dashboard) or RecentActivity
```

The shared logo is `components/shared/Logo.tsx`. It draws the shield mark and the ShipSafer wordmark. The same mark is used for the favicon files.

Client components (`"use client"`) can use browser APIs, React state, and NextAuth hooks. Server components can read the session on the server and talk to the database. `app/dashboard/page.tsx` is a server component: it checks the session, then renders the client `MainLayout`.

### Landing page sections

`components/pages/Hero.tsx` builds the public homepage:

1. Hero headline, Get started, Connect GitHub, and the cycling `HeroStack` cards.
2. Marquee of check types.
3. Four summary numbers.
4. `#workflow` — four steps from repository connect to merge hold.
5. `#anatomy` — six check types.
6. `#examples` — HTTP 200 explanation, animated `RequestLog`, and three featured findings.
7. `#features` — `HomeLiveFeed` of illustrative findings.
8. FAQ, closing call to action, and footer.

The landing findings are sample data. They are not loaded from the database.

---

## 6. Authentication and sessions

ShipSafer uses NextAuth.js v4 with `session.strategy: "jwt"`. After login, NextAuth stores an encrypted JWT in an HttpOnly session cookie using `AUTH_SECRET`. Later requests send that cookie. Server code reads the session with `getServerSession(authOptions)`. Client code reads the session data exposed by NextAuth with `useSession()`.

### 6.1 Email/password signup

```text
AuthPage (signup)
  POST /api/signup  { name, email, password }
        │
        ▼
app/api/signup/route.ts
  validate name, email, password length >= 8
  lowercase the email
  reject if prisma.user already has that email
  bcrypt.hash(password, 12)
  prisma.user.create(...)
        │
        ▼
PostgreSQL User row
        │
        ▼
browser redirects to /login
```

Signup creates the account. It does not sign the user in.

### 6.2 Email/password login

```text
AuthPage (login)
  signIn("credentials", { email, password, redirect: false })
        │
        ▼
POST /api/auth/callback/credentials
        │
        ▼
auth.ts  CredentialsProvider.authorize()
  prisma.user.findUnique({ email })
  bcrypt.compare(password, user.passwordHash)
  return { id, email, name }
        │
        ▼
auth.ts jwt callback
  because provider === "credentials",
  token.appUserId = user.id
        │
        ▼
auth.ts session callback
  session.user.id = token.appUserId
        │
        ▼
browser goes to /dashboard
```

`session.user.id` is the ShipSafer database user id. The repositories API needs this value.

### 6.3 Google and GitHub sign-in

The signup page also offers Google and GitHub buttons. Those call `signIn("google")` or `signIn("github")` and send the user through the provider, then back to `/dashboard`.

`auth.ts` configures those providers with `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_GITHUB_ID`, and `AUTH_GITHUB_SECRET`.

The JWT callback stores `appUserId` only when the provider is `"credentials"`. A Google or GitHub login can create a NextAuth session and open `/dashboard`, because the dashboard only checks that a session exists. That session does not get `session.user.id`. `/api/github/repositories` then returns 401, because it requires `session.user.id`.

OAuth sign-in also does not create a local `User` row and does not save GitHub tokens into `GitHubConnection`.

### 6.4 Dashboard protection and logout

`app/dashboard/page.tsx` calls `getServerSession(authOptions)`. If there is no session, it redirects to `/login`.

The dashboard sidebar Logout button calls `signOut({ callbackUrl: "/login" })`, which clears the NextAuth cookie.

### 6.5 Password reset

```text
Login form → "Forgot password?"
  POST /api/forgot-password { email }
        │
        ▼
lib/password-reset.ts
  create a random 32-byte token
  store only SHA-256(token) on the User row
  token lives 30 minutes
  same email cannot request again for 60 seconds
        │
        ▼
Resend sends:
  {APP_URL}/reset-password?token=<raw token>
        │
        ▼
ResetPasswordForm
  POST /api/reset-password { token, password, confirmPassword }
        │
        ▼
hash the token, find the user, bcrypt the new password,
clear the reset fields so the link works once
```

The public forgot-password response is the same for known and unknown emails. If email delivery fails, the stored token is cleared so the user can retry.

---

### 6.6 How NextAuth.js v4, Prisma, and PostgreSQL work together here

These tools have separate responsibilities:

| Tool | Responsibility in this project | Main files |
| --- | --- | --- |
| NextAuth.js v4 (`next-auth`) | Runs sign-in/sign-out endpoints, calls the credentials verifier or OAuth provider, and manages the JWT session cookie | `auth.ts`, `app/api/auth/[...nextauth]/route.ts` |
| Prisma 7 | Gives server code typed database queries such as `prisma.user.findUnique()` and `prisma.user.create()` | `lib/prisma.ts`, `prisma/schema.prisma`, `generated/prisma/` |
| PostgreSQL | Persists users, password hashes, reset-token metadata, and GitHub connection records; enforces database constraints | Tables defined by `prisma/migrations/` |

The connection is implemented manually in application code. `authOptions` has no NextAuth database adapter, and this project does not install a NextAuth Prisma adapter. NextAuth calls `CredentialsProvider.authorize()`, which uses the shared Prisma client to find the user and bcrypt to verify the password.

`PrismaPg` in `lib/prisma.ts` is a **database driver adapter**: it connects Prisma to PostgreSQL through `pg`. A NextAuth Prisma adapter would instead connect NextAuth's user/account/session persistence operations to Prisma. This project uses the former only.

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as NextAuth v4 / auth.ts
    participant P as Prisma Client + PrismaPg / pg
    participant D as PostgreSQL
    B->>N: signIn("credentials", email, password)
    N->>P: authorize(): user.findUnique(normalized email)
    P->>D: Execute user lookup
    D-->>N: User record through Prisma
    Note over N: bcrypt.compare(password, passwordHash)
    Note over N: On success: jwt callback sets token.appUserId
    N-->>B: Encrypted JWT session cookie
    B->>N: Later request with cookie
    Note over N: Read JWT; session callback exposes session.user.id
    N-->>B: Session data or protected route response
```

**Signup and login are separate operations.** `POST /api/signup` is application code that hashes the password and inserts a `User` through Prisma. It returns a safe subset of user fields and redirects the UI to login. NextAuth then handles credentials login against that saved row; it does not create that row during login. A missing user, missing password hash, or incorrect password makes `authorize()` return `null`.

**The session and the database user are separate data.** PostgreSQL stores the durable user record. The browser cookie holds the encrypted JWT, including `appUserId` after credentials login. The JWT callback copies `user.id` into `token.appUserId`; the session callback exposes it as `session.user.id`. `types/next-auth.d.ts` describes those optional fields for TypeScript; the callbacks supply their runtime values. Neither the password nor its hash is returned in the session.

There are no NextAuth `Account`, `Session`, or `VerificationToken` models in `prisma/schema.prisma`. Reading a JWT session does not itself re-query the `User` table in the current callbacks. Database reads happen when application code requests them, such as checking credentials or loading a `GitHubConnection`. Changing a password does not automatically invalidate already issued JWT sessions in this implementation.

**Server checks enforce access.** `SessionProvider` in `app/(auth)/Sessionprovider.tsx` makes session data available to client components through `useSession()`; it does not protect an endpoint. `/dashboard` checks for a session on the server, while `/api/github/repositories` additionally requires `session.user.id` and uses that ID to load the user's saved GitHub connection.

**OAuth persistence is incomplete.** Google and GitHub can authenticate a user with NextAuth, but no adapter or custom callback creates/links a local `User` for those providers. The JWT callback sets `appUserId` only for credentials login, so an OAuth session currently has no `session.user.id`. A GitHub OAuth sign-in also does not create a `GitHubConnection` row. Those gaps explain why OAuth can open the dashboard while the repositories endpoint returns 401.

---

## 7. GitHub: two different connections

ShipSafer talks to GitHub in two separate ways. Mixing them up is the most common source of confusion in this repo.

### 7.1 User GitHub connection (per signed-in user)

Used by: `GET /api/github/repositories`

```text
Dashboard Hero
  fetch("/api/github/repositories")
        │
        ▼
repositories/route.ts
  require session.user.id
        │
        ▼
lib/github-user.ts  getGitHubClientForUser(userId)
  load GitHubConnection for that user
  decrypt encryptedAccessToken with lib/token-encryption.ts
  create Octokit with that user token
  GET /user and confirm the GitHub id matches the saved row
        │
        ▼
GitHub API
  GET /user/installations
  then repositories for each installation
```

This path needs a `GitHubConnection` row for the signed-in user. The current app can read that row. No route in this repo writes a new connection or stores a new encrypted token.

### 7.2 Server GitHub App installation

Used by:

- `GET /api/github/pulls?owner=&repo=`
- `GET /api/github/pulls/recent`
- `GET /api/github/commits`

```text
lib/github.ts  getGitHubClient()
  read GITHUB_APP_ID, GITHUB_PRIVATE_KEY, GITHUB_INSTALLATION_ID
  create an Octokit App client
  return the installation client
        │
        ▼
GitHub API for that one installation
```

Pull-request listing still requires a ShipSafer session, then uses this shared installation client. Recent pulls and commits are hard-coded to `muneeb-hk1/ziina` and do not check a session.

The landing page "Connect GitHub" button opens the GitHub App installation URL. That install flow is outside this repo. After install, something still has to save the user's token into `GitHubConnection`.

---

## 8. Dashboard data flow

```text
/dashboard
  page.tsx checks session
        │
        ▼
MainLayout
  Sidebar chooses Dashboard or Recent Activity
        │
        ▼
dashboard Hero
  GET /api/github/repositories
  select the first repository
        │
        ▼
  GET /api/github/pulls?owner=&repo=
  refresh that list every 15 seconds while the tab is visible
```

If repository loading fails, the dashboard shows an unavailable state. If no repository is selected, the pull-request list stays empty.

Recent Activity is a placeholder. It does not call an API.

---

## 9. Database

### 9.1 Connection path

```text
route or auth.ts
  import { prisma } from "@/lib/prisma"
        │
        ▼
lib/prisma.ts
  PrismaClient + PrismaPg adapter
  connectionString = DATABASE_URL
        │
        ▼
PostgreSQL
```

`prisma generate` writes the client to `generated/prisma`. That folder is gitignored and is recreated by the build.

### 9.2 Models

**`User`**

- `id`, `email`, `name`, `passwordHash`, `createdAt`
- password-reset fields: token hash, expiry, last request time
- optional `githubConnection`

**`GitHubConnection`**

- one row per user
- GitHub user id
- encrypted access token, optional refresh token, expiry times

### 9.3 Migrations

| Folder | What it added |
| --- | --- |
| `20261023161545_create_users` | `User` table |
| `20261023184237_add_user_name` | `User.name` |
| `20261107000000_add_password_reset` | password-reset columns |
| `20261120033253_add_github_connection` | `GitHubConnection` table |

---

### 9.4 From schema to a running database connection

The schema, generated client, migrations, and live database have different jobs:

1. **Describe the data:** `prisma/schema.prisma` declares the PostgreSQL provider, the `User` and `GitHubConnection` models, and the generated-client output directory.
2. **Generate the query API:** `npx prisma generate` reads that schema and creates the TypeScript client in `generated/prisma/`. Both the development and build scripts run this command. Generating the client does not create tables or apply migrations.
3. **Apply database changes:** migrations under `prisma/migrations/` contain the SQL history. For intentional schema changes in development, `npx prisma migrate dev --name <change_name>` creates/applies a migration. For deployment, `npx prisma migrate deploy` applies committed pending migrations. These commands use `prisma.config.ts`, which loads environment variables through `dotenv/config` and supplies `DATABASE_URL` to the CLI. These are workflow instructions, not commands run by the app at startup.
4. **Connect at runtime:** server code imports `prisma` from `lib/prisma.ts`. That module constructs the generated `PrismaClient` with `new PrismaPg({ connectionString: process.env.DATABASE_URL! })`. Queries travel through Prisma, the PostgreSQL adapter, and the `pg` driver to the configured database. Next.js supplies environment variables to the running app.
5. **Reuse the client:** outside production, the module caches the client on `globalThis` so development hot reloads can reuse it and its connection pool. In production, imports share the module's exported instance within that process; separate application processes have their own clients.

For example, signup's `prisma.user.create({ data: ... })` inserts a persistent PostgreSQL row, while login's `prisma.user.findUnique({ where: { email } })` reads it. PostgreSQL enforces the unique email constraint. `GitHubConnection.userId` is unique and references `User.id`, giving each user at most one connection; its foreign key uses cascading deletion when the user is deleted.

The browser calls the application's HTTP endpoints. Database credentials and Prisma queries stay on the server. `DATABASE_URL` selects the PostgreSQL database; `AUTH_SECRET` protects NextAuth JWTs. They serve separate purposes and both are needed for credentials authentication to work end to end.

---

## 10. Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Prisma, `lib/prisma.ts` | PostgreSQL connection |
| `AUTH_SECRET` | NextAuth | Protects the encrypted JWT session cookie |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Google provider | Google sign-in |
| `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` | GitHub OAuth provider | GitHub sign-in |
| `GITHUB_APP_ID` | `lib/github.ts` | GitHub App id |
| `GITHUB_PRIVATE_KEY` | `lib/github.ts` | GitHub App private key |
| `GITHUB_INSTALLATION_ID` | `lib/github.ts` | Installation used by the shared client |
| `GITHUB_TOKEN_ENCRYPTION_KEY` | `lib/token-encryption.ts` | Encrypts and decrypts saved user tokens |
| `RESEND_API_KEY` | password reset | Resend API key |
| `EMAIL_FROM` | password reset | Verified sender address |
| `APP_URL` or `NEXTAUTH_URL` | password reset | Origin used in the reset link |

`.env` and `.env.local` stay on the machine. They are gitignored.

---

## 11. File-by-file guide

### 11.1 Root files

**`package.json`**  
App name, scripts, dependencies, and `allowScripts`.

**`package-lock.json`**  
Exact installed dependency versions.

**`tsconfig.json`**  
TypeScript settings. `@/*` maps to the project root, so `@/lib/prisma` means `lib/prisma.ts`.

**`next.config.ts`**  
Next.js config. Currently the default export only.

**`postcss.config.mjs`**  
Enables Tailwind CSS 4 through PostCSS.

**`eslint.config.mjs`**  
ESLint with Next.js core-web-vitals and TypeScript rules.

**`components.json`**  
shadcn/ui generator config.

**`prisma.config.ts`**  
Prisma CLI config. Points at `prisma/schema.prisma` and `DATABASE_URL`.

**`auth.ts`**  
NextAuth options used by the auth API route and server session checks.

**`types/next-auth.d.ts`**  
Adds `session.user.id` and `token.appUserId` to the NextAuth types.

**`AGENTS.md` / `CLAUDE.md`**  
Editor notes. `CLAUDE.md` includes `AGENTS.md`.

**`README.md`**  
Starter notes plus GitHub App environment-variable guidance.

**`SHIPSAFER_FEATURES.md`**  
Feature checklist and current completion status.

**`auth.md`**  
Plain-language notes about signup and login.

**`ARCHITECHTURE.md`**  
This file.

**`.gitignore`**  
Ignores `node_modules`, `.next`, env files, generated Prisma client, and a few local markdown files.

**`skills-lock.json`**  
Lockfile for installed Prisma editor skills.

**`.agents/skills/` and `.claude/skills/`**  
Installed Prisma skill copies used by coding agents. They are not part of the running app.

### 11.2 `app/` — pages, layout, icons, and API

**`app/layout.tsx`**  
Root layout for every page. Loads Inter and DM Mono, imports global CSS, sets metadata and icons, wraps the tree in `AuthSessionProvider`, and renders `NavbarWrapper`.

**`app/globals.css`**  
Global styles, design tokens, logo/wordmark styles, landing cards, request log, live-feed cards, and motion utilities.

**`app/icon.svg`**  
SVG favicon. Charcoal square, orange shield, white check.

**`app/favicon.ico`**  
ICO favicon with the same mark.

**`app/apple-icon.tsx`**  
Generates the 180×180 Apple touch icon.

**`app/page.tsx`**  
Home page. Sets home metadata and renders the landing `Hero`.

**`app/(auth)/Sessionprovider.tsx`**  
Client wrapper around NextAuth `SessionProvider`.

**`app/(auth)/login/page.tsx`**  
`/login`. Renders `AuthPage` with `mode="login"`.

**`app/(auth)/signup/page.tsx`**  
`/signup`. Renders `AuthPage` with `mode="signup"`.

**`app/(auth)/reset-password/page.tsx`**  
`/reset-password`. Reads `token` from the query string and passes it to `ResetPasswordForm`.

**`app/dashboard/page.tsx`**  
`/dashboard`. Server-side session check, then `MainLayout`.

**`app/dashboard/components/MainLayout.tsx`**  
Dashboard shell. Holds sidebar open state and the active view.

**`app/dashboard/components/Sidebar.tsx`**  
Left navigation, logo, view switcher, user name, and logout.

**`app/dashboard/components/Navbar.tsx`**  
Dashboard top bar. Different file from `components/shared/Navbar.tsx`.

**`app/dashboard/components/Hero.tsx`**  
Main dashboard content: repository metrics, repository selector, repository cards, and open pull requests.

**`app/dashboard/components/Repositories.tsx`**  
Presentational list of connected repositories.

**`app/dashboard/layout/components/RecentActivity.tsx`**  
Placeholder Recent Activity view.

### 11.3 `app/api/` — backend routes

**`app/api/auth/[...nextauth]/route.ts`**  
Catch-all NextAuth handler. The real logic is in `auth.ts`.

**`app/api/signup/route.ts`**  
Creates a `User` with a bcrypt password hash.

**`app/api/forgot-password/route.ts`**  
Starts password reset and sends the email.

**`app/api/reset-password/route.ts`**  
Saves the new password and consumes the token.

**`app/api/github/repositories/route.ts`**  
Lists repositories from the signed-in user's GitHub connection.

**`app/api/github/pulls/route.ts`**  
Lists open pull requests for one repo with the shared GitHub App client.

**`app/api/github/pulls/recent/route.ts`**  
Returns recent pull requests for `muneeb-hk1/ziina`.

**`app/api/github/commits/route.ts`**  
Returns recent commits for `muneeb-hk1/ziina`.

**`app/api/checks/api/route.ts`**  
Fetches three fixed API paths on a preview URL and returns pass/fail.

**`app/api/checks/run/route.ts`**  
Tries to resolve a preview URL, run page checks, and run API checks. The preview and page-check routes it calls are not present as files.

**`app/api/webhooks/github/route.ts`**  
Logs GitHub events and returns `{ received: true }`.

### 11.4 `lib/` — shared helpers

**`lib/prisma.ts`**  
Shared Prisma client.

**`lib/github.ts`**  
Shared GitHub App installation client.

**`lib/github-user.ts`**  
Per-user GitHub client from the saved connection.

**`lib/token-encryption.ts`**  
AES-256-GCM helpers for GitHub tokens.

**`lib/password-reset.ts`**  
Reset token, email config, and Resend send helpers.

**`lib/utils.ts`**  
`cn()` class-name helper used by the UI primitives.

### 11.5 `components/` — shared UI

**`components/shared/Logo.tsx`**  
Logo mark and wordmark used by navbars, auth pages, the footer, and the dashboard sidebar.

**`components/shared/NavbarWrapper.tsx`**  
Chooses the top navigation from the current path.

**`components/shared/HomeNavbar.tsx`**  
Landing navbar with in-page links, Log in, Sign up, and a mobile menu.

**`components/shared/Navbar.tsx`**  
Fallback site navbar with the logo and a Get started link.

**`components/pages/Hero.tsx`**  
Landing page body.

**`components/pages/HeroStack.tsx`**  
Cycling stack of sample finding cards in the hero.

**`components/pages/RequestLog.tsx`**  
Animated preview request log in the examples section.

**`components/pages/HomeLiveFeed.tsx`**  
Landing findings grid with Load more.

**`components/pages/Reveal.tsx`**  
Scroll-reveal wrapper.

**`components/auth/AuthPage.tsx`**  
Shared login and signup screen, including forgot password and OAuth buttons.

**`components/auth/AuthFlow.tsx`**  
Illustrative pull-request-to-merge animation on the auth pages.

**`components/auth/ResetPasswordForm.tsx`**  
New-password form.

**`components/ui/button.tsx`**  
Button primitive.

**`components/ui/input.tsx`**  
Text input primitive.

**`components/ui/label.tsx`**  
Form label.

### 11.6 `prisma/`

**`prisma/schema.prisma`**  
Generator, PostgreSQL provider, `User`, and `GitHubConnection`.

**`prisma/migrations/`**  
SQL history listed in section 9.3.

**`generated/prisma/`**  
Generated client. Created by `prisma generate`.

### 11.7 `docs/` and `tests/`

**`docs/password-reset.md`**  
Setup notes for reset email and migrations.

**`tests/password-reset.test.mjs`**  
Node tests for the forgot-password and reset-password routes.

**`tests/github.test.mjs`**  
Node tests for the GitHub App helper and the commits / recent-pulls routes.

---

## 12. End-to-end stories

### Story A: new user reaches the dashboard

```text
/signup
  AuthPage POST /api/signup
  User row created
/login
  AuthPage signIn("credentials")
  auth.ts verifies password and writes JWT cookie with appUserId
/dashboard
  dashboard/page.tsx sees the session
  MainLayout + Hero load
  Hero GET /api/github/repositories
```

If that user has no `GitHubConnection` row, repositories stay unavailable. Pull requests then stay empty because no repository is selected.

### Story B: signed-in user with a saved GitHub connection

```text
/dashboard
  repositories route
    session.user.id
    decrypt saved token
    GitHub installations → repository list
  user picks a repo
  pulls route
    shared GitHub App client
    open PRs for owner/name
  Hero refreshes PRs every 15 seconds
```

### Story C: forgot password

```text
/login → Forgot password
  POST /api/forgot-password
  email with /reset-password?token=...
/reset-password
  POST /api/reset-password
  passwordHash updated, token cleared
/login with the new password
```

### Story D: GitHub pull request event

```text
GitHub POST /api/webhooks/github
  handler logs event + PR fields
  returns { received: true }
```

The event is recorded in server logs. The dashboard, database, and check runner are not updated by this webhook.

---

## 13. What is complete, partial, and missing

**Working as application code**

- Landing page, logo, and favicon
- Email/password signup and login
- Session cookie and dashboard redirect
- Password-reset request and confirm flow
- Dashboard layout, repository cards, repository selector, open PR list
- Shared Prisma client and schema
- GitHub App client helper
- Per-user GitHub token decrypt/read helper
- Basic API health checker

**Present but incomplete**

- Google/GitHub sign-in is configured; those sessions do not receive `session.user.id`
- `GitHubConnection` can be read; nothing in the app writes a connection
- Pull requests are loaded with the shared App installation after the user picks a repo
- Check runner calls preview and page-check URLs that have no route files
- Webhook accepts events and logs them
- Recent Activity is a static placeholder
- `/api/github/pulls/recent` and `/api/github/commits` exist as standalone endpoints

**Not in the repo yet**

- GitHub App install callback that stores encrypted tokens
- Preview deployment lookup (`/api/vercel/preview`)
- Page checks (`/api/checks/pages`)
- Saved check reports
- Merge protection / required GitHub checks
- Browser UI tests, screenshots, visual diffs
- Middleware-based route protection

---

## 14. How to read the code in order

1. `package.json` — stack and scripts
2. `app/layout.tsx` and `components/shared/NavbarWrapper.tsx` — every page starts here
3. `components/shared/Logo.tsx` and `app/icon.svg` — brand mark and favicon
4. `app/page.tsx` and `components/pages/Hero.tsx` — public landing
5. `components/auth/AuthPage.tsx`, `app/api/signup/route.ts`, `auth.ts` — accounts
6. `lib/prisma.ts` and `prisma/schema.prisma` — stored data
7. `app/dashboard/page.tsx` and `app/dashboard/components/*` — signed-in UI
8. `lib/github-user.ts` and `app/api/github/repositories/route.ts` — user GitHub data
9. `lib/github.ts` and `app/api/github/pulls/route.ts` — App-installation GitHub data
10. `lib/password-reset.ts` and the forgot/reset routes — recovery
11. `app/api/checks/*` and `app/api/webhooks/github/route.ts` — early check/webhook pieces
