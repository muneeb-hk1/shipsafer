import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function setup() {
  let userId = "alice";
  let upstreamStatus;
  let admin = true;
  let selection = "selected";
  let suspended = false;
  const deletes = [];
  const repos = [
    { id: 1, name: "dolphin", full_name: "cssbackup/dolphin", private: true, html_url: "", owner: { login: "cssbackup" } },
    { id: 2, name: "test_cli", full_name: "cssbackup/test_cli", private: false, html_url: "", owner: { login: "cssbackup" } },
  ];
  const repositoriesByUser = new Map([["alice", [...repos]], ["bob", [...repos]]]);
  const modules = {
    "next-auth/next": { getServerSession: async () => userId ? { user: { id: userId } } : null },
    "@/auth": { authOptions: {} },
    "@/lib/github-user": {
      GitHubConnectionError: class extends Error {},
      getGitHubClientForUser: async () => ({
        paginate: async (path) => path === "GET /user/installations"
          ? [{ id: 10, repository_selection: selection, suspended_at: suspended ? "2027-01-02" : null }]
          : repositoriesByUser.get(userId).map((repo) => ({ ...repo, permissions: { admin } })),
        request: async (path, options) => {
          assert.equal(path, "DELETE /user/installations/{installation_id}/repositories/{repository_id}");
          assert.equal(options.installation_id, 10);
          if (upstreamStatus) throw { status: upstreamStatus };
          deletes.push({ path, ...options });
          repositoriesByUser.set(userId, repositoriesByUser.get(userId).filter((repo) => repo.id !== options.repository_id));
          return { status: 204 };
        },
      }),
    },
  };
  const source = fs.readFileSync(new URL("../app/api/github/repositories/route.ts", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, { exports, require: (name) => {
    assert.ok(modules[name], `Unexpected import: ${name}`);
    return modules[name];
  }, Response, URL, console });
  return {
    get: exports.GET,
    remove: (body, origin = "http://localhost:3000") => exports.DELETE(new Request("http://localhost:3000/api/github/repositories", {
      method: "DELETE", headers: { "Content-Type": "application/json", origin }, body: JSON.stringify(body),
    })),
    deletes,
    signIn: (id) => { userId = id; },
    deny: (status) => { upstreamStatus = status; },
    setAdmin: (value) => { admin = value; },
    setSelection: (value) => { selection = value; },
    suspend: () => { suspended = true; },
  };
}

test("removal revokes GitHub app access and subsequent refreshes reflect GitHub", async () => {
  const s = setup();
  assert.equal((await (await s.get()).json()).length, 2);
  assert.equal((await s.remove({ repositoryId: 1 })).status, 204);
  for (let refresh = 0; refresh < 2; refresh++) {
    assert.deepEqual((await (await s.get()).json()).map((repo) => repo.fullName), ["cssbackup/test_cli"]);
  }
  assert.equal((await s.remove({ repositoryId: 1 })).status, 404);
  assert.equal(s.deletes.length, 1);
  assert.equal(s.deletes[0].repository_id, 1);
  assert.equal(s.deletes[0].headers["X-GitHub-Api-Version"], "2026-03-10");
});

test("installation discovery uses the signed-in user's GitHub access", async () => {
  const s = setup();
  await s.remove({ repositoryId: 1 });
  s.signIn("bob");
  assert.equal((await (await s.get()).json()).length, 2);
  await s.remove({ repositoryId: 2 });
  s.signIn("alice");
  assert.deepEqual((await (await s.get()).json()).map((repo) => repo.id), [2]);
});

test("unauthenticated and cross-origin removal requests are rejected", async () => {
  const s = setup();
  assert.equal((await s.remove({ repositoryId: 1 }, "https://other.example")).status, 403);
  s.signIn(null);
  assert.equal((await s.remove({ repositoryId: 1 })).status, 401);
  assert.deepEqual(s.deletes, []);
});

test("invalid IDs and GitHub failures do not hide a repository", async () => {
  const s = setup();
  for (const repositoryId of [null, "1", 0, -1, 1.5]) {
    assert.equal((await s.remove({ repositoryId })).status, 400);
  }
  s.deny(403);
  const denied = await s.remove({ repositoryId: 1 });
  assert.equal(denied.status, 403);
  assert.match((await denied.json()).error, /installation repository access/);
  assert.equal((await (await s.get()).json()).length, 2);
  assert.deepEqual(s.deletes, []);
});

test("non-admin users, all-repository installs and suspended installs cannot revoke access", async () => {
  const s = setup();
  s.setAdmin(false);
  assert.equal((await s.remove({ repositoryId: 1 })).status, 403);
  s.setAdmin(true);
  s.setSelection("all");
  assert.equal((await s.remove({ repositoryId: 1 })).status, 422);
  s.setSelection("selected");
  s.suspend();
  assert.equal((await s.remove({ repositoryId: 1 })).status, 404);
  assert.deepEqual(s.deletes, []);
});

test("arbitrary repository and installation IDs cannot trigger a GitHub removal", async () => {
  const s = setup();
  assert.equal((await s.remove({ repositoryId: 999, installationId: 999 })).status, 404);
  assert.deepEqual(s.deletes, []);
});

test("GitHub last-repository restriction and expired tokens return actionable errors", async () => {
  const s = setup();
  for (const [status, message] of [[422, /at least one repository/], [401, /Reconnect GitHub/], [429, /limited requests/]]) {
    s.deny(status);
    const response = await s.remove({ repositoryId: 1 });
    assert.equal(response.status, status);
    assert.match((await response.json()).error, message);
    assert.equal((await (await s.get()).json()).length, 2);
  }
});
