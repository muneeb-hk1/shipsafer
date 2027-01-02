import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const compiled = ts.transpileModule(fs.readFileSync(new URL("../app/dashboard/components/Hero.tsx", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function setup({ initiallyEmpty = false } = {}) {
  const hooks = [];
  const effects = [];
  const timers = new Set();
  const listeners = { window: new Map(), document: new Map() };
  const requests = [];
  const deferred = [];
  const scrolls = [];
  let deferPulls = false;
  let cursor = 0;
  let dirty = true;
  let tree;
  const repos = [
    { id: 1, owner: "cssbackup", name: "dolphin", fullName: "cssbackup/dolphin", private: true },
    { id: 2, owner: "cssbackup", name: "test_cli", fullName: "cssbackup/test_cli", private: false },
  ];
  const examplePull = { id: 10, number: 1, title: "Update homepage", html_url: "https://github.com/cssbackup/test_cli/pull/1", head: { ref: "feature" }, base: { ref: "main" } };
  let pulls = initiallyEmpty ? [] : [examplePull];
  function events(target) {
    return {
      addEventListener(type, listener) {
        if (!listeners[target].has(type)) listeners[target].set(type, new Set());
        listeners[target].get(type).add(listener);
      },
      removeEventListener(type, listener, options) {
        assert.notEqual(typeof options, "function", "Listener cleanup must pass one listener per call");
        listeners[target].get(type)?.delete(listener);
      },
    };
  }
  function RepositoryCards() {}
  const modules = {
    react: {
      useState(initial) {
        const index = cursor++;
        hooks[index] ??= { value: initial };
        return [hooks[index].value, (next) => {
          const value = typeof next === "function" ? next(hooks[index].value) : next;
          if (!Object.is(value, hooks[index].value)) {
            hooks[index].value = value;
            dirty = true;
          }
        }];
      },
      useRef(initial) {
        const index = cursor++;
        hooks[index] ??= { current: initial };
        return hooks[index];
      },
      useEffect(effect, deps) {
        const index = cursor++;
        const previous = hooks[index];
        if (!previous || deps.some((dep, i) => !Object.is(dep, previous.deps[i]))) {
          effects.push(() => {
            previous?.cleanup?.();
            hooks[index] = { deps, cleanup: effect() };
          });
        }
      },
    },
    "./Repositories": { default: RepositoryCards },
    "./PushedBranches": { default: function PushedBranches() {} },
  };
  const exports = {};
  vm.runInNewContext(compiled, {
    exports,
    require: (name) => modules[name] ?? require(name),
    AbortController, URLSearchParams,
    document: {
      ...events("document"), visibilityState: "visible",
      getElementById: (id) => find((node) => node.props?.id === id)
        ? { scrollIntoView: (options) => {
          assert.equal(options.behavior, "instant", "Dashboard navigation must not animate");
          scrolls.push(id);
        } } : null,
    },
    window: {
      ...events("window"),
      setInterval: (fn) => { timers.add(fn); return fn; },
      clearInterval: (fn) => timers.delete(fn),
    },
    fetch: async (url) => {
      requests.push(url);
      if (url === "/api/github/repositories") return { ok: true, json: async () => repos.map((repo) => ({ ...repo })) };
      const data = new URLSearchParams(url.split("?")[1]).get("repo") === "test_cli" ? pulls : [];
      if (deferPulls) await new Promise((resolve) => deferred.push(resolve));
      return { ok: true, json: async () => data };
    },
  });
  function find(predicate, node = tree) {
    if (!node || typeof node !== "object") return;
    if (predicate(node)) return node;
    for (const child of [node.props?.children].flat(Infinity)) {
      if (child === undefined) continue;
      const result = find(predicate, child);
      if (result) return result;
    }
  }
  async function flush() {
    for (let i = 0; i < 12; i++) {
      if (dirty) {
        dirty = false;
        cursor = 0;
        tree = exports.default();
        effects.splice(0).forEach((effect) => effect());
      }
      await new Promise((resolve) => setImmediate(resolve));
    }
    assert.equal(dirty, false, "Component must settle without a fetch/render loop");
  }
  return {
    flush, requests, timers, scrolls,
    createPull: () => { pulls = [examplePull]; },
    cards: () => find((node) => node.type === RepositoryCards).props,
    branchesPanel: () => find((node) => node.type?.name === "PushedBranches").props,
    section: () => find((node) => node.props?.id === "open-pull-requests"),
    tick: () => [...timers].forEach((fn) => fn()),
    focus: () => [...(listeners.window.get("focus") ?? [])].forEach((fn) => fn()),
    pause: () => { deferPulls = true; },
    resume: () => { deferPulls = false; deferred.splice(0).forEach((resolve) => resolve()); },
    cleanup: () => hooks.forEach((hook) => hook?.cleanup?.()),
    listenerCount: () => Object.values(listeners).flatMap((target) => [...target.values()]).reduce((total, set) => total + set.size, 0),
  };
}

test("first mount loads repositories and polls badges for the loaded repository list", async () => {
  const s = setup();
  await s.flush();
  assert.equal(s.requests.filter((url) => url === "/api/github/repositories").length, 1);
  assert.equal(s.cards().repos.length, 2);
  assert.equal(s.cards().loading, false);
  assert.equal(s.cards().openPrStatus[1], false);
  assert.equal(s.cards().openPrStatus[2], true);
  s.cleanup();
});

test("Open selects the repository, scrolls to PRs, and background polling preserves the list", async () => {
  const s = setup();
  await s.flush();
  s.cards().onOpenPullRequests(s.cards().repos[1]);
  await s.flush();
  assert.deepEqual(s.scrolls, ["open-pull-requests"]);
  assert.equal(s.section().props["aria-busy"], false);
  assert.match(JSON.stringify(s.section()), /Update homepage/);
  s.pause();
  const before = s.requests.length;
  s.tick();
  await s.flush();
  assert.equal(s.section().props["aria-busy"], false);
  assert.match(JSON.stringify(s.section()), /Update homepage/);
  const during = s.requests.length;
  assert.ok(during > before);
  s.tick();
  await s.flush();
  assert.equal(s.requests.length, during, "Polling must not overlap pending requests");
  s.resume();
  await s.flush();
  s.cleanup();
});

test("focus refresh preserves selection and unmount removes every listener and timer", async () => {
  const s = setup();
  await s.flush();
  s.cards().onOpenPullRequests(s.cards().repos[1]);
  await s.flush();
  s.focus();
  await s.flush();
  assert.match(JSON.stringify(s.section()), /Update homepage/);
  assert.equal(s.section().props["aria-busy"], false);
  s.cleanup();
  assert.equal(s.timers.size, 0);
  assert.equal(s.listenerCount(), 0);
});

test("a newly opened PR updates its repository badge even when another repository is selected", async () => {
  const s = setup({ initiallyEmpty: true });
  await s.flush();
  assert.equal(s.cards().openPrStatus[1], false);
  assert.equal(s.cards().openPrStatus[2], false);
  assert.match(JSON.stringify(s.section()), /no open pull requests for cssbackup\/dolphin/);
  s.createPull();
  s.tick();
  await s.flush();
  assert.equal(s.cards().openPrStatus[1], false);
  assert.equal(s.cards().openPrStatus[2], true);
  assert.doesNotMatch(JSON.stringify(s.section()), /Update homepage/);
  s.cards().onOpenPullRequests(s.cards().repos[1]);
  await s.flush();
  assert.match(JSON.stringify(s.section()), /Update homepage/);
  s.cleanup();
});

test("creating a PR from pushed branches refreshes its badge and displays its PR in the dashboard", async () => {
  const s = setup({ initiallyEmpty: true });
  await s.flush();
  s.createPull();
  s.branchesPanel().onCreated(s.cards().repos[1]);
  await s.flush();
  assert.equal(s.cards().openPrStatus[2], true);
  assert.match(JSON.stringify(s.section()), /Update homepage/);
  assert.deepEqual(s.scrolls, ["open-pull-requests"]);
  s.cleanup();
});
