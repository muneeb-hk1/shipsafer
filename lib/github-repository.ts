import { getGitHubClientForUser, GitHubConnectionError } from "@/lib/github-user";

export const githubResponseHeaders = { "Cache-Control": "private, no-store" };

export class GitHubRepositoryError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly details: { code?: string; settingsUrl?: string } = {},
  ) {
    super(message);
  }
}

export function validRepository(owner: unknown, repo: unknown): owner is string {
  return typeof owner === "string" && typeof repo === "string"
    && /^[a-zA-Z0-9_.-]+$/.test(owner) && /^[a-zA-Z0-9_.-]+$/.test(repo);
}

export async function getConnectedRepository(userId: string, owner: string, repo: string) {
  const octokit = await getGitHubClientForUser(userId);
  const installations = await octokit.paginate("GET /user/installations", { per_page: 100 });
  for (const installation of installations) {
    if (installation.suspended_at) continue;
    const repositories = await octokit.paginate("GET /user/installations/{installation_id}/repositories", {
      installation_id: installation.id, per_page: 100,
    });
    const connected = repositories.find((item) => item.full_name.toLowerCase() === `${owner}/${repo}`.toLowerCase());
    if (connected) {
      const { data: repository } = await octokit.request("GET /repos/{owner}/{repo}", { owner, repo });
      return { octokit, repository, installation };
    }
  }
  throw new GitHubRepositoryError("This repository is not connected to your GitHub App.", 404);
}

export function githubFeatureError(error: unknown) {
  if (error instanceof GitHubRepositoryError) {
    return Response.json({ error: error.message, ...error.details }, { status: error.status, headers: githubResponseHeaders });
  }
  if (error instanceof GitHubConnectionError) {
    return Response.json({
      error: error.code === "GITHUB_RECONNECT_REQUIRED"
        ? "Your saved GitHub authorization has expired. Reconnect GitHub to continue."
        : "Connect your GitHub account to continue.",
      code: error.code,
    }, { status: 409, headers: githubResponseHeaders });
  }
  const status = typeof error === "object" && error !== null && "status" in error
    && typeof error.status === "number" ? error.status : 500;
  const messages: Record<number, string> = {
    401: "Your GitHub authorization expired. Reconnect GitHub.",
    403: "GitHub denied access. Branches require Contents read permission; creating PRs requires Pull requests write permission and access to the repository. Approve the app permissions or retry later if rate limited.",
    404: "The repository or branch is no longer accessible. Refresh and try again.",
    409: "GitHub could not compare these branches. The repository may be empty.",
    422: "GitHub could not create this PR. Refresh the branches and check that your branch has changes to merge.",
    429: "GitHub temporarily limited requests. Please try again later.",
  };
  return Response.json({ error: messages[status] ?? "Could not complete the GitHub request. Please try again." }, {
    status: messages[status] ? status : 500, headers: githubResponseHeaders,
  });
}
