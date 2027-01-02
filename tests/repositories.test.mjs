/* Run with: node --test tests/repositories.test.mjs */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const require = createRequire(import.meta.url);
const source = fs.readFileSync(new URL("../app/dashboard/components/Repositories.tsx", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
    jsx: ts.JsxEmit.ReactJSX,
  },
}).outputText;
const exports = {};
vm.runInNewContext(compiled, { exports, require });
const Repositories = exports.default;

function render(error, repos = [], openPrStatus = {}) {
  return renderToStaticMarkup(createElement(Repositories, {
    error, repos, loading: false, openPrStatus, onOpenPullRequests() {}, onRetry() {}, async onRemove() {},
  }));
}

test("missing account link offers authorization instead of a generic failure", () => {
  const html = render("GITHUB_CONNECTION_REQUIRED");
  assert.match(html, /Connect your GitHub account/);
  assert.match(html, /href="\/api\/github\/connect"/);
  assert.doesNotMatch(html, /Repositories are unavailable|Try again/);
});

function removalButton(confirmed, onRemove) {
  const componentExports = {};
  vm.runInNewContext(compiled, {
    exports: componentExports,
    require: (name) => name === "react"
      ? { useState: (initial) => [initial, () => {}] }
      : require(name),
    window: { confirm: () => confirmed },
  });
  const tree = componentExports.default({
    repos: [{ id: 1, name: "dolphin", fullName: "cssbackup/dolphin", private: true, owner: "cssbackup" }],
    loading: false, error: null, openPrStatus: {}, onOpenPullRequests() {}, onRetry() {}, onRemove,
  });
  function find(node) {
    if (!node || typeof node !== "object") return;
    if (node.type === "button") return node;
    const children = node.props?.children;
    for (const child of [children].flat(Infinity)) {
      const button = find(child);
      if (button) return button;
    }
  }
  return find(tree);
}

test("Cancel keeps the repository and OK removes it exactly once", async () => {
  const removed = [];
  const onRemove = async (id) => { removed.push(id); };
  removalButton(false, onRemove).props.onClick();
  await Promise.resolve();
  assert.deepEqual(removed, []);
  removalButton(true, onRemove).props.onClick();
  await Promise.resolve();
  assert.deepEqual(removed, [1]);
});

test("expired or revoked authorization offers reconnection", () => {
  const html = render("GITHUB_RECONNECT_REQUIRED");
  assert.match(html, /Reconnect GitHub/);
  assert.match(html, /href="\/api\/github\/connect"/);
  assert.match(html, /authorization needs to be renewed/);
});

test("temporary failures offer retry instead of asking for authorization", () => {
  const html = render("Failed to fetch repositories");
  assert.match(html, /Repositories are unavailable/);
  assert.match(html, /<button[^>]*>Try again<\/button>/);
  assert.doesNotMatch(html, /href="\/api\/github\/connect"/);
});

test("connected repositories display the selected public and private repositories", () => {
  const html = render(null, [
    { id: 1, name: "dolphin", fullName: "cssbackup/dolphin", private: true, owner: "cssbackup" },
    { id: 2, name: "test_cli", fullName: "cssbackup/test_cli", private: false, owner: "cssbackup" },
  ]);
  assert.match(html, /cssbackup\/dolphin/);
  assert.match(html, /cssbackup\/test_cli/);
  assert.match(html, /Private/);
  assert.match(html, /Public/);
  assert.doesNotMatch(html, /No connected repositories|Repositories are unavailable/);
});

test("repository cards distinguish open, empty, loading and unavailable PR statuses", () => {
  const repos = [{ id: 2, name: "test_cli", fullName: "cssbackup/test_cli", private: false, owner: "cssbackup" }];
  const open = render(null, repos, { 2: true });
  assert.match(open, /aria-label="View open pull requests for cssbackup\/test_cli"/);
  assert.doesNotMatch(open, /No open PRs|Checking PRs|PR status unavailable/);
  assert.match(render(null, repos, { 2: false }), /No open PRs/);
  assert.match(render(null, repos, { 2: null }), /PR status unavailable/);
  assert.match(render(null, repos), /Checking PRs/);
});
