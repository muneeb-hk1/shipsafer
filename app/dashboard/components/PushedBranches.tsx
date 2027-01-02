"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, GitBranch } from "lucide-react";
import type { Repository } from "./Repositories";

type Branch = { name: string; base: string; aheadBy: number; behindBy: number; sha: string };
type Snapshot = { branches: Branch[]; error: string | null };

export default function PushedBranches({ repos, onCreated }: {
  repos: Repository[];
  onCreated: (repository: Repository) => void;
}) {
  const [snapshots, setSnapshots] = useState<Record<number, Snapshot>>({});
  const [refresh, setRefresh] = useState(0);
  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [permissionSettingsUrl, setPermissionSettingsUrl] = useState<string | null>(null);
  const [needsReconnect, setNeedsReconnect] = useState(false);
  const mutationVersion = useRef(0);
  const mutationPending = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    let inFlight = false;
    async function load() {
      if (inFlight || document.visibilityState !== "visible") return;
      inFlight = true;
      const version = mutationVersion.current;
      try {
        const entries = await Promise.all(repos.map(async (repo) => {
          try {
            const query = new URLSearchParams({ owner: repo.owner, repo: repo.name });
            const response = await fetch(`/api/github/branches?${query}`, {
              signal: controller.signal, cache: "no-store",
            });
            const data = await response.json();
            if (!response.ok || !Array.isArray(data)) {
              throw new Error(typeof data?.error === "string" ? data.error : "Could not load pushed branches.");
            }
            return [repo.id, { branches: data as Branch[], error: null }] as const;
          } catch (error) {
            return [repo.id, { branches: [], error: error instanceof Error ? error.message : "Could not load branches." }] as const;
          }
        }));
        if (!controller.signal.aborted && version === mutationVersion.current) {
          setSnapshots(Object.fromEntries(entries));
        }
      } finally {
        inFlight = false;
      }
    }
    void load();
    const timer = window.setInterval(load, 30_000);
    window.addEventListener("focus", load);
    document.addEventListener("visibilitychange", load);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", load);
      document.removeEventListener("visibilitychange", load);
    };
  }, [repos, refresh]);

  async function createPullRequest(event: FormEvent, repo: Repository, branch: Branch) {
    event.preventDefault();
    if (mutationPending.current) return;
    mutationPending.current = true;
    setCreating(true);
    setCreateError(null);
    setPermissionSettingsUrl(null);
    setNeedsReconnect(false);
    try {
      const response = await fetch("/api/github/pulls/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner: repo.owner, repo: repo.name, head: branch.name, title, description }),
      });
      const data = await response.json();
      if (!response.ok) {
        if (typeof data?.settingsUrl === "string") {
          try {
            const url = new URL(data.settingsUrl);
            if (url.protocol === "https:" && url.hostname === "github.com" && !url.username && !url.password) {
              setPermissionSettingsUrl(url.toString());
            }
          } catch { /* Ignore invalid action URLs. */ }
        }
        setNeedsReconnect([401, 403, 409].includes(response.status));
        throw new Error(typeof data?.error === "string" ? data.error : "Could not create the pull request.");
      }
      mutationVersion.current++;
      setSnapshots((current) => ({
        ...current,
        [repo.id]: { branches: (current[repo.id]?.branches ?? []).filter((item) => item.name !== branch.name), error: null },
      }));
      setEditing(null);
      setRefresh((value) => value + 1);
      onCreated(repo);
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : "Could not create the pull request.");
    } finally {
      mutationPending.current = false;
      setCreating(false);
    }
  }

  const loading = repos.some((repo) => !snapshots[repo.id]);
  const branches = repos.flatMap((repo) => (snapshots[repo.id]?.branches ?? []).map((branch) => ({ repo, branch })));
  const errors = repos.filter((repo) => snapshots[repo.id]?.error);

  return (
    <section id="pushed-branches" className="ss-card min-w-0 scroll-mt-6 p-5" aria-busy={loading}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-medium">Pushed branches</h2>
        <button type="button" onClick={() => setRefresh((value) => value + 1)} disabled={creating} className="cursor-pointer rounded-full bg-[#fff1ed] px-3 py-1 text-xs text-[#ff4017] disabled:opacity-50">Refresh branches</button>
      </div>
      <p className="mb-4 text-sm text-[#71717a]">Branches with new commits and no open PR into the default branch. Updates every 30 seconds.</p>
      {createError && (
        <div role="alert" className="mb-3 text-sm text-red-600">
          <p>{createError}</p>
          <div className="mt-2 flex flex-wrap gap-4">
            {permissionSettingsUrl && <a href={permissionSettingsUrl} target="_blank" rel="noopener noreferrer" className="underline">Review installation permissions</a>}
            {needsReconnect && <a href="/api/github/connect" className="underline">Reconnect GitHub</a>}
          </div>
        </div>
      )}
      {errors.map((repo) => (
        <div key={repo.id} role="alert" className="mb-3 text-sm text-red-600">
          <p>{repo.fullName}: {snapshots[repo.id].error}</p>
          <a href="/api/github/connect" className="mt-1 inline-block underline">Reconnect GitHub</a>
        </div>
      ))}
      {loading && <p role="status" className="py-4 text-sm text-[#71717a]">Checking pushed branches…</p>}
      {!loading && !branches.length && !errors.length && <p className="rounded-[20px] bg-[#f4f4f5] px-4 py-6 text-sm text-[#71717a]">No branches waiting for a pull request.</p>}
      <div className="flex flex-col gap-3">
        {branches.map(({ repo, branch }) => {
          const key = `${repo.id}:${branch.name}`;
          return (
            <article key={key} className="rounded-[20px] bg-[#f4f4f5] p-4">
              <div className="flex flex-wrap items-center gap-3">
                <GitBranch size={18} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium break-words">{repo.fullName}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-[#71717a]"><span>{branch.name}</span><ArrowRight size={12} /><span>{branch.base}</span><span>· {branch.aheadBy} new commits</span></p>
                </div>
                {editing !== key && <button type="button" disabled={creating} onClick={() => {
                  setEditing(key);
                  setTitle(branch.name.replace(/[-_]/g, " "));
                  setDescription("");
                  setCreateError(null);
                  setPermissionSettingsUrl(null);
                  setNeedsReconnect(false);
                }} className="cursor-pointer rounded-full bg-[#ff4017] px-3 py-1.5 text-xs text-white disabled:opacity-50">Create PR</button>}
              </div>
              {editing === key && (
                <form onSubmit={(event) => void createPullRequest(event, repo, branch)} className="mt-4 flex flex-col gap-3">
                  <label className="flex flex-col gap-1 text-sm">PR title<input required maxLength={256} value={title} onChange={(event) => setTitle(event.target.value)} disabled={creating} className="rounded-[10px] border border-black/10 bg-white px-3 py-2" /></label>
                  <label className="flex flex-col gap-1 text-sm">Description (optional)<textarea maxLength={65536} value={description} onChange={(event) => setDescription(event.target.value)} disabled={creating} rows={3} className="rounded-[10px] border border-black/10 bg-white px-3 py-2" /></label>
                  <div className="flex gap-2">
                    <button type="submit" disabled={creating || !title.trim()} className="cursor-pointer rounded-full bg-[#ff4017] px-4 py-2 text-sm text-white disabled:opacity-50">{creating ? "Creating PR…" : "Create pull request"}</button>
                    <button type="button" disabled={creating} onClick={() => setEditing(null)} className="cursor-pointer rounded-full bg-white px-4 py-2 text-sm disabled:opacity-50">Cancel</button>
                  </div>
                </form>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
