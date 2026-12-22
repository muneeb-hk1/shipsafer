import { App } from "octokit";

export async function getGitHubClient() {
  // Next.js imports route modules during builds, when secrets may be absent.
  // Read and validate credentials only when a request needs the client.
  const appId = process.env.GITHUB_APP_ID?.trim();
  const privateKey = process.env.GITHUB_PRIVATE_KEY?.trim();
  const installationId = process.env.GITHUB_INSTALLATION_ID?.trim();
  const missing = [
    !appId && "GITHUB_APP_ID",
    !privateKey && "GITHUB_PRIVATE_KEY",
    !installationId && "GITHUB_INSTALLATION_ID",
  ].filter(Boolean);

  if (missing.length) {
    throw new Error(`GitHub App configuration missing: ${missing.join(", ")}`);
  }

  for (const [name, value] of [
    ["GITHUB_APP_ID", appId],
    ["GITHUB_INSTALLATION_ID", installationId],
  ]) {
    if (!/^\d+$/.test(value!) || !Number.isSafeInteger(Number(value)) || Number(value) <= 0) {
      throw new Error(`${name} must be a positive integer`);
    }
  }

  const app = new App({
    appId: appId!,
    privateKey: privateKey!.replace(/\\n/g, "\n"),
  });

  return app.getInstallationOctokit(Number(installationId));
}
