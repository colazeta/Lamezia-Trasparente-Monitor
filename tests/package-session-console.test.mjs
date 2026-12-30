import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import {
  chmodSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { buildConsole } from "../scripts/package-session-console.mjs";

const ROOT = resolve(import.meta.dirname, "..");
const SHA = "f".repeat(40);
const fixtureSource = (revision) => {
  assert.equal(revision, SHA);
  return (name) =>
    name.endsWith(".ts") || name.endsWith(".mjs")
      ? readFileSync(join(ROOT, name))
      : Buffer.from("# TEST " + name + "\n");
};

function fresh(t) {
  const dir = mkdtempSync(join(tmpdir(), "lt-offline-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("bundle riproducibile, chiuso all'elenco ammesso, senza originali", (t) => {
  const dir = fresh(t);
  const digest = buildConsole(dir, SHA, fixtureSource);
  assert.equal(digest, buildConsole(fresh(t), SHA, fixtureSource));
  const manifest = readFileSync(join(dir, "SHA256SUMS"));
  assert.equal(createHash("sha256").update(manifest).digest("hex"), digest);
  const files = readdirSync(dir, { recursive: true }).sort();
  const expected = [
    "INSTALLA.md",
    "REVISION",
    "SHA256SUMS",
    "sessions.ltin",
    "scripts",
    "scripts/archivio_sedute",
    ...[
      "__init__.py",
      "__main__.py",
      "activation.py",
      "council_reader.py",
      "demo.py",
      "editorial.py",
      "intake.py",
      "kit.py",
      "privacy.py",
      "session_text.py",
      "vault.py",
      "workstation.py",
      "schema.sql",
      "migration_2.sql",
      "requirements.txt",
    ].map((name) => "scripts/archivio_sedute/" + name),
  ];
  assert.deepEqual(files, expected.sort());
  for (const name of files) {
    const stat = lstatSync(join(dir, name));
    assert.equal(stat.mode & 0o777, stat.isDirectory() ? 0o700 : 0o600);
  }
  assert.equal(readFileSync(join(dir, "REVISION"), "utf8"), SHA + "\n");
  const source = execFileSync(
    process.execPath,
    ["--import", "tsx", "archivio_sedute/inventory.mjs"],
    { cwd: join(ROOT, "scripts") },
  );
  assert.deepEqual(readFileSync(join(dir, "sessions.ltin")), source);
  const check = () =>
    spawnSync("sha256sum", ["--strict", "-c", "SHA256SUMS"], { cwd: dir })
      .status;
  assert.equal(check(), 0);
  writeFileSync(join(dir, "sessions.ltin"), "[]");
  assert.notEqual(check(), 0);
});

test("nessun file scritto per SHA diverso, dato non previsto o sorgente mancante", (t) => {
  const dir = fresh(t);
  assert.throws(() => buildConsole(dir, "HEAD"));
  assert.throws(() => buildConsole(dir, SHA));
  assert.throws(() =>
    buildConsole(
      dir,
      SHA,
      () => (name) =>
        name.endsWith("inventory.mjs")
          ? "console.log(JSON.stringify([{extra:1}]))"
          : Buffer.alloc(0),
    ),
  );
  assert.throws(() =>
    buildConsole(dir, SHA, (revision) => (name) => {
      if (name.endsWith("schema.sql")) throw new Error("test");
      return fixtureSource(revision)(name);
    }),
  );
  assert.deepEqual(readdirSync(dir), []);
});

test("rifiuta directory condivise, alias, repository e destinazioni già usate", (t) => {
  const root = fresh(t);
  const dir = join(root, "dir");
  mkdirSync(dir, { mode: 0o700 });
  const link = join(root, "link");
  symlinkSync(dir, link);
  const blocked = (path) =>
    assert.throws(() => buildConsole(path, SHA, fixtureSource));
  blocked(link);
  chmodSync(dir, 0o750);
  blocked(dir);
  chmodSync(dir, 0o700);
  writeFileSync(join(dir, "test"), "SINTETICO");
  blocked(dir);
  assert.equal(readFileSync(join(dir, "test"), "utf8"), "SINTETICO");
  const git = join(root, ".git");
  writeFileSync(git, "gitdir: test");
  const tree = join(root, "tree");
  mkdirSync(tree, { mode: 0o700 });
  blocked(tree);
  assert.deepEqual(readdirSync(tree), []);
});
