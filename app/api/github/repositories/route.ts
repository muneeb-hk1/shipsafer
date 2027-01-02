import { getServerSession } from "next-auth/next";
import { authOptions } from "@/auth";
import {
  getGitHubClientForUser,
  GitHubConnectionError,
} from "@/lib/github-user";

export const runtime = "nodejs";

const responseHeaders = {
  "Cache-Control": "private, no-store",
};

type RepositoryItem = {
  id: number;
  name: string;
  fullName: string;
  private: boolean;
  url: string;
  owner: string | undefined;
};

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return Response.json(
        { error: "Unauthorized" },
        { status: 401, headers: responseHeaders }
      );
    }

    const octokit = await getGitHubClientForUser(session.user.id);

    const installations = await octokit.paginate(
      "GET /user/installations",
      { per_page: 100 }
    );

    const repositoriesById = new Map<number, RepositoryItem>();

    for (const installation of installations) {
      if (installation.suspended_at) {
        continue;
      }

      const repositories = await octokit.paginate(
        "GET /user/installations/{installation_id}/repositories",
        {
          installation_id: installation.id,
          per_page: 100,
        }
      );

      for (const repo of repositories) {
        repositoriesById.set(repo.id, {
          id: repo.id,
          name: repo.name,
          fullName: repo.full_name,
          private: repo.private,
          url: repo.html_url,
          owner: repo.owner?.login,

        });
      }
    }

    return Response.json(
      [...repositoriesById.values()],
      { headers: responseHeaders }
    );
  } catch (error: unknown) {
    if (error instanceof GitHubConnectionError) {
      return Response.json(
        { error: error.code },
        { status: 409, headers: responseHeaders }
      );
    }

    const upstreamStatus =
      typeof error === "object" &&
        error !== null &&
        "status" in error &&
        typeof error.status === "number"
        ? error.status
        : undefined;

    if (upstreamStatus === 401) {
      return Response.json(
        { error: "GITHUB_RECONNECT_REQUIRED" },
        { status: 409, headers: responseHeaders }
      );
    }

    if (upstreamStatus === 403 || upstreamStatus === 429) {
      return Response.json(
        { error: "GitHub denied access or temporarily limited requests." },
        { status: upstreamStatus, headers: responseHeaders }
      );
    }

    // Avoid logging complete errors that may contain request credentials.
    console.error("Repository fetch failed", {
      name: error instanceof Error ? error.name : "UnknownError",
      upstreamStatus,
    });

    return Response.json(
      { error: "Failed to fetch repositories" },
      { status: 500, headers: responseHeaders }
    );
  }
}

// Revoke this app's access to a repository. The repository itself stays on GitHub.
export async function DELETE(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "Forbidden" }, { status: 403, headers: responseHeaders });
  }

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401, headers: responseHeaders });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Invalid request" }, { status: 400, headers: responseHeaders });
    }
    const repositoryId = typeof body === "object" && body !== null && "repositoryId" in body
      ? body.repositoryId : undefined;
    if (typeof repositoryId !== "number" || !Number.isSafeInteger(repositoryId) || repositoryId <= 0) {
      return Response.json({ error: "Invalid repository ID" }, { status: 400, headers: responseHeaders });
    }

    const octokit = await getGitHubClientForUser(session.user.id);
    // Discover the installation through this user's token; never trust a client-supplied installation ID.
    const installations = await octokit.paginate("GET /user/installations", { per_page: 100 });
    for (const installation of installations) {
      if (installation.suspended_at) continue;
      const repositories = await octokit.paginate(
        "GET /user/installations/{installation_id}/repositories",
        { installation_id: installation.id, per_page: 100 },
      );
      const repository = repositories.find((repo) => repo.id === repositoryId);
      if (!repository) continue;

      if (!repository.permissions?.admin) {
        return Response.json({ error: "You need admin access to this repository to remove it from ShipSafer’s GitHub App." }, {
          status: 403, headers: responseHeaders,
        });
      }
      if (installation.repository_selection !== "selected") {
        return Response.json({ error: "This GitHub installation has access to all repositories. Change it to Only select repositories in GitHub settings first." }, {
          status: 422, headers: responseHeaders,
        });
      }

      await octokit.request("DELETE /user/installations/{installation_id}/repositories/{repository_id}", {
        installation_id: installation.id,
        repository_id: repositoryId,
        headers: { "X-GitHub-Api-Version": "2026-03-10" },
      });
      return new Response(null, { status: 204, headers: responseHeaders });
    }
    return Response.json({ error: "Repository is no longer accessible through your GitHub connection. Refresh the dashboard." }, {
      status: 404, headers: responseHeaders,
    });
  } catch (error: unknown) {
    if (error instanceof GitHubConnectionError) {
      return Response.json({ error: "Connect or reconnect GitHub before removing a repository." }, {
        status: 409, headers: responseHeaders,
      });
    }
    const status = typeof error === "object" && error !== null && "status" in error
      && typeof error.status === "number" ? error.status : undefined;
    const messages: Record<number, string> = {
      401: "Your GitHub authorization expired. Reconnect GitHub and try again.",
      403: "GitHub denied removal. The GitHub App needs GitHub App installation repository access set to Read and write, and your account needs repository admin access. If GitHub rate-limited requests, try again later.",
      404: "GitHub could not find this installation or repository. Refresh the dashboard and check your GitHub app settings.",
      422: "GitHub could not remove this repository. Check GitHub installation settings: the installation must use Only select repositories, and GitHub may require at least one repository to remain selected.",
      429: "GitHub temporarily limited requests. Please try again later.",
    };
    if (status && messages[status]) {
      return Response.json({ error: messages[status] }, { status, headers: responseHeaders });
    }
    return Response.json({ error: "Could not remove repository. Please try again." }, {
      status: 500, headers: responseHeaders,
    });
  }
}
