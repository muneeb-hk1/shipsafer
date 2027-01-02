import { getServerSession } from "next-auth/next";
import { authOptions } from "@/auth";
import { getConnectedRepository, githubFeatureError, githubResponseHeaders, GitHubRepositoryError, validRepository } from "@/lib/github-repository";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "Forbidden" }, { status: 403, headers: githubResponseHeaders });
  }
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401, headers: githubResponseHeaders });
    }
    let body;
    try { body = await request.json(); } catch {
      throw new GitHubRepositoryError("Invalid request body.", 400);
    }
    if (!body || typeof body !== "object" || !validRepository(body.owner, body.repo)
      || typeof body.head !== "string" || !body.head.trim() || body.head.length > 255
      || typeof body.title !== "string" || !body.title.trim() || body.title.length > 256
      || (body.description !== undefined && (typeof body.description !== "string" || body.description.length > 65536))) {
      throw new GitHubRepositoryError("Provide a valid repository, branch, title and description.", 400);
    }
    const { owner, repo, head } = body as { owner: string; repo: string; head: string };
    const { octokit, repository, installation } = await getConnectedRepository(session.user.id, owner, repo);
    if (installation.permissions?.pull_requests !== "write") {
      const accountName = installation.account && "login" in installation.account
        ? installation.account.login : "repository owner";
      throw new GitHubRepositoryError(
        `The connected app ${installation.app_slug} has Pull requests: ${installation.permissions?.pull_requests ?? "no access"} for ${repository.full_name}. Creating a PR requires Pull requests: Read and write. Update that permission in the app settings, then approve the change in the ${accountName} installation. Contents permission does not grant PR creation access.`,
        403,
        {
          code: "GITHUB_PULL_REQUEST_WRITE_REQUIRED",
          settingsUrl: installation.html_url,
        },
      );
    }
    const base = repository.default_branch;
    if (head === base) throw new GitHubRepositoryError("Choose a branch other than the default branch.", 400);
    // Verify the branch exists in this connected repository, not an arbitrary fork.
    await octokit.request("GET /repos/{owner}/{repo}/branches/{branch}", { owner, repo, branch: head });
    const { data: existing } = await octokit.request("GET /repos/{owner}/{repo}/pulls", {
      owner, repo, head: `${owner}:${head}`, base, state: "open", per_page: 100,
    });
    if (existing.length) return Response.json(existing[0], { headers: githubResponseHeaders });
    const { data: comparison } = await octokit.request("GET /repos/{owner}/{repo}/compare/{basehead}", {
      owner, repo, basehead: `${base}...${head}`, per_page: 1,
    });
    if (comparison.ahead_by === 0) throw new GitHubRepositoryError("This branch has no new commits to merge.", 422);
    const { data } = await octokit.request("POST /repos/{owner}/{repo}/pulls", {
      owner, repo, head, base, title: body.title.trim(), body: body.description ?? "",
    });
    return Response.json(data, { status: 201, headers: githubResponseHeaders });
  } catch (error) {
    return githubFeatureError(error);
  }
}
