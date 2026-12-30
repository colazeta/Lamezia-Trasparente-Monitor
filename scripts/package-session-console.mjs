// Run on a public build machine only. Never read or copy the working tree.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "..");
const CONSOLE = "scripts/archivio_sedute/";
const MODULES = [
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
];
const GENERATOR = [
  CONSOLE + "inventory.mjs",
  "scripts/institutional-session-candidates.ts",
  "artifacts/lamezia-trasparente/src/data/councilSessionJuly21.ts",
  "artifacts/lamezia-trasparente/src/data/councilSessionV0Reviewed.ts",
];

function requireSafe(value) {
  if (!value) throw new Error("Preparazione bloccata");
}

function git(...args) {
  return execFileSync("git", ["--no-replace-objects", ...args], {
    cwd: ROOT,
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 4 * 1024 * 1024,
  });
}

function committedSource(revision) {
  requireSafe(
    git("rev-parse", "--verify", "HEAD").toString().trim() === revision,
  );
  return (name) => {
    const entry = git("ls-tree", revision, "--", name).toString();
    requireSafe(entry.startsWith("100644 blob "));
    return git("cat-file", "blob", revision + ":" + name);
  };
}

function checkDirectory(dir) {
  const stat = lstatSync(dir);
  requireSafe(
    dir === realpathSync(dir) &&
      stat.isDirectory() &&
      stat.uid === process.getuid() &&
      (stat.mode & 0o7777) === 0o700 &&
      readdirSync(dir).length === 0,
  );
  for (let d = dir; d !== dirname(d); d = dirname(d)) {
    requireSafe(d !== ROOT && !existsSync(join(d, ".git")));
  }
}

function put(root, name, data) {
  const path = join(root, name);
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  writeFileSync(path, data, { mode: 0o600, flag: "wx" });
}

function inventory(read) {
  const temp = mkdtempSync(join(tmpdir(), "lt-public-"));
  try {
    put(temp, "package.json", '{"type":"module"}');
    for (const name of GENERATOR) put(temp, name, read(name));
    const data = execFileSync(
      process.execPath,
      ["--import", import.meta.resolve("tsx"), GENERATOR[0]],
      {
        cwd: temp,
        env: { TSX_DISABLE_CACHE: "1", TMPDIR: temp },
        stdio: ["ignore", "pipe", "pipe"],
        maxBuffer: 4 * 1024 * 1024,
        timeout: 30000,
      },
    );
    const rows = JSON.parse(data);
    requireSafe(Array.isArray(rows) && rows.length);
    for (const row of rows) {
      requireSafe(
        Object.keys(row).sort().join() ===
          "agenda,date,hash,id,minutes,notice,organ,recording,status,url" &&
          /^albo-[a-z0-9-]+$/.test(row.id) &&
          /^[0-9a-f]{64}$/.test(row.hash) &&
          /^\d{4}\/(?:albo-)?\d+$/.test(row.notice) &&
          (row.date === null || /^\d{4}-\d{2}-\d{2}$/.test(row.date)) &&
          /^https:\/\/(albo\.tinnvision\.cloud|lameziaterme\.trasparenza-valutazione-merito\.it|www\.comune\.lamezia-terme\.cz\.it)\/[^\s@#]+$/.test(
            row.url,
          ) &&
          ["council", "commission"].includes(row.organ) &&
          [
            "programmata",
            "svolta",
            "sospesa",
            "rinviata",
            "non_verificata",
          ].includes(row.status) &&
          [row.agenda, row.recording, row.minutes].every((v) =>
            ["verificato", "assente", "parziale", "da_verificare"].includes(v),
          ) &&
          Object.values(row).every((v) => v === null || typeof v === "string"),
      );
    }
    return data;
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

function sha256(data) {
  return createHash("sha256").update(data).digest("hex");
}

export function buildConsole(dir, revision, source = committedSource) {
  requireSafe(/^[a-f0-9]{40}$/.test(revision));
  checkDirectory(dir);
  const read = source(revision);
  const files = new Map([
    ["INSTALLA.md", read("docs/archivio-sedute/installer.md")],
    ["REVISION", revision + "\n"],
    ["sessions.ltin", inventory(read)],
  ]);
  for (const name of MODULES) files.set(CONSOLE + name, read(CONSOLE + name));
  checkDirectory(dir);
  let manifest = "";
  for (const name of [...files.keys()].sort()) {
    const data = files.get(name);
    put(dir, name, data);
    manifest += sha256(data) + "  " + name + "\n";
  }
  put(dir, "SHA256SUMS", manifest);
  return sha256(manifest);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    requireSafe(
      process.argv.length === 4 &&
        Number(process.versions.node.split(".")[0]) >= 24,
    );
    console.log(buildConsole(process.argv[2], process.argv[3]));
  } catch {
    console.error(
      "Pacchetto non valido. Controllare versione, SHA del commit, dipendenze e directory privata vuota. Non trasferire file parziali.",
    );
    process.exitCode = 1;
  }
}
