import { getServerSession } from "next-auth/next";
import { authOptions } from "@/auth";
import { getConnectedRepository, githubFeatureError, githubResponseHeaders, validRepository } from "@/lib/github-repository";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401, headers: githubResponseHeaders });
    }
    const params = new URL(request.url).searchParams;
    const owner = params.get("owner")?.trim();
    const repo = params.get("repo")?.trim();
    if (!validRepository(owner, repo)) {
      return Response.json({ error: "A valid owner and repo are required." }, { status: 400, headers: githubResponseHeaders });
    }
    const { octokit, repository } = await getConnectedRepository(session.user.id, owner!, repo!);
    const base = repository.default_branch;
    const [branches, pulls] = await Promise.all([
      octokit.paginate("GET /repos/{owner}/{repo}/branches", { owner: owner!, repo: repo!, per_page: 100 }),
      octokit.paginate("GET /repos/{owner}/{repo}/pulls", { owner: owner!, repo: repo!, state: "open", per_page: 100 }),
    ]);
    const candidates = branches.filter((branch) => branch.name !== base && !pulls.some((pr) =>
      pr.head.ref === branch.name && pr.head.repo?.id === repository.id && pr.base.ref === base,
    ));
    const result = [];
    // Compare sequentially to avoid a burst of GitHub requests for large repositories.
    for (const branch of candidates) {
      const { data } = await octokit.request("GET /repos/{owner}/{repo}/compare/{basehead}", {
        owner: owner!, repo: repo!, basehead: `${base}...${branch.name}`, per_page: 1,
      });
      if (data.ahead_by > 0) {
        result.push({ name: branch.name, base, aheadBy: data.ahead_by, behindBy: data.behind_by, sha: branch.commit.sha });
      }
    }
    return Response.json(result, { headers: githubResponseHeaders });
  } catch (error) {
    return githubFeatureError(error);
  }
}
