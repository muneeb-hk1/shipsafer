"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  FolderGit2,
  GitPullRequest,
  Globe2,
  LockKeyhole,
} from "lucide-react";
import Repositories, { type Repository } from "./Repositories";

type PullRequest = {
  id: number;
  number: number;
  title: string;
  head: { ref: string };
  base: { ref: string };
};

export default function Hero() {
  const [prs, setPrs] = useState<PullRequest[]>([]);
  const [repos, setRepos] = useState<Repository[]>([]);
  const [pullsLoading, setPullsLoading] = useState(true);
  const [reposLoading, setReposLoading] = useState(true);
  const [pullsError, setPullsError] = useState(false);
  const [reposError, setReposError] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null);
  // const [selectedFullName, setSelectedFullName] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function load<T>(
      url: string,
      setData: (data: T[]) => void,
      setError: (error: boolean) => void,
      setLoading: (loading: boolean) => void,
    ) {
      try {
        const response = await fetch(url, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok || !Array.isArray(data))
          throw new Error("Unable to load GitHub data");
        if (controller.signal.aborted) return;
        setData(data);
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    // void load<PullRequest>("/api/github/pulls", setPrs, setPullsError, setPullsLoading);
    void load<Repository>(
      "/api/github/repositories",
      (repositories) => {
        setRepos(repositories);
        setSelectedRepo(repositories[0] ?? null);
      },
      setReposError,
      setReposLoading,
    );
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedRepo) {
      setPrs([]);
      setPullsLoading(false);
      setPullsError(false);
      return;
    }

    const controller = new AbortController();

    async function loadPullRequests(repository: Repository) {
      setPrs([]);
      setPullsLoading(true);
      setPullsError(false);

      try {
        const query = new URLSearchParams({
          owner: repository.owner,
          repo: repository.name,
        });

        const response = await fetch(`/api/github/pulls?${query.toString()}`, {
          signal: controller.signal,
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
        }
      } catch {
        if (!controller.signal.aborted) {
          setPullsError(true);
        }
      } finally {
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

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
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
          disabled={reposLoading || reposError || repos.length === 0}
          onChange={(event) => {
            const repository = repos.find(
              (repo) => String(repo.id) === event.target.value,
            );

            setSelectedRepo(repository ?? null);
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
      <Repositories repos={repos} loading={reposLoading} error={reposError} />
      <section className="ss-card min-w-0 p-5" aria-busy={pullsLoading}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-medium">Open Pull Requests</h2>
          <span className="rounded-full bg-[#fff1ed] px-2.5 py-1 text-xs text-[#ff4017]">
            Live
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
              Open pull requests will appear here.
            </p>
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
                <span className="rounded-full bg-[#fff1ed] px-2.5 py-1 text-[11px] text-[#ff4017]">
                  Open
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
