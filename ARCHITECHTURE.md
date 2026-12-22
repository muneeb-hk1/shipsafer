# ShipSafer Architecture

This document is a reading guide for the ShipSafer codebase. It explains what the product is, how a request moves through the app, how files connect, and what each project file is for.

ShipSafer is a single Next.js application. The browser UI, the backend API, authentication, database access, GitHub calls, and email sending all live in this one repo and run as one Node.js process.

The product goal is: a developer signs in, connects GitHub, sees repositories and pull requests, and later runs automated checks on preview deployments before merge. Today the account system, dashboard, repository listing, pull-request listing, password reset, and a partial check runner exist in code. Several later testing features are still incomplete.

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
| Icons | Lucide | Dashboard, landing, and form icons |
| Auth | NextAuth.js 4, bcryptjs | Login, OAuth, JWT session cookie |
| Database | PostgreSQL | Users and GitHub connection rows |
| ORM | Prisma 7, `@prisma/adapter-pg`, `pg` | Schema, migrations, typed queries |
| GitHub | Octokit | Repository, pull request, and commit reads |
| Email | Resend | Password-reset messages |
| Runtime secrets | Environment variables | Database URL, auth secrets, GitHub keys, email keys |

`package.json` scripts:

- `npm run dev` starts Next.js on port 3000.
- `npm run build` runs `prisma generate`, then `next build`.
- `npm start` serves the production build.
- `npm run lint` runs ESLint.

Database migrations are a separate Prisma command. The build generates the Prisma client; it does not apply migrations.

---

## 3. How a request moves

Every browser visit goes through the root layout first.

```text
Browser requests a URL
        │
        ▼
app/layout.tsx
  loads fonts + globals.css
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
| `/api/send` | `app/api/send/route.ts` | Anyone | Demo Resend email |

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

Client components (`"use client"`) can use browser APIs, React state, and NextAuth hooks. Server components can read the session on the server and talk to the database. `app/dashboard/page.tsx` is a server component: it checks the session, then renders the client `MainLayout`.

---

## 6. Authentication and sessions

ShipSafer uses NextAuth with a JWT session. After login, the browser stores a signed cookie. Later requests send that cookie. Server code reads it with `getServerSession(authOptions)`. Client code reads it with `useSession()`.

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
  for each installation:
    GET /user/installations/{id}/repositories
        │
        ▼
JSON list of { id, name, fullName, private, url, owner }
```

This path is meant to show *that user's* installed repositories.

The table, encryption helper, and read helper exist. No route currently writes a `GitHubConnection` row. `encryptToken()` is defined and unused. Until a connect/callback flow saves tokens, repository listing returns `GITHUB_CONNECTION_REQUIRED` (HTTP 409) for a credentials user who has no row.

If the saved access token is expired, or GitHub says the token belongs to a different GitHub user, the API returns `GITHUB_RECONNECT_REQUIRED`.

### 7.2 Shared GitHub App installation (one server identity)

Used by:

- `GET /api/github/pulls`
- `GET /api/github/pulls/recent`
- `GET /api/github/commits`

```text
lib/github.ts  getGitHubClient()
  read GITHUB_APP_ID, GITHUB_PRIVATE_KEY, GITHUB_INSTALLATION_ID
  create an Octokit App client
  return a client for that one installation
        │
        ▼
GitHub API as the installed GitHub App
```

This identity is the GitHub App configured on the server. It is not the logged-in user's personal token.

Dashboard pull-request loading:

```text
Hero loads repositories
  selects the first repo, or the repo chosen in the dropdown
        │
        ▼
fetch("/api/github/pulls?owner=<owner>&repo=<name>")
        │
        ▼
pulls/route.ts
  require any session.user
  getGitHubClient()          ← shared App installation
  GET /repos/{owner}/{repo}/pulls?state=open
        │
        ▼
Hero shows open PRs and refreshes every 15 seconds
while the tab is visible, and again when the window is focused
```

`/api/github/pulls/recent` and `/api/github/commits` skip the session check and always query the hard-coded repository `muneeb-hk1/ziina`. The dashboard does not call those two routes.

The landing page "Connect GitHub" button opens `https://github.com/apps/shipsaferauth/installations/new`. That is the GitHub App install page. This repo does not yet contain the callback that would save the resulting user connection.

### 7.3 GitHub webhook

GitHub can POST events to `/api/webhooks/github`. The handler reads `x-github-event`, logs the action, and if the event is `pull_request` it logs number, title, and branches. It then returns `{ received: true }`.

The webhook does not verify a GitHub signature, does not look up a user, and does not start checks.

---

## 8. Checks pipeline (partial)

The intended flow is: a commit SHA arrives, ShipSafer finds the preview deployment, then runs page checks and API checks against that preview.

```text
POST /api/checks/run  { sha }
        │
        ├── GET  http://localhost:3000/api/vercel/preview?sha=...
        │         this route does not exist in the repo
        │
        ├── POST http://localhost:3000/api/checks/pages
        │         this route does not exist in the repo
        │
        └── POST http://localhost:3000/api/checks/api  { previewUrl }
                  this route does exist
```

`POST /api/checks/api` takes a `previewUrl` and requests three hard-coded paths on that preview:

- `/api/health`
- `/api/users`
- `/api/products`

For each path it records HTTP status, response time, and whether `res.ok` is true. The three requests run in parallel with `Promise.all`.

`POST /api/checks/run` currently returns `pageChecks` and leaves out the API check results, even though it does call the API checker.

Nothing in the dashboard or webhook calls these check routes yet.

---

## 9. Database

PostgreSQL is the only database. Prisma is the only application access layer.

### 9.1 Connection path

```text
route handler or auth.ts
        │
        ▼
lib/prisma.ts
  PrismaClient + PrismaPg adapter
  connection string = DATABASE_URL
        │
        ▼
generated/prisma   (created by `prisma generate`, gitignored)
        │
        ▼
PostgreSQL
```

In development, the Prisma client is stored on `globalThis` so hot reload does not open a new client on every change.

`prisma.config.ts` tells the Prisma CLI where the schema is and to read `DATABASE_URL` from the environment.

### 9.2 Models

**User**

| Field | Meaning |
| --- | --- |
| `id` | Primary key (`cuid`) |
| `email` | Unique login email, stored lowercase |
| `name` | Display name |
| `passwordHash` | bcrypt hash; optional so a future OAuth-only user can exist |
| `createdAt` | Account creation time |
| `passwordResetTokenHash` | SHA-256 of the current reset token |
| `passwordResetExpiresAt` | Reset expiry |
| `passwordResetRequestedAt` | Last reset request, used for the 60-second cooldown |
| `githubConnection` | Optional one-to-one link to `GitHubConnection` |

**GitHubConnection**

| Field | Meaning |
| --- | --- |
| `id` | Primary key |
| `userId` | Unique; one connection per ShipSafer user |
| `githubUserId` | Unique GitHub numeric id, stored as text |
| `encryptedAccessToken` | AES-256-GCM ciphertext |
| `encryptedRefreshToken` | Optional refresh token ciphertext |
| `accessTokenExpiresAt` | Access token expiry |
| `refreshTokenExpiresAt` | Refresh token expiry |
| `createdAt` | Row creation time |

Deleting a user deletes that user's GitHub connection (`onDelete: Cascade`).

### 9.3 Migrations

Migrations are applied in timestamp order:

1. `20261023161545_create_users` creates `User` with email and password hash.
2. `20261023184237_add_user_name` adds required `name`.
3. `20261107000000_add_password_reset` adds reset token fields.
4. `20261120033253_add_github_connection` makes `passwordHash` optional and creates `GitHubConnection`.

`migration_lock.toml` records that the provider is PostgreSQL.

---

## 10. Secrets and environment variables

These values belong in `.env` / `.env.local` or the host's environment settings. `.gitignore` ignores `.env*`.

| Variable | Used by | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `lib/prisma.ts`, `prisma.config.ts` | PostgreSQL connection |
| `AUTH_SECRET` | `auth.ts` | Signs NextAuth JWTs |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | `auth.ts` | Google OAuth app |
| `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` | `auth.ts` | GitHub OAuth app for sign-in |
| `GITHUB_APP_ID` | `lib/github.ts` | GitHub App id |
| `GITHUB_PRIVATE_KEY` | `lib/github.ts` | GitHub App PEM key; `\n` sequences are converted to real line breaks |
| `GITHUB_INSTALLATION_ID` | `lib/github.ts` | Installation the App client acts as |
| `GITHUB_TOKEN_ENCRYPTION_KEY` | `lib/token-encryption.ts` | 64 hex characters = 32-byte AES key |
| `RESEND_API_KEY` | password reset, `/api/send` | Resend API key |
| `EMAIL_FROM` | password reset | Verified sender |
| `APP_URL` or `NEXTAUTH_URL` | password reset | Origin used in the reset link |

GitHub App credentials are read when a GitHub App route is requested, so `next build` can succeed without them.

---

## 11. File-by-file guide

The sections below cover the application files. Tooling copies under `.agents/`, `.claude/`, and `.windsurf/` are Prisma skill references for editors; they are not part of the running product.

### 11.1 Root files

**`package.json`**  
Project name, npm scripts, and dependencies. Runtime libraries include Next.js, React, NextAuth, Prisma, Octokit, bcryptjs, Resend, Tailwind, and shadcn/Base UI.

**`package-lock.json`**  
Exact installed dependency versions.

**`tsconfig.json`**  
TypeScript settings. `@/*` maps to the project root, so `@/lib/prisma` means `lib/prisma.ts`.

**`next.config.ts`**  
Next.js config. Currently empty besides the default export.

**`postcss.config.mjs`**  
Enables Tailwind CSS 4 through PostCSS.

**`eslint.config.mjs`**  
ESLint with Next.js core-web-vitals and TypeScript rules.

**`components.json`**  
shadcn/ui generator config: style `base-nova`, CSS file `app/globals.css`, aliases such as `@/components/ui`.

**`prisma.config.ts`**  
Prisma CLI config. Points at `prisma/schema.prisma` and `DATABASE_URL`.

**`auth.ts`**  
NextAuth options used by both the auth API route and server session checks.

- Credentials provider: look up the user by email, compare bcrypt hashes, return `{ id, email, name }`.
- Google and GitHub providers: OAuth sign-in.
- Session strategy: JWT.
- `jwt` callback: copy the database user id into `token.appUserId` for credentials login only.
- `session` callback: copy `token.appUserId` to `session.user.id`.
- Secret: `AUTH_SECRET`.

**`types/next-auth.d.ts`**  
TypeScript module augmentation so `session.user.id` and `token.appUserId` are known types.

**`AGENTS.md` / `CLAUDE.md`**  
Editor/agent notes. `CLAUDE.md` only includes `AGENTS.md`. The Next.js block warns that this Next.js version may differ from older docs.

**`README.md`**  
Default Next.js starter notes, plus GitHub App environment-variable guidance for Vercel.

**`SHIPSAFER_FEATURES.md`**  
Feature checklist and current completion status.

**`ARCHITECHTURE.md`**  
This file.

**`.gitignore`**  
Ignores `node_modules`, `.next`, env files, generated Prisma client, and a few local markdown files.

**`skills-lock.json`**  
Lockfile for installed editor skills.

### 11.2 `app/` — pages, layout, and API

**`app/layout.tsx`**  
Root layout for every page.

- Loads Geist, Geist Mono, DM Sans, Anybody, Space Mono, and the local Aspekta font.
- Imports `app/globals.css`.
- Sets default metadata.
- Wraps the tree in `AuthSessionProvider`.
- Renders `NavbarWrapper` above `{children}`.

The layout points Aspekta at `public/fonts/aspekta-font-family/Aspekta-500.otf`. The repo currently contains the font license file in that folder.

**`app/globals.css`**  
Global styles.

- Imports Tailwind, animation CSS, and shadcn Tailwind.
- Defines light and dark design tokens.
- Defines landing-page classes: `.home-shell`, `.home-mono`, `.home-display`, `.home-hex`, rails, hatch, ruler, and noise.

**`app/page.tsx`**  
Home page. Sets home metadata and renders the landing `Hero`.

**`app/(auth)/Sessionprovider.tsx`**  
Client wrapper around NextAuth `SessionProvider`. Required so client components can call `useSession`, `signIn`, and `signOut`.

**`app/(auth)/login/page.tsx`**  
`/login`. Renders `AuthPage` with `mode="login"`.

**`app/(auth)/signup/page.tsx`**  
`/signup`. Renders `AuthPage` with `mode="signup"`.

**`app/(auth)/reset-password/page.tsx`**  
`/reset-password`. Reads `token` from the query string and passes it to `ResetPasswordForm`. Sets `referrer: no-referrer` and `robots: noindex` so the token is less likely to leak.

**`app/dashboard/page.tsx`**  
`/dashboard`. Server-side session check. No session → redirect to `/login`. Session present → render `MainLayout`.

**`app/dashboard/components/MainLayout.tsx`**  
Dashboard shell. Holds two pieces of UI state:

- `sidebarOpen` for the mobile drawer
- `activeView`: `"dashboard"` or `"recent-activity"`

Renders `Sidebar`, dashboard `Navbar`, and either dashboard `Hero` or `RecentActivity`. On desktop, a media-query listener closes the mobile drawer.

**`app/dashboard/components/Sidebar.tsx`**  
Left navigation.

- Links the logo to `/`.
- Switches `activeView` between Dashboard and Recent Activity.
- Shows the session user's name.
- Logout via `signOut`.
- On mobile: overlay, Escape to close, focus trap while open.

**`app/dashboard/components/Navbar.tsx`**  
Dashboard top bar. Shows the current view name, a welcome message from the session, and a mobile button that opens the sidebar. This is a different file from `components/shared/Navbar.tsx`.

**`app/dashboard/components/Hero.tsx`**  
Main dashboard content.

1. On mount, `GET /api/github/repositories`.
2. Stores the list and selects the first repository.
3. When `selectedRepo` changes, `GET /api/github/pulls?owner=&repo=`.
4. Repeats the PR fetch every 15 seconds while the tab is visible, and on window focus.
5. Renders metric cards, a repository `<select>`, the `Repositories` list, and open pull requests.

If a fetch fails, the matching section shows an unavailable state.

**`app/dashboard/components/Repositories.tsx`**  
Presentational list of connected repositories. Receives `repos`, `loading`, and `error` from dashboard `Hero`. Shows loading, error, empty, or a card grid with owner and visibility.

**`app/dashboard/layout/components/RecentActivity.tsx`**  
Placeholder Recent Activity view. Title plus a "User flow" panel. No API calls.

### 11.3 `app/api/` — backend routes

**`app/api/auth/[...nextauth]/route.ts`**  
Catch-all NextAuth handler. Exports the same handler for GET and POST. NextAuth uses this for CSRF, providers, callbacks, session, and sign-out. The real logic is in `auth.ts`.

**`app/api/signup/route.ts`**  
`POST`. Creates a `User` with a bcrypt password hash. Returns 400 for invalid input, 409 if the email exists, 201 on success.

**`app/api/forgot-password/route.ts`**  
`POST`. Node.js runtime. Validates email, loads email config, writes a hashed reset token if the cooldown allows, sends the email, and always returns the same public message when the request is accepted. Config failure returns 503.

**`app/api/reset-password/route.ts`**  
`POST`. Checks token format, password length (8 characters, at most 72 bytes), and confirmation match. Finds the user by token hash, rejects expired tokens, hashes the new password, and consumes the token in one `updateMany` so a reused token cannot succeed twice.

**`app/api/github/repositories/route.ts`**  
`GET`. Requires `session.user.id`. Uses the per-user GitHub client. Collects repositories from every non-suspended installation, de-duplicates by repo id, and returns a simplified array. Sets `Cache-Control: private, no-store`. Maps missing/expired connections to 409.

**`app/api/github/pulls/route.ts`**  
`GET`. Requires any session. Reads `owner` and `repo` from the query string. Uses the shared GitHub App client. Returns open pull requests from GitHub as GitHub's raw JSON.

**`app/api/github/pulls/recent/route.ts`**  
`GET`. No session check. Uses the shared GitHub App client. Returns the 15 most recently updated pull requests for `muneeb-hk1/ziina`, any state.

**`app/api/github/commits/route.ts`**  
`GET`. No session check. Uses the shared GitHub App client. Returns 15 commits for `muneeb-hk1/ziina`.

**`app/api/checks/api/route.ts`**  
`POST { previewUrl }`. Fetches three fixed API paths on that preview and returns status, timing, and pass/fail for each.

**`app/api/checks/run/route.ts`**  
`POST { sha }`. Tries to resolve a preview URL, run page checks, and run API checks by calling localhost routes. The preview and page-check routes are referenced here and are not present as files. The JSON response includes page-check results.

**`app/api/webhooks/github/route.ts`**  
`POST`. Logs the GitHub event and, for pull requests, a few PR fields. Returns `{ received: true }`.

**`app/api/send/route.ts`**  
`POST`. Demo Resend send using `components/email-template.tsx`. Unrelated to password reset. Password reset talks to Resend directly from `lib/password-reset.ts`.

### 11.4 `lib/` — shared server and UI helpers

**`lib/prisma.ts`**  
Creates the shared Prisma client with the PostgreSQL adapter. Import `{ prisma }` from here for every database query.

**`lib/github.ts`**  
`getGitHubClient()`. Builds an Octokit client for the server GitHub App installation. Validates that app id and installation id are positive integers. Used by pulls, recent pulls, and commits.

**`lib/github-user.ts`**  
`getGitHubClientForUser(userId)`. Loads the user's `GitHubConnection`, decrypts the access token, confirms the token still belongs to the saved GitHub user, and returns an Octokit client. Throws `GitHubConnectionError` with `GITHUB_CONNECTION_REQUIRED` or `GITHUB_RECONNECT_REQUIRED`. Used by the repositories route.

**`lib/token-encryption.ts`**  
AES-256-GCM helpers.

- `encryptToken(token)` returns `iv:tag:ciphertext` in hex.
- `decryptToken(value)` reverses that format.

The key comes from `GITHUB_TOKEN_ENCRYPTION_KEY`. Repository listing uses `decryptToken`. No current route calls `encryptToken`.

**`lib/password-reset.ts`**  
Password-reset toolkit:

- token lifetime 30 minutes, cooldown 60 seconds
- `createResetToken()` / `hashResetToken()`
- `getResetEmailConfig()` validates Resend key, sender, and app URL
- `sendResetEmail()` POSTs to `https://api.resend.com/emails` with a 10-second timeout
- reset link origin comes from config, not from the incoming request Host header

**`lib/utils.ts`**  
`cn()` merges Tailwind class names with `clsx` and `tailwind-merge`. Used by the shadcn UI primitives.

### 11.5 `components/` — shared UI

**`components/shared/NavbarWrapper.tsx`**  
Chooses the top navigation from the current path:

- `/` → `HomeNavbar`
- `/login`, `/signup`, `/dashboard` → render nothing
- any other path, including `/reset-password` → `Navbar`

**`components/shared/HomeNavbar.tsx`**  
Landing navbar. Announcement bar, in-page links (`#examples`, `#workflow`, `#features`), Log in, Sign up, and a mobile menu. Sets the document background to the landing gray while mounted.

**`components/shared/Navbar.tsx`**  
Fallback site navbar. Logo, empty `navItems` list, and a Get started link to `/login`. Shown on paths that are not home, login, signup, or dashboard.

**`components/pages/Hero.tsx`**  
Landing page body. Hero headline, check-type strip, workflow quote, example finding cards, live feed, call-to-action, and footer. "Connect GitHub" opens the GitHub App installation URL. "Start now" goes to `/signup`. This is a different file from `app/dashboard/components/Hero.tsx`.

**`components/pages/PixelField.tsx`**  
Canvas animation behind the landing hero. Draws a green pixel field and redraws on resize.

**`components/pages/HomeLiveFeed.tsx`**  
Landing "live feed" grid. Shows 9 illustrative findings, then a Load more button for the rest. The items are static sample data passed in from landing `Hero`.

**`components/auth/AuthPage.tsx`**  
Shared login/signup screen.

- Login: `signIn("credentials")`, then `/dashboard`.
- Signup: `POST /api/signup`, then `/login`.
- Forgot password: `POST /api/forgot-password`.
- Signup also shows Google and GitHub OAuth buttons.
- Left side uses `/login.png` on large screens.

**`components/auth/ResetPasswordForm.tsx`**  
New-password form. Rejects a token that is not 64 hex characters. Submits to `/api/reset-password`. On success, removes the token from the address bar with `history.replaceState`.

**`components/email-template.tsx`**  
Small React email body used only by `/api/send`.

**`components/ui/button.tsx`**  
shadcn/Base UI button with variants and sizes.

**`components/ui/input.tsx`**  
shadcn/Base UI text input.

**`components/ui/label.tsx`**  
Form label.

### 11.6 `prisma/`

**`prisma/schema.prisma`**  
Prisma generator and models. Client output is `generated/prisma`. Provider is PostgreSQL. Defines `User` and `GitHubConnection`.

**`prisma/migrations/.../migration.sql`**  
SQL history described in section 9.3.

**`prisma/migrations/migration_lock.toml`**  
Locks migrations to PostgreSQL.

**`generated/prisma/`**  
Generated client. Created by `prisma generate`. Gitignored. `lib/prisma.ts` imports from `../generated/prisma/client`.

### 11.7 `public/`

**`public/login.png`**  
Image on the left side of the login and signup pages.

**`public/fonts/aspekta-font-family/`**  
Local font folder referenced by the root layout. The license file is present.

### 11.8 `docs/` and `tests/`

**`docs/password-reset.md`**  
Setup and verification notes for reset email: env vars, migrations, Resend sender rules, and expected behavior.

**`tests/password-reset.test.mjs`**  
Node test file. Loads the real forgot-password and reset-password routes with a fake database and fake Resend `fetch`. Run with `node --test tests/password-reset.test.mjs`.

**`tests/github.test.mjs`**  
Node test file for `lib/github.ts` and the commits / recent-pulls routes. Checks that missing GitHub App config fails at request time, invalid ids are rejected, and PEM line breaks are normalized. Run with `node --test tests/github.test.mjs`.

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

Repository listing uses the user's token. Pull-request listing uses the server GitHub App installation. Both calls still require a ShipSafer session.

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

Use this as a map of the current code, not as a product promise.

**Working as application code**

- Landing page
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
- `/api/github/pulls/recent`, `/api/github/commits`, and `/api/send` exist as standalone endpoints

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

If you are learning the project, this order matches the real request flow:

1. `package.json` — stack and scripts  
2. `app/layout.tsx` and `components/shared/NavbarWrapper.tsx` — every page starts here  
3. `app/page.tsx` and `components/pages/Hero.tsx` — public landing  
4. `components/auth/AuthPage.tsx`, `app/api/signup/route.ts`, `auth.ts` — accounts  
5. `lib/prisma.ts` and `prisma/schema.prisma` — stored data  
6. `app/dashboard/page.tsx` and `app/dashboard/components/*` — signed-in UI  
7. `lib/github-user.ts` and `app/api/github/repositories/route.ts` — user GitHub data  
8. `lib/github.ts` and `app/api/github/pulls/route.ts` — App-installation GitHub data  
9. `lib/password-reset.ts` and the forgot/reset routes — recovery  
10. `app/api/checks/*` and `app/api/webhooks/github/route.ts` — early check/webhook pieces  

After that, each remaining file in section 11 is a supporting piece of one of those flows.
