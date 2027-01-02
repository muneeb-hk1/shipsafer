"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  FolderGit2,
  GitPullRequest,
  Globe2,
  LockKeyhole,
} from "lucide-react";
import Repositories, { type Repository } from "./Repositories";
import PushedBranches from "./PushedBranches";

type PullRequest = {
  id: number;
  number: number;
  title: string;
  html_url: string;
  head: { ref: string };
  base: { ref: string };
};

export default function Hero() {
  const [prs, setPrs] = useState<PullRequest[]>([]);
  const [repos, setRepos] = useState<Repository[]>([]);
  const [pullsLoading, setPullsLoading] = useState(false);
  const [reposLoading, setReposLoading] = useState(true);
  const [pullsError, setPullsError] = useState(false);
  const [reposError, setReposError] = useState<string | null>(null);
  const [repositoryRefresh, setRepositoryRefresh] = useState(0);
  const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null);
  const removedRepositoryIds = useRef(new Set<number>());
  const [openPrStatus, setOpenPrStatus] = useState<Record<number, boolean | null>>({});
  const [pullRefresh, setPullRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let inFlight = false;

    async function refreshStatuses() {
      if (inFlight || document.visibilityState !== "visible") return;

      inFlight = true;

      try {
        const entries = await Promise.all(
          repos.map(async (repo) => {
            try {
              const query = new URLSearchParams({
                owner: repo.owner,
                repo: repo.name,
              });

              const response = await fetch(`/api/github/pulls?${query}`, {
                signal: controller.signal,
                cache: "no-store",
              });

              if (!response.ok) throw new Error("Could not load PRs");

              const data = await response.json();

              if (!Array.isArray(data)) throw new Error("Invalid response");

              return [repo.id, data.length > 0] as const;
            } catch {
              return [repo.id, null] as const;
            }
          }),
        );

        if (!controller.signal.aborted) {
          setOpenPrStatus(Object.fromEntries(entries));
        }
      } finally {
        inFlight = false;
      }
    }
    void refreshStatuses();

    const timer = window.setInterval(refreshStatuses, 15_000);
    window.addEventListener("focus", refreshStatuses);
    document.addEventListener("visibilitychange", refreshStatuses);

    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshStatuses);
      document.removeEventListener("visibilitychange", refreshStatuses);
    };
  }, [repos, pullRefresh]);

  useEffect(() => {
    const controller = new AbortController();
    let inFlight = false;
    async function loadRepositories() {
      if (inFlight) return;
      inFlight = true;
      setReposLoading(true);
      try {
        const response = await fetch("/api/github/repositories", {
          signal: controller.signal,
          cache: "no-store",
        });
        const data = await response.json();
        if (!response.ok || !Array.isArray(data)) {
          throw new Error(
            typeof data?.error === "string" ? data.error : "REPOSITORIES_UNAVAILABLE",
          );
        }
        if (controller.signal.aborted) return;
        // A request started before a removal may still include that repository.
        const repositories: Repository[] = data.filter(
          (repo: Repository) => !removedRepositoryIds.current.has(repo.id),
        );
        setRepos(repositories);
        setReposError(null);
        if (repositories.length === 0) {
          setPrs([]);
          setPullsLoading(false);
          setPullsError(false);
        }
        setSelectedRepo((current) => {
          const matching = repositories.find((repo) => repo.id === current?.id);
          // Keep the same selection object so a focus refresh doesn't restart PR loading.
          if (matching && current?.owner === matching.owner && current.name === matching.name) {
            return current;
          }
          return matching ?? repositories[0] ?? null;
        });
      } catch (error) {
        if (!controller.signal.aborted) {
          setReposError(error instanceof Error ? error.message : "REPOSITORIES_UNAVAILABLE");
          setRepos([]);
          setSelectedRepo(null);
          setPrs([]);
          setPullsLoading(false);
          setPullsError(false);
        }
      } finally {
        inFlight = false;
        if (!controller.signal.aborted) setReposLoading(false);
      }
    }
    const refresh = () => {
      if (document.visibilityState === "visible") void loadRepositories();
    };
    void loadRepositories();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [repositoryRefresh]);

  useEffect(() => {
    if (!selectedRepo) {
      return;
    }

    const controller = new AbortController();
    let inFlight = false;
    let initialLoad = true;

    async function loadPullRequests(repository: Repository) {
      if (inFlight) return;
      inFlight = true;
      if (initialLoad) {
        setPrs([]);
        setPullsLoading(true);
        setPullsError(false);
      }

      try {
        const query = new URLSearchParams({
          owner: repository.owner,
          repo: repository.name,
        });

        const response = await fetch(`/api/github/pulls?${query.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to load pull requests");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid pull request response");
        }

        if (!controller.signal.aborted) {
          setPrs(data);
          setPullsError(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setPullsError(true);
        }
      } finally {
        inFlight = false;
        initialLoad = false;
        if (!controller.signal.aborted) {
          setPullsLoading(false);
        }
      }
    }

    const repository = selectedRepo;

    const refresh = () => {
      if (document.visibilityState === "visible") {
        void loadPullRequests(repository);
      }
    };

    refresh();

    const timer = window.setInterval(refresh, 15_000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      controller.abort();
    };
  }, [selectedRepo]);

  // void loadPullRequests(selectedRepo);

  // return () => controller.abort();

  // useEffect(() => {
  //   const repository = repos.find(
  //     (repo) => repo.fullName === selectedFullName
  //   );

  //   if (!repository) {
  //     setPrs([]);
  //     setPullsError(false);
  //     setPullsLoading(false);
  //     return;
  //   }

  //   const controller = new AbortController();

  //   async function loadPullRequests() {
  //     setPullsLoading(true);
  //     setPullsError(false);
  //     setPrs([]);

  //     const query = new URLSearchParams({
  //       owner: repository!.owner,
  //       repo: repository!.name,
  //     });

  //     try {
  //       const response = await fetch(
  //         `/api/github/pulls?${query.toString()}`,
  //         { signal: controller.signal }
  //       );

  //       const data = await response.json();

  //       if (!response.ok || !Array.isArray(data)) {
  //         throw new Error("Unable to load pull requests");
  //       }

  //       if (!controller.signal.aborted) {
  //         setPrs(data);
  //       }
  //     } catch {
  //       if (!controller.signal.aborted) {
  //         setPullsError(true);
  //       }
  //     } finally {
  //       if (!controller.signal.aborted) {
  //         setPullsLoading(false);
  //       }
  //     }
  //   }

  //   void loadPullRequests();

  //   return () => controller.abort();
  // }, [selectedFullName, repos]);

  const metrics = [
    {
      label: "Connected Repositories",
      value: repos.length,
      icon: FolderGit2,
      loading: reposLoading,
      error: reposError,
      note: "GitHub source of truth",
    },
    {
      label: "Open Pull Requests",
      value: prs.length,
      icon: GitPullRequest,
      loading: pullsLoading,
      error: pullsError,
      note: "Ready for analysis",
    },
    {
      label: "Public Repositories",
      value: repos.filter((repo) => !repo.private).length,
      icon: Globe2,
      loading: reposLoading,
      error: reposError,
      note: "Public visibility",
    },
    {
      label: "Private Repositories",
      value: repos.filter((repo) => repo.private).length,
      icon: LockKeyhole,
      loading: reposLoading,
      error: reposError,
      note: "Restricted access",
    },
  ];

  async function handleRemoveRepository(repositoryId: number) {
    const response = await fetch("/api/github/repositories", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ repositoryId }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(typeof data?.error === "string" ? data.error : "Could not remove repository. Please try again.");
    }

    removedRepositoryIds.current.add(repositoryId);
    const remainingRepos = repos.filter((repo) => repo.id !== repositoryId);

    setRepos((current) => current.filter((repo) => repo.id !== repositoryId));

    if (selectedRepo?.id === repositoryId) {
      setSelectedRepo(remainingRepos[0] ?? null);
      setPrs([]);
      setPullsError(false);
      setPullsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-5 px-5 py-6 md:px-8">
      <div>
        <h1 className="ss-display text-3xl">Release intelligence</h1>
        <p className="mt-2 text-sm text-[#71717a]">
          Connected repositories and pull requests, ready for change analysis
          and safer release decisions.
        </p>
      </div>
      <div className="grid grid-cols-4 gap-3 max-[1100px]:grid-cols-2">
        {metrics.map(({ label, value, icon: Icon, loading, error, note }) => (
          <section
            key={label}
            className="ss-card min-w-0 p-4"
            aria-label={label}
            aria-busy={loading}
          >
            <div className="mb-3 flex items-center gap-2 text-xs text-[#71717a]">
              <span className="grid size-7 place-items-center rounded-full bg-[#fff1ed] text-[#ff4017]">
                <Icon size={14} strokeWidth={1.7} />
              </span>
              {label}
            </div>
            <div className="flex items-end justify-between gap-2">
              <strong className="ss-display text-3xl">
                {loading || error ? "—" : value.toLocaleString()}
              </strong>
              <span className="text-[11px] text-[#71717a]">
                {loading ? "Loading…" : error ? "Unavailable" : note}
              </span>
            </div>
          </section>
        ))}
      </div>
      <div className="ss-card flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
        <label htmlFor="repository" className="text-sm font-medium">
          Select repository
        </label>
        <select
          id="repository"
          value={selectedRepo?.id ?? ""}
          className="h-11 min-w-[240px] cursor-pointer rounded-[10px] border border-[rgba(24,24,27,0.1)] bg-[#f4f4f5] px-4 text-sm"
          disabled={reposLoading || Boolean(reposError) || repos.length === 0}
          onChange={(event) => {
            const repository = repos.find(
              (repo) => String(repo.id) === event.target.value,
            );

            setSelectedRepo(repository ?? null);
            if (!repository) {
              setPrs([]);
              setPullsLoading(false);
              setPullsError(false);
            }
          }}
        >
          <option value="">Choose a repository</option>
          {repos.map((repo) => (
            <option key={repo.id} value={repo.id}>
              {repo.fullName}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-5 max-[700px]:gap-6 ">
        <Repositories
          repos={repos}
          loading={reposLoading}
          error={reposError}
          onRetry={() => setRepositoryRefresh((value) => value + 1)}
          onRemove={handleRemoveRepository}
          openPrStatus={openPrStatus}
          onOpenPullRequests={(repository) => {
            setPrs([]);
            setPullsLoading(true);
            setPullsError(false);
            setSelectedRepo({ ...repository });
            document.getElementById("open-pull-requests")?.scrollIntoView({
              behavior: "instant",
              block: "start",
            });
          }}
        />
        <PushedBranches repos={repos} onCreated={(repository) => {
          setPrs([]);
          setPullsLoading(true);
          setPullsError(false);
          setSelectedRepo({ ...repository });
          setOpenPrStatus((current) => ({ ...current, [repository.id]: true }));
          setPullRefresh((value) => value + 1);
          document.getElementById("open-pull-requests")?.scrollIntoView({ behavior: "instant", block: "start" });
        }} />
      </div>
      <section id="open-pull-requests" className="ss-card min-w-0 scroll-mt-6 p-5" aria-busy={pullsLoading}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-medium">Open Pull Requests</h2>
          <span className="rounded-full bg-[#fff1ed] px-2.5 py-1 text-xs text-[#ff4017]">
            Status
          </span>
        </div>
        {pullsLoading ? (
          <div
            className="flex min-h-[168px] items-center justify-center rounded-[24px] bg-[#f4f4f5] text-sm text-[#71717a]"
            role="status"
          >
            Loading pull requests…
          </div>
        ) : pullsError ? (
          <div
            className="flex min-h-[168px] flex-col items-center justify-center gap-2 rounded-[24px] bg-[#f4f4f5] px-3 py-6 text-center"
            role="status"
          >
            <GitPullRequest size={24} />
            <h3 className="text-sm font-medium">
              Pull requests are unavailable
            </h3>
            <p className="max-w-sm text-sm text-[#71717a]">
              We couldn’t load your GitHub pull requests. Please try again
              later.
            </p>
          </div>
        ) : prs.length === 0 ? (
          <div className="flex min-h-[168px] flex-col items-center justify-center gap-2 rounded-[24px] bg-[#f4f4f5] px-3 py-6 text-center">
            <GitPullRequest size={24} />
            <h3 className="text-sm font-medium">No open pull requests</h3>
            <p className="max-w-sm text-sm text-[#71717a]">
              {selectedRepo
                ? `GitHub reports no open pull requests for ${selectedRepo.fullName}. Pushing a branch alone does not create a pull request.`
                : "Choose a repository to view its open pull requests."}
            </p>
            {selectedRepo && (
              <button
                type="button"
                onClick={() => document.getElementById("pushed-branches")?.scrollIntoView({ behavior: "instant", block: "start" })}
                className="mt-1 cursor-pointer text-sm text-[#ff4017] underline"
              >
                Create a PR from a pushed branch above
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {prs.map((pr) => (
              <article
                key={pr.id}
                className="flex min-w-0 items-center gap-3 rounded-[20px] bg-[#f4f4f5] p-3.5"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#18181b] text-white">
                  <GitPullRequest size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-medium break-words">
                    <span className="text-[#71717a]">#{pr.number}</span>{" "}
                    {pr.title}
                  </h3>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#71717a]">
                    <span>{pr.head.ref}</span>
                    <ArrowRight size={12} />
                    <span>{pr.base.ref}</span>
                  </p>
                </div>
                <a href={pr.html_url}
                  target="_blank"
                  rel="noopener noreferrer" className="rounded-full bg-[#fff1ed] px-2.5 py-1 text-[11px] text-[#ff4017] cursor-pointer">
                  Review &amp; merge on GitHub
                </a>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
