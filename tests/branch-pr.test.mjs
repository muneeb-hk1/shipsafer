import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { Octokit } from "octokit";

function setup() {
  let userId = "alice";
  let ahead = 2;
  let failure;
  let connected = true;
  let pullPermission = "write";
  let connectionError;
  const created = [];
  const requests = [];
  const existing = [];
  const repository = { id: 42, full_name: "cssbackup/test_cli", default_branch: "main" };
  const octokit = {
    paginate: async (path) => {
      requests.push(path);
      if (path === "GET /user/installations") return [{
        id: 10, app_slug: "shipsaferauth", account: { login: "cssbackup" },
        html_url: "https://github.com/settings/installations/10",
        permissions: { contents: "write", pull_requests: pullPermission },
      }];
      if (path === "GET /user/installations/{installation_id}/repositories") return connected ? [repository] : [];
      if (path === "GET /repos/{owner}/{repo}/branches") return ["main", "test#2", "feature/login", "synced", "already-open"].map((name) => ({ name, commit: { sha: "abc" } }));
      if (path === "GET /repos/{owner}/{repo}/pulls") return [{ head: { ref: "already-open", repo: { id: 42 } }, base: { ref: "main" } }];
      throw new Error(`Unexpected paginate: ${path}`);
    },
    request: async (path, options) => {
      requests.push({ path, ...options });
      if (failure) throw { status: failure };
      if (path === "GET /repos/{owner}/{repo}") return { data: repository };
      if (path === "GET /repos/{owner}/{repo}/branches/{branch}") return { data: { name: options.branch } };
      if (path === "GET /repos/{owner}/{repo}/compare/{basehead}") return { data: { ahead_by: options.basehead.endsWith("...synced") ? 0 : ahead, behind_by: 1 } };
      if (path === "GET /repos/{owner}/{repo}/pulls") return { data: existing };
      if (path === "POST /repos/{owner}/{repo}/pulls") {
        created.push(options);
        return { data: { id: 123, number: 2, title: options.title, head: { ref: options.head }, base: { ref: options.base } } };
      }
      throw new Error(`Unexpected request: ${path}`);
    },
  };
  class GitHubConnectionError extends Error {
    constructor(code) { super(code); this.code = code; }
  }
  const modules = {
    "next-auth/next": { getServerSession: async () => userId ? { user: { id: userId } } : null },
    "@/auth": { authOptions: {} },
    "@/lib/github-user": { GitHubConnectionError, getGitHubClientForUser: async (id) => {
      assert.equal(id, "alice");
      if (connectionError) throw new GitHubConnectionError(connectionError);
      return octokit;
    } },
  };
  function load(path) {
    const source = fs.readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
    const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
    const exports = {};
    vm.runInNewContext(compiled, { exports, URL, Response, require: (name) => {
      assert.ok(modules[name], `Unexpected import: ${name}`);
      return modules[name];
    } });
    return exports;
  }
  modules["@/lib/github-repository"] = load("lib/github-repository.ts");
  const branches = load("app/api/github/branches/route.ts").GET;
  const create = load("app/api/github/pulls/create/route.ts").POST;
  return {
    created, requests, existing,
    get: (repo = "test_cli") => branches(new Request(`http://localhost:3000/api/github/branches?owner=cssbackup&repo=${repo}`)),
    post: (body = {}, origin = "http://localhost:3000") => create(new Request("http://localhost:3000/api/github/pulls/create", {
      method: "POST", headers: { "Content-Type": "application/json", origin },
      body: JSON.stringify({ owner: "cssbackup", repo: "test_cli", head: "test#2", title: "Update homepage", ...body }),
    })),
    signOut: () => { userId = null; },
    disconnect: () => { connected = false; },
    setAhead: (value) => { ahead = value; },
    deny: (status) => { failure = status; },
    setPullPermission: (value) => { pullPermission = value; },
    expireConnection: () => { connectionError = "GITHUB_RECONNECT_REQUIRED"; },
  };
}

test("pushed branch list excludes default, unchanged and already-open PR branches", async () => {
  const s = setup();
  const response = await s.get();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.deepEqual((await response.json()).map((branch) => branch.name), ["test#2", "feature/login"]);
});

test("creating a PR uses the connected user's repository and server-derived default branch", async () => {
  const s = setup();
  const response = await s.post({ description: "Review these changes", base: "untrusted-base" });
  assert.equal(response.status, 201);
  assert.equal((await response.json()).number, 2);
  assert.equal(s.created.length, 1);
  assert.equal(s.created[0].head, "test#2");
  assert.equal(s.created[0].base, "main");
  assert.equal(s.created[0].body, "Review these changes");
});

test("existing PRs are returned without creating a duplicate", async () => {
  const s = setup();
  s.existing.push({ id: 123, number: 2 });
  assert.equal((await s.post()).status, 200);
  assert.equal(s.created.length, 0);
});

test("disconnected repositories, signed-out users and cross-origin requests cannot create PRs", async () => {
  const s = setup();
  assert.equal((await s.post({}, "https://other.example")).status, 403);
  s.disconnect();
  assert.equal((await s.get()).status, 404);
  assert.equal((await s.post()).status, 404);
  s.signOut();
  assert.equal((await s.get()).status, 401);
  assert.equal((await s.post()).status, 401);
  assert.equal(s.created.length, 0);
});

test("invalid inputs, default branches and branches without new commits cannot create PRs", async () => {
  const s = setup();
  for (const body of [{ title: " " }, { title: "x".repeat(257) }, { head: "" }, { description: 42 }, { owner: "../other" }, { head: "main" }]) {
    assert.equal((await s.post(body)).status, 400);
  }
  s.setAhead(0);
  assert.equal((await s.post()).status, 422);
  assert.equal(s.created.length, 0);
});

test("GitHub permission failures are visible without exposing credentials", async () => {
  const s = setup();
  s.deny(403);
  const response = await s.post();
  assert.equal(response.status, 403);
  assert.match((await response.json()).error, /Pull requests write permission/);
  assert.equal(s.created.length, 0);
});

test("Contents write alone cannot create a PR and the error identifies the connected app", async () => {
  const s = setup();
  s.setPullPermission("read");
  const response = await s.post();
  assert.equal(response.status, 403);
  const data = await response.json();
  assert.equal(data.code, "GITHUB_PULL_REQUEST_WRITE_REQUIRED");
  assert.match(data.error, /shipsaferauth has Pull requests: read/);
  assert.match(data.error, /Contents permission does not grant PR creation access/);
  assert.equal(data.settingsUrl, "https://github.com/settings/installations/10");
  assert.equal(s.created.length, 0);
});

test("expired saved tokens request reconnection instead of reporting missing permissions", async () => {
  const s = setup();
  s.expireConnection();
  const response = await s.post();
  assert.equal(response.status, 409);
  const data = await response.json();
  assert.equal(data.code, "GITHUB_RECONNECT_REQUIRED");
  assert.match(data.error, /expired/);
  assert.equal(s.created.length, 0);
});

test("Octokit encodes hash characters in branch comparison URLs", async () => {
  let requestedUrl;
  const octokit = new Octokit({ request: { fetch: async (url) => {
    requestedUrl = String(url);
    return new Response(JSON.stringify({ ahead_by: 2 }), { headers: { "Content-Type": "application/json" } });
  } } });
  await octokit.request("GET /repos/{owner}/{repo}/compare/{basehead}", { owner: "cssbackup", repo: "test_cli", basehead: "main...test#2" });
  assert.match(requestedUrl, /test%232/);
});
