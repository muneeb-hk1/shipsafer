"use client";
import { useState } from "react";
import { FolderGit2, Globe2, LockKeyhole } from "lucide-react";
import { ArrowDownToLine } from "lucide-react";
const installationUrl = "https://github.com/apps/shipsaferauth/installations/new";

export type Repository = {
  id: number;
  name: string;
  fullName: string;
  private: boolean;
  url: string;
  owner: string;
};

type RepositoriesProps = {
  repos: Repository[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onRemove: (repositoryId: number) => Promise<void>;
  openPrStatus: Record<number, boolean | null>;
  onOpenPullRequests: (repository: Repository) => void;
};

export default function Repositories({ repos, loading, error, onRetry, onRemove, openPrStatus, onOpenPullRequests }: RepositoriesProps) {
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);

  async function removeRepository(repo: Repository) {
    if (!window.confirm(`Remove ShipSafer’s access to ${repo.fullName} on GitHub and remove it from the dashboard? The repository and its code will stay on GitHub.`)) return;
    setRemovingId(repo.id);
    setRemoveError(null);
    try {
      await onRemove(repo.id);
    } catch (error) {
      setRemoveError(error instanceof Error ? error.message : `Could not remove ${repo.fullName}. Please try again.`);
    } finally {
      setRemovingId(null);
    }
  }
  const needsConnection = error === "GITHUB_CONNECTION_REQUIRED";
  const needsReconnect = error === "GITHUB_RECONNECT_REQUIRED";
  const needsAuthorization = needsConnection || needsReconnect;

  return (
    <section id="open-pull-requests" className="ss-card min-w-0 p-5" aria-busy={loading}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-medium">Connected Repositories</h2>
        <a href={needsAuthorization ? "/api/github/connect" : installationUrl} className="flex items-center gap-1 rounded-full bg-[#fff1ed] px-2.5 py-1 text-xs text-[#ff4017]">{needsAuthorization ? (needsReconnect ? "Reconnect GitHub" : "Connect GitHub") : "Add Repository"} <ArrowDownToLine className="size-3" /></a>

      </div>
      {removeError && (
        <div role="alert" className="mb-4 text-sm text-red-600">
          <p>{removeError}</p>
          <a href={installationUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block underline">Manage GitHub access</a>
        </div>
      )}
      {loading ? (
        <div className="flex min-h-[168px] flex-col items-center justify-center gap-2 rounded-[24px] bg-[#f4f4f5] px-3 py-6 text-center text-sm text-[#71717a]" role="status">Loading repositories…</div>
      ) : error ? (
        <div className="flex min-h-[168px] flex-col items-center justify-center gap-2 rounded-[24px] bg-[#f4f4f5] px-3 py-6 text-center" role="status">
          <FolderGit2 size={24} />
          <h3 className="text-sm font-medium">{needsConnection ? "Connect your GitHub account" : needsReconnect ? "Reconnect your GitHub account" : "Repositories are unavailable"}</h3>
          <p className="max-w-sm text-sm text-[#71717a]">{needsConnection ? "Connect the GitHub account where you installed ShipSafer to load your selected repositories." : needsReconnect ? "Your GitHub authorization needs to be renewed to load your selected repositories." : "We couldn’t load your connected repositories. Please try again."}</p>
          {needsAuthorization ? (
            <a href="/api/github/connect" className="mt-2 rounded-full bg-[#ff4017] px-4 py-2 text-sm text-white">{needsReconnect ? "Reconnect GitHub" : "Connect GitHub"}</a>
          ) : (
            <button type="button" onClick={onRetry} className="mt-2 cursor-pointer rounded-full bg-[#18181b] px-4 py-2 text-sm text-white">Try again</button>
          )}
        </div>
      ) : repos.length === 0 ? (
        <div className="flex min-h-[168px] flex-col items-center justify-center gap-2 rounded-[24px] bg-[#f4f4f5] px-3 py-6 text-center">
          <FolderGit2 size={24} />
          <h3 className="text-sm font-medium">No connected repositories</h3>
          <p className="max-w-sm text-sm text-[#71717a]">Your connected GitHub repositories will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 max-[700px]:grid-cols-1">
          {repos.map((repo) => (
            <article key={repo.id} className="min-w-0 rounded-[24px] bg-[#f4f4f5] p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="grid size-8 place-items-center rounded-full bg-[#18181b] text-white">
                  <FolderGit2 size={16} strokeWidth={1.6} />
                </span>
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {openPrStatus[repo.id] === true ? (
                    <button
                      type="button"
                      onClick={() => onOpenPullRequests(repo)}
                      className="cursor-pointer rounded-full bg-green-100 px-2.5 py-1 text-xs text-green-700"
                      aria-label={`View open pull requests for ${repo.fullName}`}
                    >
                      Open PR
                    </button>
                  ) : (
                    <span className="text-xs text-[#71717a]">
                      {openPrStatus[repo.id] === false
                        ? "No open PRs"
                        : openPrStatus[repo.id] === null
                          ? "PR status unavailable"
                          : "Checking PRs…"}
                    </span>
                  )}
                  <span className={`rounded-full px-2.5 py-1 text-[11px] ${repo.private ? "bg-white text-[#18181b]" : "bg-[#fff1ed] text-[#ff4017]"}`}>
                    {repo.private ? "Private" : "Public"}
                  </span>
                  <button type="button" disabled={removingId !== null} className="rounded-full px-2.5 py-1 text-[12px] text-white bg-black/30 hover:text-white cursor-pointer disabled:opacity-50 disabled:cursor-wait" onClick={() => void removeRepository(repo)}>
                    {removingId === repo.id ? "Removing…" : "Remove"}
                  </button>
                </div>
              </div>

              <h3 className="text-sm font-medium break-words">{repo.name}</h3>
              <p className="mt-1 text-xs text-[#71717a] break-words">{repo.fullName}</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-2xl bg-white p-3">
                  <span className="text-[11px] text-[#71717a]">Owner</span>
                  <strong className="mt-1 block text-xs font-medium break-words">{repo.owner}</strong>
                </div>
                <div className="rounded-2xl bg-white p-3">
                  <span className="text-[11px] text-[#71717a]">Visibility</span>
                  <strong className="mt-1 flex items-center gap-1.5 text-xs font-medium">
                    {repo.private ? <LockKeyhole size={13} /> : <Globe2 size={13} />}
                    {repo.private ? "Private" : "Public"}
                  </strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
