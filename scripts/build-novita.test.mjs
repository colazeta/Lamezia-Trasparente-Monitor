import test from "node:test";
import assert from "node:assert/strict";
import { collect, preview } from "./build-novita.mjs";

test("stati, data italiana, esclusione dei duplicati e delle PR non distribuite", async () => {
  const time = "2026-12-26T23:15:00Z";
  const open = { state: "open", updated_at: time, base: { ref: "main" } };
  const merged = { ...open, state: "closed", merged_at: time, merge_commit_sha: "a" };
  const data = {
    "issues/1": open,
    "pulls/2": open,
    "pulls/3": merged,
    "pulls/4": { ...merged, merge_commit_sha: "b" },
    "pulls/5": { ...open, state: "closed" },
    "issues/6": { ...open, body: "- [x] fatto" },
    "compare/a...head?per_page=1": { status: "ahead" },
    "compare/b...head?per_page=1": { status: "behind" },
  };
  const rows = [1,2,3,4,5,6,7,2].map(ref => ({ref, issue: ref === 1 || ref === 6,
    ...(ref === 6 ? {task: "fatto"} : {}), title: "Scheda", href: "/cronaca"}));
  const result = await collect(rows, path => data[path], "head", [7]);
  assert.deepEqual(result.pending.map(r => [r.ref, r.phase, r.href]),
    [[1,"planned",undefined],[2,"working",undefined]]);
  assert.deepEqual(result.published.map(r => [r.ref,r.on,r.href]), [[3,"2026-12-27","/cronaca"]]);
});

test("l’anteprima legge solo la nuova scheda della PR corrispondente", () => {
  const files = [{filename: "artifacts/lamezia-trasparente/src/data/novita.ts",
    patch: '-  { title: "Prima", ref: 18, },\n+  {\n+    title: "La mappa",\n+    branch: "mappe",\n+    kind: "section",\n+    ref: 19,\n+  },'}];
  assert.equal(preview({number:18}, files), undefined);
  assert.deepEqual(preview({number:19}, files), {title:"La mappa", ref:19, branch:"mappe", kind:"section"});
});
