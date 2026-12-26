import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./submit-data-refresh-pr.sh", import.meta.url));

test("refresh proposes a branch and dispatches checks without changing protected main", () => {
  const root = mkdtempSync(path.join(tmpdir(), "lamezia-refresh-"));
  try {
    const cwd = path.join(root, "work");
    const bin = path.join(root, "bin");
    mkdirSync(cwd); mkdirSync(bin);
    const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    git("init", "--bare", path.join(root, "remote.git"));
    git("init", "-b", "main");
    git("config", "user.name", "Test"); git("config", "user.email", "test@example.invalid");
    mkdirSync(path.join(cwd, "data/public/albo"), { recursive: true });
    const snapshotPath = "data/public/albo/latest.json";
    writeFileSync(path.join(cwd, snapshotPath), "{}\n");
    git("add", "."); git("commit", "-m", "baseline");
    git("remote", "add", "origin", path.join(root, "remote.git"));
    git("push", "origin", "main");
    const base = git("rev-parse", "main");
    const log = path.join(root, "calls");
    writeFileSync(path.join(bin, "gh"), '#!/bin/sh\nprintf "%s\\n" "$*" >> "$TEST_GH_LOG"\nif [ "$1 $2" = "pr create" ]; then echo "https://github.com/test/project/pull/123"; fi\n', { mode: 0o755 });
    const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, TEST_GH_LOG: log, GH_TOKEN: "fixture", GITHUB_REPOSITORY: "test/project", GITHUB_RUN_ID: "42", GITHUB_RUN_ATTEMPT: "1" };
    // No-op runs must not open a PR or dispatch checks.
    execFileSync("bash", [script, "albo", "Refresh", snapshotPath], { cwd, env });
    writeFileSync(path.join(cwd, snapshotPath), '{"updated":true}\n');
    execFileSync("bash", [script, "albo", "Refresh", snapshotPath], { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
    assert.equal(git("rev-parse", "main"), base);
    assert.match(git("ls-remote", "origin", "refs/heads/main"), new RegExp(`^${base}\\s`));
    assert.equal(git("branch", "--show-current"), "data/refresh-albo-42-1");
    const calls = readFileSync(log, "utf8").trim().split("\n");
    assert.equal(calls.length, 6);
    assert.match(calls[0], /pr list.*data\/refresh-albo-/);
    assert.match(calls[1], /pr create.*--base main.*--head data\/refresh-albo-42-1/);
    assert.match(calls[2], /workflow run ci.yml.*--ref data\/refresh-albo-42-1/);
    assert.match(calls[3], /workflow run hook-guard.yml.*pr_number=123/);
    assert.match(calls[4], /workflow run v0-static-fallback-smoke.yml/);
    assert.match(calls[5], /pr merge 123.*--auto --squash/);
    assert.throws(() => execFileSync("bash", [script, "albo", "Refresh", ".github/workflows/ci.yml"], { cwd, env, stdio: "pipe" }));
    git("switch", "main");
    writeFileSync(path.join(cwd, snapshotPath), '{"another":true}\n');
    writeFileSync(path.join(bin, "gh"), '#!/bin/sh\necho "https://github.com/test/project/pull/123"\n', { mode: 0o755 });
    const pending = execFileSync("bash", [script, "albo", "Refresh", snapshotPath], { cwd, env, encoding: "utf8" });
    assert.match(pending, /No new PR/);
    assert.equal(git("branch", "--show-current"), "main");
    assert.equal(git("rev-parse", "HEAD"), base);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

for (const [kind, basename] of [
  ["atlante", "rifiuti.json"],
  ["climate", "lameziaClimateDaily.json"],
  ["pnrr", "lameziaPnrrProjects.json"],
]) {
test(`${kind} recovers only an exact orphan and preserves a fresh snapshot`, () => {
  const root=mkdtempSync(path.join(tmpdir(),"lamezia-blocked-refresh-"));
  try {
    const cwd=path.join(root,"work"),bin=path.join(root,"bin");mkdirSync(cwd);mkdirSync(bin);
    const git=(...args)=>execFileSync("git",args,{cwd,encoding:"utf8",stdio:"pipe"}).trim();
    git("init","--bare",path.join(root,"remote.git"));git("init","-b","main");
    git("config","user.name","Test");git("config","user.email","test@example.invalid");
    const snapshot=kind==="atlante" ? `artifacts/lamezia-trasparente/src/components/atlas/changes/${basename}` : `artifacts/lamezia-trasparente/src/data/generated/${basename}`;
    mkdirSync(path.dirname(path.join(cwd,snapshot)),{recursive:true});writeFileSync(path.join(cwd,snapshot),"{}\n");
    git("add",".");git("commit","-m","baseline");git("remote","add","origin",path.join(root,"remote.git"));git("push","origin","main");
    const base=git("rev-parse","HEAD"),summary=path.join(root,"summary");
    writeFileSync(path.join(bin,"gh"),'#!/bin/sh\ncase "$*" in\n *"--state all"*) echo 0;;\n "pr create"*) echo "GitHub Actions is not permitted to create pull requests" >&2; exit 1;;\nesac\n',{mode:0o755});
    const env={...process.env,PATH:`${bin}:${process.env.PATH}`,GH_TOKEN:"fixture",GITHUB_REPOSITORY:"test/project",GITHUB_RUN_ID:"100",GITHUB_RUN_ATTEMPT:"1",GITHUB_STEP_SUMMARY:summary};
    writeFileSync(path.join(cwd,snapshot),'{"first":true}\n');
    assert.throws(()=>execFileSync("bash",[script,kind,"Refresh",snapshot],{cwd,env,stdio:"pipe"}));
    const preserved=git("ls-remote","--heads","origin",`refs/heads/data/refresh-${kind}-*`);
    assert.equal(preserved.split("\n").length,1);const head=preserved.split(/\s+/)[0];
    git("switch","main");writeFileSync(path.join(cwd,snapshot),'{"first":true}\n');
    assert.throws(()=>execFileSync("bash",[script,kind,"Refresh",snapshot],{cwd,env:{...env,GITHUB_RUN_ID:"101"},stdio:"pipe"}));
    assert.equal(git("ls-remote","--heads","origin",`refs/heads/data/refresh-${kind}-*`),preserved);
    assert.equal(git("rev-parse","HEAD"),base);assert.equal(git("rev-parse",`data/refresh-${kind}-100-1`),head);
    assert.match(readFileSync(summary,"utf8"),/Refresh delivery blocked/);
    // Once policy is repaired the same branch can be proposed and checked.
    writeFileSync(path.join(bin,"gh"),'#!/bin/sh\ncase "$*" in\n *"--state all"*) echo 0;;\n "pr create"*) echo "https://github.com/test/project/pull/123";;\nesac\n',{mode:0o755});
    const result=execFileSync("bash",[script,kind,"Refresh",snapshot],{cwd,env:{...env,GITHUB_RUN_ID:"102"},encoding:"utf8",stdio:["ignore","pipe","pipe"]});
    assert.match(result,new RegExp(`Recovering preserved ${kind} proposal`));
    assert.equal(git("ls-remote","--heads","origin",`refs/heads/data/refresh-${kind}-*`),preserved);
    writeFileSync(path.join(cwd,snapshot),'{"newer":true}\n');
    writeFileSync(path.join(cwd,"unrelated.txt"),`not a ${kind} observation\n`);
    git("add", "unrelated.txt");
    assert.throws(() => execFileSync("bash",[script,kind,"Refresh",snapshot],
      {cwd,env:{...env,GITHUB_RUN_ID:"103"},stdio:"pipe"}), (error) =>
        /Unexpected staged path/.test(String(error.stderr)));
    git("reset", "--", "unrelated.txt");
    const fresh = execFileSync("bash",[script,kind,"Refresh",snapshot],
      {cwd,env:{...env,GITHUB_RUN_ID:"104"},encoding:"utf8",stdio:["ignore","pipe","pipe"]});
    assert.doesNotMatch(fresh, new RegExp(`Recovering preserved ${kind} proposal`));
    assert.equal(git("branch", "--show-current"), `data/refresh-${kind}-104-1`);
    assert.equal(git("show", `HEAD:${snapshot}`), '{"newer":true}');
    assert.equal(git("diff", "--name-only", "HEAD^", "HEAD"), snapshot);
    assert.equal(git("rev-parse","main"),base);
    assert.equal(git("rev-parse",`data/refresh-${kind}-100-1`),head);
  } finally {rmSync(root,{recursive:true,force:true});}
});
}

test("JCityGov proposes only a fresh safe aggregate and never recovers legacy branches", () => {
  const root = mkdtempSync(path.join(tmpdir(), "lamezia-jcitygov-refresh-"));
  try {
    const cwd = path.join(root, "work"), bin = path.join(root, "bin");
    mkdirSync(cwd); mkdirSync(bin);
    const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: "pipe" }).trim();
    git("init", "--bare", path.join(root, "remote.git"));
    git("init", "-b", "main");
    git("config", "user.name", "Test"); git("config", "user.email", "test@example.invalid");
    mkdirSync(path.join(cwd, "data/public/albo"), { recursive: true });
    mkdirSync(path.join(cwd, "scripts"));
    writeFileSync(path.join(cwd, "scripts/albo-jcitygov-current.mjs"),
      readFileSync(new URL("./albo-jcitygov-current.mjs", import.meta.url)));
    const legacy = "data/public/albo/latest.json";
    const snapshot = "data/public/albo/jcitygov-current.json";
    writeFileSync(path.join(cwd, legacy), "{}\n");
    git("add", "."); git("commit", "-m", "baseline");
    git("remote", "add", "origin", path.join(root, "remote.git")); git("push", "origin", "main");
    const sha = git("rev-parse", "HEAD");
    git("push", "origin", "HEAD:refs/heads/data/refresh-albo-100-1");
    const log = path.join(root, "calls");
    writeFileSync(path.join(bin, "gh"), '#!/bin/sh\nprintf "%s\\n" "$*" >> "$TEST_GH_LOG"\nif [ "$1 $2" = "pr create" ]; then echo "https://github.com/test/project/pull/345"; fi\n', { mode: 0o755 });
    const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, TEST_GH_LOG: log, GH_TOKEN: "fixture", GITHUB_REPOSITORY: "test/project", GITHUB_RUN_ID: "44", GITHUB_RUN_ATTEMPT: "1" };
    const invoke = (...paths) => execFileSync("bash", [script, "jcitygov", "Refresh", ...paths], { cwd, env, stdio: "pipe" });
    assert.throws(() => invoke(legacy));
    assert.throws(() => invoke(snapshot)); // missing
    const candidate = {
      schemaVersion: 1, provider: "jcitygov", observedAt: new Date().toISOString(),
      officialUrl: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/igrid/4531/3713",
      total: 14, categoryCounts: [{ category: "Pubblicazioni", count: 14 }],
    };
    writeFileSync(path.join(cwd, snapshot), JSON.stringify({ ...candidate, records: [{ name: "Do not publish" }] }));
    assert.throws(() => invoke(snapshot));
    writeFileSync(path.join(cwd, snapshot), JSON.stringify({ ...candidate, observedAt: "2020-01-01T00:00:00.000Z" }));
    assert.throws(() => invoke(snapshot));
    writeFileSync(path.join(cwd, snapshot), JSON.stringify(candidate));
    writeFileSync(path.join(cwd, legacy), '{"changed":true}');
    git("add", "--", legacy);
    assert.throws(() => invoke(snapshot));
    git("restore", "--staged", "--worktree", "--", legacy);
    invoke(snapshot);
    assert.equal(git("rev-parse", "main"), sha);
    assert.equal(git("branch", "--show-current"), "data/refresh-jcitygov-44-1");
    assert.equal(git("diff", "--name-only", "HEAD^", "HEAD"), snapshot);
    const calls = readFileSync(log, "utf8");
    assert.match(calls, /pr create.*--head data\/refresh-jcitygov-44-1/);
    assert.doesNotMatch(calls, /refresh-albo-|pr merge/);

    // Reproduce a shallow Actions checkout after main advances. The previous
    // valid proposal still changes just the aggregate and must be reused.
    git("switch", "main");
    writeFileSync(path.join(cwd, "main-advanced.txt"), "advance\n");
    git("add", "main-advanced.txt"); git("commit", "-m", "advance main");
    git("push", "origin", "main");
    const advanced = git("rev-parse", "HEAD");
    const shallow = path.join(root, "shallow");
    git("clone", "--depth", "1", "--branch", "main",
      new URL("file://" + path.join(root, "remote.git")).href, shallow);
    const shallowGit = (...args) => execFileSync("git", args, {
      cwd: shallow, encoding: "utf8", stdio: "pipe",
    }).trim();
    assert.equal(shallowGit("rev-parse", "--is-shallow-repository"), "true");
    shallowGit("fetch", "--no-tags", "origin", "refs/heads/data/refresh-jcitygov-44-1");
    assert.throws(() => shallowGit("diff", "--name-only", "HEAD...FETCH_HEAD"), /no merge base/);
    writeFileSync(path.join(bin, "gh"), '#!/bin/sh\ncase "$*" in\n *"--state all"*) echo 0;;\n "pr create"*) echo "https://github.com/test/project/pull/345";;\nesac\n', { mode: 0o755 });
    writeFileSync(path.join(shallow, snapshot), JSON.stringify(candidate));
    const retry = execFileSync("bash", [script, "jcitygov", "Refresh", snapshot], {
      cwd: shallow, env: { ...env, GITHUB_RUN_ID: "45" }, encoding: "utf8", stdio: "pipe",
    });
    assert.match(retry, /Recovering preserved jcitygov proposal branch: data\/refresh-jcitygov-44-1/);
    assert.equal(shallowGit("rev-parse", "HEAD"), advanced);
    assert.equal(shallowGit("ls-remote", "--heads", "origin", "refs/heads/data/refresh-jcitygov-*")
      .split("\n").length, 1);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("ANAC requires fresh evidence, isolates drafts and bounds blocked deliveries", () => {
  const root = mkdtempSync(path.join(tmpdir(), "lamezia-anac-refresh-"));
  try {
    const cwd = path.join(root, "work"), bin = path.join(root, "bin");
    mkdirSync(cwd); mkdirSync(bin);
    const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: "pipe" }).trim();
    git("init", "--bare", path.join(root, "remote.git")); git("init", "-b", "main");
    git("config", "user.name", "Test"); git("config", "user.email", "test@example.invalid");
    const authority = "data/public/contracts/anac-authority/latest.json";
    const tracked = "data/public/contracts/anac-bdncp/latest.json";
    for (const file of [authority, tracked]) mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
    const snapshot = (at, title, overrides = {}) => {
      const metadata = { status: "current", lastSuccessAt: at, generatedAt: at, lastAttemptAt: at,
        consultedArchives: [{ retrievedAt: at, recordsScanned: 10 }] };
      writeFileSync(path.join(cwd, tracked), JSON.stringify({ ...metadata, records: [] }));
      writeFileSync(path.join(cwd, authority), JSON.stringify({ ...metadata,
        targetAuthority: { taxId: "00301390795" }, completedPeriods: ["2026-03"],
        records: [{ cig: "B123456789", title, acquiredAt: at }], ...overrides }));
    };
    const first = "2026-03-01T04:00:00.000Z", second = "2026-03-02T04:00:00.000Z";
    snapshot(first, "old"); git("add", "."); git("commit", "-m", "baseline");
    git("remote", "add", "origin", path.join(root, "remote.git")); git("push", "origin", "main");
    const base = git("rev-parse", "HEAD");
    const legacy = { headRefName: "data/refresh-anac-41836167692-1", isDraft: true, url: "https://github.com/test/project/pull/1805" };
    git("push", "origin", `HEAD:refs/heads/${legacy.headRefName}`);
    const log = path.join(root, "calls");
    writeFileSync(path.join(bin, "gh"), `#!/bin/bash
printf '%s\\n' "$*" >> "$TEST_GH_LOG"
case "$*" in
  *"--state open"*) jq -r "\${!#}" <<< "$TEST_OPEN" ;;
  *"--state all"*) echo 0 ;;
  "pr create"*) if [[ "$TEST_BLOCK" == 1 ]]; then exit 1; fi; echo "https://github.com/test/project/pull/123" ;;
esac
`, { mode: 0o755 });
    const invoke = (run, extra = {}) => execFileSync("bash", [script, "anac", "Refresh", tracked, authority], {
      cwd, encoding: "utf8", stdio: "pipe", env: { ...process.env, PATH: `${bin}:${process.env.PATH}`,
        TEST_GH_LOG: log, GH_TOKEN: "fixture", GITHUB_REPOSITORY: "test/project", GITHUB_RUN_ID: String(run),
        GITHUB_RUN_ATTEMPT: "1", TEST_OPEN: JSON.stringify([legacy]), ...extra },
    });
    const refs = () => git("ls-remote", "--heads", "origin", "refs/heads/data/refresh-anac-census-*");
    snapshot(second, "old");
    assert.match(invoke(100), /Only observation timestamps/);
    for (const invalid of [{ status: "degraded", lastSuccessAt: null },
      { lastSuccessAt: first }, { records: [] }, { consultedArchives: [] }, { targetAuthority: { taxId: "wrong" } }]) {
      snapshot(second, "new", invalid);
      assert.throws(() => invoke(101), (error) => /No successful new ANAC/.test(String(error.stderr)));
    }
    snapshot(second, "new");
    writeFileSync(path.join(cwd, "other.txt"), "unrelated");
    git("add", "other.txt");
    assert.throws(() => invoke(102), (error) => /Unexpected staged path/.test(String(error.stderr)));
    git("reset", "--", "other.txt");
    for (const blocking of [{ ...legacy, isDraft: false }, { ...legacy, headRefName: "data/refresh-anac-census-42-1" }]) {
      assert.match(invoke(103, { TEST_OPEN: JSON.stringify([legacy, blocking]) }), /No new PR/);
    }
    assert.equal(refs(), "");
    assert.throws(() => invoke(104, { TEST_BLOCK: "1" }), (error) => /PR creation failed/.test(String(error.stdout)));
    const blocked = refs();
    assert.match(blocked, /data\/refresh-anac-census-104-1$/);
    git("switch", "main"); snapshot(second, "different");
    assert.throws(() => invoke(105), (error) => /Different ANAC delivery/.test(String(error.stderr)));
    assert.equal(refs(), blocked);
    snapshot(second, "new");
    assert.match(invoke(106), /Recovering preserved anac proposal/);
    assert.equal(refs(), blocked);
    assert.equal(git("rev-parse", "main"), base);
    assert.doesNotMatch(readFileSync(log, "utf8"), /--head data\/refresh-anac-41836167692-1/);
    // A newer manual recovery that also covers extra CIGs unblocks future updates.
    snapshot("2026-03-03T04:00:00.000Z", "new", { records: [{ cig: "B123456789" }, { cig: "B123456780" }] });
    git("add", "--", tracked, authority); git("commit", "-m", "recovered via review");
    snapshot("2026-03-04T04:00:00.000Z", "later", { completedPeriods: ["2026-03", "2026-04"],
      records: [{ cig: "B123456789" }, { cig: "B123456780" }] });
    assert.match(invoke(107), /pull\/123/);
    assert.equal(git("branch", "--show-current"), "data/refresh-anac-census-107-1");
    assert.match(readFileSync(log, "utf8"), /workflow run ci.yml.*--ref data\/refresh-anac-census-107-1/);
    assert.equal(git("rev-parse", "main^"), base);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("ANAC skips an orphan only when main covers its census and every CIG detail", () => {
  const root = mkdtempSync(path.join(tmpdir(), "lamezia-anac-covered-"));
  try {
    const cwd = path.join(root, "work"), bin = path.join(root, "bin");
    mkdirSync(cwd); mkdirSync(bin);
    const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: "pipe" }).trim();
    git("init", "--bare", path.join(root, "remote.git")); git("init", "-b", "main");
    git("config", "user.name", "Test"); git("config", "user.email", "test@example.invalid");
    git("remote", "add", "origin", path.join(root, "remote.git"));
    const authority = "data/public/contracts/anac-authority/latest.json";
    const tracked = "data/public/contracts/anac-bdncp/latest.json";
    for (const file of [authority, tracked]) mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
    const day = (n) => `2026-03-0${n}T04:00:00.000Z`;
    const write = (at, title, details, trackedTitle = "same", archivePeriods = ["2026-03"]) => {
      const metadata = { status: "current", lastSuccessAt: at, generatedAt: at, lastAttemptAt: at,
        consultedArchives: archivePeriods.map((period) => ({ period, retrievedAt: at, recordsScanned: 10, matchedRecords: 1 })) };
      writeFileSync(path.join(cwd, authority), JSON.stringify({ ...metadata,
        targetAuthority: { taxId: "00301390795" }, completedPeriods: ["2026-03"], limitations: [`run ${at}`],
        records: [{ cig: "B123456789", title, acquiredAt: at }] }));
      writeFileSync(path.join(cwd, tracked), JSON.stringify({ ...metadata,
        records: [{ cig: "B123456789", title: trackedTitle, acquiredAt: at }],
        cigDetails: { records: Object.entries(details).map(([cig, value]) => ({
          cig, ...(typeof value === "string" ? { acquiredAt: value } : value),
        })) } }));
    };
    writeFileSync(path.join(bin, "gh"), `#!/bin/bash
case "$*" in
  *"--state all"*) echo 0 ;;
  "pr create"*) echo "https://github.com/test/project/pull/123" ;;
esac
`, { mode: 0o755 });
    const invoke = (run) => execFileSync("bash", [script, "anac", "Refresh", tracked, authority], {
      cwd, encoding: "utf8", stdio: "pipe", env: { ...process.env, PATH: `${bin}:${process.env.PATH}`,
        GH_TOKEN: "fixture", GITHUB_REPOSITORY: "test/project", GITHUB_RUN_ID: String(run), GITHUB_RUN_ATTEMPT: "1" },
    });
    const orphan = "data/refresh-anac-census-1-1";
    const orphanHead = () => git("ls-remote", "--heads", "origin", `refs/heads/${orphan}`);
    write(day(1), "old", { A: { acquiredAt: day(1), amount: 10 } }); git("add", "."); git("commit", "-m", "baseline");
    const base = git("rev-parse", "HEAD");
    // The orphan has a later census date than main, but identical census facts.
    git("switch", "-c", "orphan"); write(day(3), "old",
      { A: { acquiredAt: day(3), amount: 10 } }, "same", ["2026-02"]);
    git("commit", "-am", "orphan"); git("push", "origin", `HEAD:refs/heads/${orphan}`);
    const preserved = orphanHead();
    const attempt = (run, title, details, trackedTitle = "same", archivePeriods = ["2026-02", "2026-03"]) => {
      git("switch", "-C", "main", base); write(day(2), title, details, trackedTitle, archivePeriods);
      git("commit", "-am", "main advances"); write(day(5), "new",
        { A: { acquiredAt: day(5), amount: 10 } }, "same", archivePeriods);
      return invoke(run);
    };
    for (const [title, details, trackedTitle] of [
      ["old", { A: { acquiredAt: day(2), amount: 10 } }],
      ["old", { B: { acquiredAt: day(4), amount: 10 } }],
      ["different", { A: { acquiredAt: day(4), amount: 10 } }],
      ["old", { A: { acquiredAt: day(4), amount: 10 } }, "different"],
      ["old", { A: { acquiredAt: day(4) } }],
      ["old", { A: { acquiredAt: day(4), amount: 99 } }],
    ]) {
      assert.throws(() => attempt(2, title, details, trackedTitle),
        (error) => /Different ANAC delivery/.test(String(error.stderr)));
      git("reset", "--hard");
    }
    assert.throws(() => attempt(2, "old", { A: { acquiredAt: day(4), amount: 10 } },
      "same", ["2026-03"]), (error) => /Different ANAC delivery/.test(String(error.stderr)));
    git("reset", "--hard");
    const output = attempt(3, "old", {
      A: { acquiredAt: day(4), amount: 10, tenderTotal: 100 },
      B: { acquiredAt: day(4), amount: 20 },
    });
    assert.match(output, /already covered by main/);
    assert.match(output, /pull\/123/);
    assert.equal(orphanHead(), preserved);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("delibere proposes only a fresh append on its own manual JCityGov branch", () => {
  const root = mkdtempSync(path.join(tmpdir(), "lamezia-delibere-refresh-"));
  try {
    const cwd = path.join(root, "work"),
      bin = path.join(root, "bin");
    mkdirSync(cwd);
    mkdirSync(bin);
    const git = (...args) =>
      execFileSync("git", args, {
        cwd,
        encoding: "utf8",
        stdio: "pipe",
      }).trim();
    git("init", "--bare", path.join(root, "remote.git"));
    git("init", "-b", "main");
    git("config", "user.name", "Test");
    git("config", "user.email", "test@example.invalid");
    mkdirSync(path.join(cwd, "scripts"));
    for (const name of ["albo-jcitygov-current.mjs", "delibere-jcitygov.mjs"]) {
      writeFileSync(
        path.join(cwd, "scripts", name),
        readFileSync(new URL("./" + name, import.meta.url)),
      );
    }
    const snapshot = "data/public/albo/delibere-jcitygov.json";
    const source = JSON.parse(
      readFileSync(new URL("../" + snapshot, import.meta.url), "utf8"),
    );
    const first = source.records.find((r) => r.registration === "2026/4059");
    const today = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Europe/Rome",
    }).format(new Date());
    const next = {
      ...first,
      registration: today.slice(0, 4) + "/7000",
      number: "777",
      start: today,
      end: today,
      observedOn: today,
      actDate: today,
    };
    const persist = (records) =>
      writeFileSync(
        path.join(cwd, snapshot),
        JSON.stringify({ ...source, records }) + "\n",
      );
    mkdirSync(path.join(cwd, "data/public/albo"), { recursive: true });
    persist([first]);
    git("add", ".");
    git("commit", "-m", "baseline");
    git("remote", "add", "origin", path.join(root, "remote.git"));
    git("push", "origin", "main");
    const sha = git("rev-parse", "HEAD");
    const log = path.join(root, "calls");
    writeFileSync(
      path.join(bin, "gh"),
      `#!/bin/bash
printf "%s\n" "$*" >> "$TEST_GH_LOG"
if [[ "$1 $2" == "pr list" && " $* " == *" --state open "* ]]; then
  limit=30
  filter='.'
  while (( $# )); do
    case "$1" in
      --limit) limit="$2"; shift ;;
      --jq) filter="$2"; shift ;;
    esac
    shift
  done
  jq -r --argjson limit "$limit" ".[0:\\$limit] | $filter" <<< "$TEST_OPEN"
elif [[ "$1 $2" == "pr create" ]]; then
  echo "https://github.com/test/project/pull/42"
fi
`,
      { mode: 0o755 },
    );
    const env = {
      ...process.env,
      PATH: bin + ":" + process.env.PATH,
      TEST_GH_LOG: log,
      GH_TOKEN: "fixture",
      GITHUB_REPOSITORY: "test/project",
      TEST_OPEN: "[]",
      GITHUB_RUN_ID: "71",
      GITHUB_RUN_ATTEMPT: "1",
    };
    const invoke = (...paths) =>
      execFileSync("bash", [script, "jcitygov-delibere", "Refresh", ...paths], {
        cwd,
        env,
        stdio: "pipe",
        encoding: "utf8",
      });
    assert.match(invoke(snapshot), /No jcitygov-delibere snapshot changes/);
    assert.throws(() => invoke("data/public/albo/jcitygov-current.json"));
    for (const invalid of [
      [],
      [next],
      [first, { ...next, subject: "raw" }],
      [
        first,
        {
          ...first,
          registration: "2026/9000",
          number: "888",
          observedOn: first.start,
        },
      ],
    ]) {
      persist(invalid);
      assert.throws(() => invoke(snapshot));
    }
    persist([first, next]);
    writeFileSync(path.join(cwd, "extra.txt"), "unrelated");
    git("add", "extra.txt");
    assert.throws(() => invoke(snapshot));
    git("reset", "HEAD", "--", "extra.txt");
    const pending = "https://github.com/test/project/pull/31";
    const unrelated = (count) =>
      Array.from({ length: count }, (_, n) => ({
        headRefName: "feature/" + n,
        url: "https://github.com/test/project/pull/" + (n + 1001),
      }));
    env.TEST_OPEN = JSON.stringify([
      ...unrelated(30),
      { headRefName: "data/refresh-jcitygov-delibere-old", url: pending },
    ]);
    assert.ok(invoke(snapshot).includes(pending));
    assert.equal(git("branch", "--show-current"), "main");
    assert.equal(git("ls-remote", "--heads", "origin", "data/*"), "");
    env.TEST_OPEN = JSON.stringify(unrelated(1000));
    assert.throws(() => invoke(snapshot), /open PR listing may be incomplete/);
    assert.doesNotMatch(readFileSync(log, "utf8"), /pr create|workflow run|pr merge/);
    env.TEST_OPEN = "[]";
    invoke(snapshot);
    assert.equal(
      git("branch", "--show-current"),
      "data/refresh-jcitygov-delibere-71-1",
    );
    assert.equal(git("diff", "--name-only", "HEAD^", "HEAD"), snapshot);
    assert.equal(git("rev-parse", "main"), sha);
    const calls = readFileSync(log, "utf8");
    assert.match(
      calls,
      /pr create.*--head data\/refresh-jcitygov-delibere-71-1/,
    );
    assert.match(calls, /workflow run ci.yml/);
    assert.doesNotMatch(calls, /pr merge/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("daily delibere intake runs from main and submits only the checked register", () => {
  const workflow = readFileSync(
    new URL("../.github/workflows/delibere-ingestion.yml", import.meta.url),
    "utf8",
  );
  assert.match(workflow, /cron: "37 17 \* \* \*"\s+timezone: "Europe\/Rome"/);
  assert.match(workflow, /if: github\.ref == 'refs\/heads\/main'/);
  assert.match(workflow, /runs-on: ubuntu-latest/);
  assert.match(
    workflow,
    /run: node scripts\/delibere-jcitygov\.mjs\s+- name: Propose/,
  );
  assert.match(
    workflow,
    /submit-data-refresh-pr\.sh jcitygov-delibere\s+"[^"]+"\s+data\/public\/albo\/delibere-jcitygov\.json\s*$/,
  );
  assert.doesNotMatch(
    workflow,
    /git push|pr merge|jcitygov-current\.json|pull_request_target/,
  );
});
