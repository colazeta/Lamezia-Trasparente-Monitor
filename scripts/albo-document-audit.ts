import { execFileSync } from "node:child_process";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  alboDocumentServingFiles,
  ALBO_DOCUMENT_PREFIX,
} from "../artifacts/lamezia-trasparente/albo-document-serving";
import {
  assertArchivedDocumentsRootSafe,
  assertArchiveYearDirectorySafe,
  readReviewedDocumentServingAllowlist,
  validateArchivedStoragePath,
  verifyArchivedPdfFile,
} from "./albo-document-storage";
import {
  isPublicLatest,
  reapplyAlboPublicSafety,
  validateAlboDocumentsManifest,
  type PublicLatest,
} from "./albo-tinnvision";

const manifestPath = "data/public/albo/documents-manifest.json";
const webOutput = "artifacts/lamezia-trasparente/dist/public";

type InventoryRow = {
  sha256: string;
  year: string;
  current: boolean;
  reviewed: boolean;
  inBuild: boolean | null;
};

function check(condition: unknown, code: string): asserts condition {
  if (!condition) throw new Error("ALBO_AUDIT_" + code);
}

// No recursive traversal of arbitrary paths. Reuse the ingestion checks for
// directory boundaries, file size, PDF signature and content digest.
async function scan(root: string, sizes: Map<string, number>) {
  const data = path.join(root, "data");
  const directory = await assertArchivedDocumentsRootSafe(data);
  const files = new Set<string>();
  if (!directory) return files;
  for (const year of await readdir(directory)) {
    const folder = await assertArchiveYearDirectorySafe(data, year);
    for (const name of await readdir(folder)) {
      const storage_path = ALBO_DOCUMENT_PREFIX + year + "/" + name;
      const { sha256 } = validateArchivedStoragePath(storage_path);
      const size_bytes = sizes.get(storage_path);
      await verifyArchivedPdfFile(
        data,
        { storage_path, sha256, size_bytes },
        { requireSize: size_bytes !== undefined },
      );
      files.add(storage_path);
    }
  }
  return files;
}

function sameFiles(expected: Set<string>, actual: Set<string>) {
  return (
    expected.size === actual.size &&
    [...expected].every((file) => actual.has(file))
  );
}

export async function auditAlboDocuments(root: string, build?: string) {
  const manifest = validateAlboDocumentsManifest(
    JSON.parse(await readFile(path.join(root, manifestPath), "utf8")),
  );
  const approvals = await readReviewedDocumentServingAllowlist(
    path.join(root, "data"),
  );
  check(approvals, "MISSING_REVIEW_LIST");
  const sizes = new Map<string, number>();
  for (const doc of manifest.documents) {
    check(
      !sizes.has(doc.storage_path) ||
        sizes.get(doc.storage_path) === doc.size_bytes,
      "CONFLICTING_SIZES",
    );
    sizes.set(doc.storage_path, doc.size_bytes);
  }
  const reviewed = new Set(approvals.documents.map((doc) => doc.storage_path));
  const expected = new Set([...sizes.keys(), ...reviewed]);
  check(
    sameFiles(expected, new Set(alboDocumentServingFiles(root))),
    "POLICY_CONFLICT",
  );

  const archive = await scan(root, sizes);
  check(
    [...expected].every((file) => archive.has(file)),
    "MISSING_SOURCE",
  );
  if (build !== undefined) {
    check(
      path.resolve(root) !== path.resolve(build) &&
        (await stat(build)).isDirectory(),
      "INVALID_OUTPUT",
    );
    check(sameFiles(expected, await scan(build, sizes)), "BUILD_MISMATCH");
  }
  const inventory: InventoryRow[] = [...archive].sort().map((file) => {
    const { sha256, year } = validateArchivedStoragePath(file);
    return {
      sha256,
      year,
      current: sizes.has(file),
      reviewed: reviewed.has(file),
      inBuild: build === undefined ? null : expected.has(file),
    };
  });
  const summary = {
    files: archive.size,
    distinctDigests: new Set(inventory.map((row) => row.sha256)).size,
    current: sizes.size,
    reviewed: reviewed.size,
    overlap: sizes.size + reviewed.size - expected.size,
    allowed: expected.size,
    pendingRetentionReview: archive.size - expected.size,
    verifiedInBuild: build === undefined ? null : expected.size,
  };
  return { summary, inventory };
}

// Optional, local-only provenance check. Prior observations never authorise
// serving a file. Join all publication IDs for the same bytes, in Git order.
export function retentionHistory(root: string, rows: InventoryRow[]) {
  const git = (...args: string[]) =>
    execFileSync("git", args, {
      cwd: root,
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
      env: { ...process.env, GIT_NO_LAZY_FETCH: "1" },
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  const commits = git(
    "log",
    "--topo-order",
    "--format=%H",
    "HEAD",
    "--",
    manifestPath,
  )
    .split(/\s+/u)
    .filter(Boolean);
  const pending = new Set(
    rows.filter((r) => !r.current && !r.reviewed).map((r) => r.sha256),
  );
  const last = new Map<string, string>();
  const evidence = new Map<
    string,
    {
      commit: string;
      ids: Set<string>;
      restricted: boolean;
      incomplete: boolean;
    }
  >();
  for (const commit of commits) {
    const manifest = JSON.parse(git("show", commit + ":" + manifestPath));
    check(
      Array.isArray(manifest.documents) && Array.isArray(manifest.decisions),
      "HISTORY_SCHEMA",
    );
    for (const decision of manifest.decisions) {
      if (!decision?.id || last.has(decision.id)) continue;
      const state = decision.preservation_status;
      if (state === "skipped" && decision.reason === "no_document_url") {
        last.set(decision.id, "skipped_no_document_url");
      } else {
        const known = [
          "archived",
          "excluded",
          "human_review_required",
          "skipped",
        ];
        last.set(decision.id, known.includes(state) ? state : "unknown");
      }
    }
    let snapshot: PublicLatest | null | undefined;
    for (const doc of manifest.documents) {
      if (
        !pending.has(doc?.sha256) ||
        typeof doc.id !== "string" ||
        doc.preservation_status !== "archived" ||
        doc.privacy_risk !== "low" ||
        doc.public_visibility !== "publishable" ||
        doc.reason !== "eligible_low_risk_publishable_pdf"
      )
        continue;
      const hit = evidence.get(doc.sha256) ?? {
        commit,
        ids: new Set<string>(),
        restricted: false,
        incomplete: false,
      };
      // Only the most recent archived occurrence for each (digest, ID).
      // Never match a different publication by subject, date or URL alone.
      if (hit.ids.has(doc.id)) continue;
      hit.ids.add(doc.id);
      if (snapshot === undefined) {
        try {
          const value = JSON.parse(
            git("show", commit + ":data/public/albo/latest.json"),
          );
          snapshot = isPublicLatest(value) ? value : null;
        } catch {
          snapshot = null;
        }
      }
      const matches = snapshot?.items.filter(
        (row) =>
          row.id === doc.id &&
          row.source === doc.source &&
          row.publication_number === doc.publication_number &&
          typeof doc.document_url === "string" &&
          row.document_url === doc.document_url,
      );
      if (matches?.length !== 1) {
        hit.incomplete = true;
      } else {
        const projected = reapplyAlboPublicSafety(matches[0]!);
        if (
          projected.privacy_risk !== "low" ||
          projected.public_visibility !== "publishable"
        ) {
          hit.restricted = true;
        }
      }
      evidence.set(doc.sha256, hit);
    }
  }
  const inventory = rows.map((row) => {
    const hit = evidence.get(row.sha256);
    const lastDecisions = [
      ...new Set([...(hit?.ids ?? [])].map((id) => last.get(id) ?? "unknown")),
    ].sort();
    return {
      ...row,
      historicalCommit: hit?.commit ?? null,
      policyRestriction: hit ? hit.restricted : null,
      incompleteEvidence: hit ? hit.incomplete : null,
      linkedIds: hit?.ids.size ?? 0,
      lastDecisions,
    };
  });
  const summary = {
    shallow: git("rev-parse", "--is-shallow-repository") === "true",
    revisions: commits.length,
    pendingDigests: pending.size,
    matched: evidence.size,
    unmatched: pending.size - evidence.size,
    multipleIds: [...evidence.values()].filter((hit) => hit.ids.size > 1)
      .length,
    restrictedUnderCurrentPolicy: [...evidence.values()].filter(
      (hit) => hit.restricted,
    ).length,
    incompleteEvidence: [...evidence.values()].filter((hit) => hit.incomplete)
      .length,
    latestRestricted: inventory.filter((row) =>
      row.lastDecisions.some(
        (s) => s === "excluded" || s === "human_review_required",
      ),
    ).length,
    latestSkippedNoUrl: inventory.filter((row) =>
      row.lastDecisions.includes("skipped_no_document_url"),
    ).length,
  };
  return { inventory, summary };
}

async function main() {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const flags = new Set(process.argv.slice(2));
  check(
    [...flags].every((key) =>
      ["--build", "--history", "--inventory"].includes(key),
    ),
    "UNKNOWN_OPTION",
  );
  const audit = await auditAlboDocuments(
    root,
    flags.has("--build") ? path.join(root, webOutput) : undefined,
  );
  const history = flags.has("--history")
    ? retentionHistory(root, audit.inventory)
    : undefined;
  console.log(
    JSON.stringify({
      ...audit.summary,
      history: history?.summary,
      inventory: flags.has("--inventory")
        ? (history ?? audit).inventory
        : undefined,
    }),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error: unknown) => {
    // Underlying validators may include filenames, URLs or document IDs.
    const msg = error instanceof Error ? error.message : "";
    console.error(
      /^ALBO_AUDIT_[A-Z_]+$/u.test(msg)
        ? msg
        : "ALBO_AUDIT_INVALID_INPUT_OR_FILE",
    );
    process.exitCode = 1;
  });
}
