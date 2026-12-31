"use client";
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

type RepositoriesProps = { repos: Repository[]; loading: boolean; error: boolean };

export default function Repositories({ repos, loading, error }: RepositoriesProps) {
  return (
    <section className="ss-card min-w-0 p-5" aria-busy={loading}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-medium">Connected Repositories</h2>
        <a href={installationUrl} className="flex items-center gap-1 px-3 rounded-full bg-[#fff1ed] px-2.5 py-1 text-xs text-[#ff4017]">Add Repository <ArrowDownToLine className="size-3" /></a>

      </div>
      {loading ? (
        <div className="flex min-h-[168px] flex-col items-center justify-center gap-2 rounded-[24px] bg-[#f4f4f5] px-3 py-6 text-center text-sm text-[#71717a]" role="status">Loading repositories…</div>
      ) : error ? (
        <div className="flex min-h-[168px] flex-col items-center justify-center gap-2 rounded-[24px] bg-[#f4f4f5] px-3 py-6 text-center" role="status">
          <FolderGit2 size={24} />
          <h3 className="text-sm font-medium">Repositories are unavailable</h3>
          <p className="max-w-sm text-sm text-[#71717a]">We couldn’t load your connected repositories. Please try again later.</p>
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
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-[11px] ${repo.private ? "bg-white text-[#18181b]" : "bg-[#fff1ed] text-[#ff4017]"}`}>
                    {repo.private ? "Private" : "Public"}
                  </span>
                  <a href={installationUrl} target="_blank" rel="noopener noreferrer" className="rounded-full px-2.5 py-1 text-[12px] text-white bg-black/30 hover:text-white cursor-pointer">Remove</a>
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
