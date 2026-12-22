/* Run with: node --test tests/github.test.mjs */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function setup(env = {}) {
  const clients = [];
  const installations = [];
  const client = { request: async () => ({ data: [] }) };
  const modules = {
    octokit: { App: class {
      constructor(options) { clients.push(options); }
      async getInstallationOctokit(id) {
        installations.push(id);
        return client;
      }
    } },
  };
  function load(file) {
    const source = fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
    const compiled = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    }).outputText;
    const exports = {};
    vm.runInNewContext(compiled, {
      exports, require: (name) => {
        assert.ok(modules[name], `Unexpected import: ${name}`);
        return modules[name];
      }, process: { env }, Response,
    }, { filename: file });
    return exports;
  }
  const github = load("lib/github.ts");
  modules["@/lib/github"] = github;
  return { ...github, clients, installations, client, load };
}

const credentials = {
  GITHUB_APP_ID: "123",
  GITHUB_PRIVATE_KEY: "PEM\\nPRIVATE\\nKEY",
  GITHUB_INSTALLATION_ID: "456",
};

test("build-time imports succeed without GitHub secrets", () => {
  const s = setup();
  s.load("app/api/github/commits/route.ts");
  s.load("app/api/github/pulls/recent/route.ts");
  assert.equal(s.clients.length, 0);
});

test("missing configuration fails only on request and names missing settings", async () => {
  const s = setup();
  await assert.rejects(s.getGitHubClient(),
    /GitHub App configuration missing: GITHUB_APP_ID, GITHUB_PRIVATE_KEY, GITHUB_INSTALLATION_ID/);
  assert.equal(s.clients.length, 0);
  const response = await s.load("app/api/github/commits/route.ts").GET();
  assert.equal(response.status, 500);
  assert.match((await response.json()).error, /GitHub App configuration missing/);
});

test("invalid IDs are rejected before initializing Octokit", async () => {
  for (const name of ["GITHUB_APP_ID", "GITHUB_INSTALLATION_ID"]) {
    for (const value of ["0", "-1", "1.5", "abc", "Infinity", "9007199254740992"]) {
      const s = setup({ ...credentials, [name]: value });
      await assert.rejects(s.getGitHubClient(), new RegExp(`${name} must be a positive integer`));
      assert.equal(s.clients.length, 0);
    }
  }
});

test("runtime credentials normalize escaped and actual PEM line breaks", async () => {
  for (const key of [credentials.GITHUB_PRIVATE_KEY, "PEM\nPRIVATE\nKEY"]) {
    const s = setup({ ...credentials, GITHUB_PRIVATE_KEY: key });
    assert.equal(await s.getGitHubClient(), s.client);
    assert.equal(s.clients[0].appId, "123");
    assert.equal(s.clients[0].privateKey, "PEM\nPRIVATE\nKEY");
    assert.equal(s.installations[0], 456);
  }
});

test("credentials can be supplied after the module was imported", async () => {
  const env = {};
  const s = setup(env);
  Object.assign(env, credentials);
  await s.getGitHubClient();
  assert.equal(s.clients.length, 1);
});
