import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const compiled = ts.transpileModule(fs.readFileSync(new URL("../app/dashboard/components/PushedBranches.tsx", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function setup({ denied = false } = {}) {
  const hooks = [];
  const effects = [];
  const timers = new Set();
  const posts = [];
  const createdFor = [];
  let tree;
  let dirty = true;
  let cursor = 0;
  let created = false;
  const repos = [{ id: 2, owner: "cssbackup", name: "test_cli", fullName: "cssbackup/test_cli" }];
  const react = {
    useState(initial) {
      const index = cursor++;
      hooks[index] ??= { value: initial };
      return [hooks[index].value, (next) => {
        const value = typeof next === "function" ? next(hooks[index].value) : next;
        if (!Object.is(value, hooks[index].value)) { hooks[index].value = value; dirty = true; }
      }];
    },
    useRef(initial) { const index = cursor++; hooks[index] ??= { current: initial }; return hooks[index]; },
    useEffect(effect, deps) {
      const index = cursor++;
      const previous = hooks[index];
      if (!previous || deps.some((dep, i) => !Object.is(dep, previous.deps[i]))) effects.push(() => {
        previous?.cleanup?.(); hooks[index] = { deps, cleanup: effect() };
      });
    },
  };
  const exports = {};
  vm.runInNewContext(compiled, {
    exports, AbortController, URLSearchParams, URL,
    require: (name) => name === "react" ? react : require(name),
    document: { visibilityState: "visible", addEventListener() {}, removeEventListener() {} },
    window: { addEventListener() {}, removeEventListener() {}, setInterval: (fn) => { timers.add(fn); return fn; }, clearInterval: (fn) => timers.delete(fn) },
    fetch: async (_url, options) => {
      if (options.method === "POST") {
        posts.push(JSON.parse(options.body));
        created = !denied;
        return { ok: !denied, status: denied ? 403 : 201, json: async () => denied ? {
          error: "Approve Pull requests write permission.", settingsUrl: "https://github.com/settings/installations/10",
        } : { number: 2 } };
      }
      return { ok: true, json: async () => created ? [] : [{ name: "test#2", base: "main", aheadBy: 2, behindBy: 1, sha: "abc" }] };
    },
  });
  function find(predicate, node) {
    if (!node || typeof node !== "object") return;
    if (predicate(node)) return node;
    for (const child of [node.props?.children].flat(Infinity)) {
      const result = find(predicate, child);
      if (result) return result;
    }
  }
  return {
    posts, createdFor,
    find: (predicate) => find(predicate, tree),
    text: () => JSON.stringify(tree),
    async flush() {
      for (let i = 0; i < 10; i++) {
        if (dirty) {
          dirty = false; cursor = 0;
          tree = exports.default({ repos, onCreated: (repo) => createdFor.push(repo) });
          effects.splice(0).forEach((effect) => effect());
        }
        await new Promise((resolve) => setImmediate(resolve));
      }
      assert.equal(dirty, false);
    },
    cleanup: () => hooks.forEach((hook) => hook?.cleanup?.()),
  };
}

test("pushed branches create PRs inline and notify the dashboard without navigation", async () => {
  const s = setup();
  await s.flush();
  assert.match(s.text(), /test#2/);
  assert.match(s.text(), /cssbackup\/test_cli/);
  s.find((node) => node.type === "button" && node.props.children === "Create PR").props.onClick();
  await s.flush();
  s.find((node) => node.type === "input").props.onChange({ target: { value: "Review homepage changes" } });
  await s.flush();
  const form = s.find((node) => node.type === "form");
  form.props.onSubmit({ preventDefault() {} });
  form.props.onSubmit({ preventDefault() {} });
  await s.flush();
  assert.equal(s.posts.length, 1, "Repeated clicks cannot duplicate a submission");
  assert.equal(s.posts[0].head, "test#2");
  assert.equal(s.posts[0].title, "Review homepage changes");
  assert.equal(s.createdFor[0].id, 2);
  assert.doesNotMatch(s.text(), /test#2/);
  s.cleanup();
});

test("denied creation keeps the branch and displays an actionable permission error", async () => {
  const s = setup({ denied: true });
  await s.flush();
  s.find((node) => node.type === "button" && node.props.children === "Create PR").props.onClick();
  await s.flush();
  s.find((node) => node.type === "form").props.onSubmit({ preventDefault() {} });
  await s.flush();
  assert.match(s.text(), /Approve Pull requests write permission/);
  assert.match(s.text(), /Review installation permissions/);
  assert.match(s.text(), /Reconnect GitHub/);
  assert.match(s.text(), /test#2/);
  assert.equal(s.createdFor.length, 0);
  s.cleanup();
});
