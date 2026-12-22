This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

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

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# shipsafer
