import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { type TestContext } from "node:test";

import { auditAlboDocuments, retentionHistory } from "./albo-document-audit";
import {
  alboDocumentServingFiles,
  pruneUnallowlistedAlboDocumentFiles,
  readVerifiedAlboDocument,
} from "../artifacts/lamezia-trasparente/albo-document-serving";

const manifestPath = "data/public/albo/documents-manifest.json";
const reviewPath = "data/public/albo/reviewed-document-serving-allowlist.json";
const source_url = "https://albo.tinnvision.cloud/";
const date = "2026-07-04T10:00:00.000Z";
const identity = {
  source: "fixture",
  source_url,
  retrieved_at: date,
  verification_status: "official_source_acquired",
};
function pdf(text: string) {
  const bytes = Buffer.from("%PDF-1.7 " + text);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  return {
    bytes,
    sha256,
    storage_path: "data/public/albo/documents/2026/" + sha256 + ".pdf",
  };
}
const current = pdf("current"),
  reviewed = pdf("reviewed"),
  retained = pdf("retained");
const decision = {
  ...identity,
  id: "doc-1",
  publication_number: "2026/1",
  privacy_risk: "low",
  public_visibility: "publishable",
  preservation_status: "archived",
  content_type: "application/pdf",
  reason: "eligible_low_risk_publishable_pdf",
  storage_path: current.storage_path,
  sha256: current.sha256,
  size_bytes: current.bytes.length,
  document_url: source_url + "fixture.pdf",
};

async function fixture(t: TestContext) {
  const root = await mkdtemp(path.join(tmpdir(), "albo-audit-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const build = path.join(root, "build");
  for (const dir of [root, build]) {
    await mkdir(path.join(dir, path.dirname(current.storage_path)), {
      recursive: true,
    });
    for (const file of [current, reviewed])
      await writeFile(path.join(dir, file.storage_path), file.bytes);
  }
  await writeFile(path.join(root, retained.storage_path), retained.bytes);
  // Only the policy is reused. All document rows and PDF bytes are synthetic.
  const { policy } = JSON.parse(
    await readFile(
      new URL("../data/public/albo/documents-manifest.json", import.meta.url),
      "utf8",
    ),
  );
  const manifest = {
    ...identity,
    policy,
    generated_at: date,
    warnings: [],
    counts: {
      considered: 1,
      eligible: 1,
      archived: 1,
      excluded: 0,
      skipped: 0,
      human_review_required: 0,
      revoked: 0,
    },
    documents: [{ ...decision }],
    decisions: [{ ...decision }],
  };
  const approvals = {
    schema_version: "albo-reviewed-document-serving.v1",
    reviewed_at: date,
    source: "fixture",
    source_url,
    known_limits: ["fixture"],
    documents: [
      {
        storage_path: reviewed.storage_path,
        sha256: reviewed.sha256,
        review_status: "approved_public_civic_document",
        source_publication_number: "2026/2",
        evidence_ref: "test",
        reason: "fixture",
      },
    ],
  };
  const save = async () => {
    await writeFile(path.join(root, manifestPath), JSON.stringify(manifest));
    await writeFile(path.join(root, reviewPath), JSON.stringify(approvals));
  };
  await save();
  return { root, build, manifest, approvals, save };
}

test("reconciles an exact output, keeps unlisted bytes, and never treats no build as zero", async (t) => {
  const { root, build } = await fixture(t);
  const result = await auditAlboDocuments(root, build);
  assert.deepEqual(result.summary, {
    files: 3,
    distinctDigests: 3,
    current: 1,
    reviewed: 1,
    overlap: 0,
    allowed: 2,
    pendingRetentionReview: 1,
    verifiedInBuild: 2,
  });
  assert.equal((await auditAlboDocuments(root)).summary.verifiedInBuild, null);
  assert.deepEqual(await auditAlboDocuments(root, build), result);
  assert.doesNotMatch(JSON.stringify(result), /https:|\.pdf|doc-1|2026\/1/);
  assert.equal(readVerifiedAlboDocument(root, retained.storage_path), null);
  assert.deepEqual(
    await readFile(path.join(root, retained.storage_path)),
    retained.bytes,
  );
});

test("counts an approval shared with the current manifest once", async (t) => {
  const { root, build, approvals, save } = await fixture(t);
  approvals.documents.push({
    ...approvals.documents[0]!,
    storage_path: current.storage_path,
    sha256: current.sha256,
    source_publication_number: decision.publication_number,
  });
  await save();
  const { summary } = await auditAlboDocuments(root, build);
  assert.equal(summary.reviewed, 2);
  assert.equal(summary.overlap, 1);
  assert.equal(summary.allowed, 2);
});

test("incomplete authorisations cannot count as a successful audit", async (t) => {
  const { root, manifest, save } = await fixture(t);
  await rm(path.join(root, reviewPath));
  await assert.rejects(auditAlboDocuments(root), /MISSING_REVIEW_LIST/);
  Reflect.deleteProperty(manifest.documents[0]!, "privacy_risk");
  await save();
  assert.equal(readVerifiedAlboDocument(root, current.storage_path), null);
  await assert.rejects(auditAlboDocuments(root));
});

test("rejects a same-count substitution, missing source and damaged retained bytes", async (t) => {
  const { root, build } = await fixture(t);
  await rm(path.join(build, current.storage_path));
  await writeFile(path.join(build, retained.storage_path), retained.bytes);
  await assert.rejects(auditAlboDocuments(root, build), /BUILD_MISMATCH/);
  await writeFile(
    path.join(root, retained.storage_path),
    pdf("different").bytes,
  );
  await assert.rejects(auditAlboDocuments(root), /digest/);
  await rm(path.join(root, retained.storage_path));
  await rm(path.join(root, current.storage_path));
  await assert.rejects(auditAlboDocuments(root), /MISSING_SOURCE/);
});

test("rejects altered build bytes and symbolic links in a PDF tree", async (t) => {
  const { root, build } = await fixture(t);
  const target = path.join(build, reviewed.storage_path);
  await writeFile(target, current.bytes);
  await assert.rejects(auditAlboDocuments(root, build), /digest/);
  await rm(target);
  await symlink(path.join(root, reviewed.storage_path), target);
  await assert.rejects(auditAlboDocuments(root, build), /symlink/);
});

test("rejects an unpaired document and stale permissions on either side", async (t) => {
  const { root, manifest, save } = await fixture(t);
  manifest.documents[0]!.privacy_risk = "medium";
  await save();
  assert.equal(readVerifiedAlboDocument(root, current.storage_path), null);
  await assert.rejects(auditAlboDocuments(root), /coherence/);
  manifest.documents[0]!.privacy_risk = "low";
  manifest.decisions[0]!.public_visibility = "metadata_only";
  await save();
  assert.equal(readVerifiedAlboDocument(root, current.storage_path), null);
  await assert.rejects(auditAlboDocuments(root));
  manifest.decisions = [];
  await save();
  assert.equal(readVerifiedAlboDocument(root, current.storage_path), null);
  await assert.rejects(auditAlboDocuments(root), /unpaired/);
});

test("a current restriction overrides an old approval until reconciled, without deleting the archive", async (t) => {
  const { root, build, manifest, approvals, save } = await fixture(t);
  const blocked = {
    ...identity,
    id: "doc-2",
    publication_number: "2026/2",
    privacy_risk: "high",
    public_visibility: "metadata_only",
    preservation_status: "excluded",
    reason: "privacy_excluded",
  };
  Object.assign(manifest, { decisions: [decision, blocked] });
  Object.assign(manifest.counts, { considered: 2, excluded: 1 });
  await save();
  assert.deepEqual(alboDocumentServingFiles(root), [current.storage_path]);
  assert.equal(readVerifiedAlboDocument(root, reviewed.storage_path), null);
  await assert.rejects(auditAlboDocuments(root), /POLICY_CONFLICT/);
  Object.assign(blocked, {
    privacy_risk: "medium",
    public_visibility: "publishable_with_minimisation",
    preservation_status: "human_review_required",
    reason: "human_review_required",
  });
  Object.assign(manifest.counts, { excluded: 0, human_review_required: 1 });
  await save();
  assert.equal(readVerifiedAlboDocument(root, reviewed.storage_path), null);
  approvals.documents = [];
  await save();
  await assert.rejects(auditAlboDocuments(root, build), /BUILD_MISMATCH/);
  assert.deepEqual(pruneUnallowlistedAlboDocumentFiles(root, build), [
    reviewed.storage_path,
  ]);
  assert.equal(
    (await auditAlboDocuments(root, build)).summary.verifiedInBuild,
    1,
  );
  assert.deepEqual(
    await readFile(path.join(root, reviewed.storage_path)),
    reviewed.bytes,
  );
});

test("history preserves multiple identities and a later skipped decision without granting serving rights", async (t) => {
  const { root, manifest, save } = await fixture(t);
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd: root, stdio: "pipe" });
  git("init", "-q");
  const latest = "data/public/albo/latest.json";
  const commit = () => {
    git("add", manifestPath, latest);
    git(
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.invalid",
      "-c",
      "commit.gpgsign=false",
      "commit",
      "-qm",
      "fixture",
    );
  };
  const old = ["old-a", "old-b"].map((id) => ({
    ...decision,
    id,
    sha256: retained.sha256,
    storage_path: retained.storage_path,
    size_bytes: retained.bytes.length,
  }));
  // One ID has a restriction under today's rules. The other has a different
  // URL and cannot be treated as an exact match.
  await writeFile(
    path.join(root, latest),
    JSON.stringify({
      retrieved_at: date,
      excluded: [],
      items: old.map((doc, i) => ({
        ...doc,
        known_limits: [],
        act_type: "ART.143 CPC (CODICE PROCEDURA CIVILE)",
        subject: "Notifica di atto",
        office: "Comune",
        publication_start: "2026-07-04",
        publication_end: "2026-07-15",
        document_url: i === 0 ? doc.document_url : source_url + "unrelated.pdf",
      })),
    }),
  );
  await writeFile(
    path.join(root, manifestPath),
    JSON.stringify({ documents: old, decisions: old }),
  );
  commit();
  await writeFile(
    path.join(root, manifestPath),
    JSON.stringify({
      documents: [],
      decisions: [
        {
          id: "old-a",
          preservation_status: "skipped",
          reason: "no_document_url",
        },
      ],
    }),
  );
  commit();
  await save();
  commit();
  const result = retentionHistory(
    root,
    (await auditAlboDocuments(root)).inventory,
  );
  assert.equal(result.summary.matched, 1);
  assert.equal(result.summary.multipleIds, 1);
  assert.equal(result.summary.latestSkippedNoUrl, 1);
  assert.equal(result.summary.restrictedUnderCurrentPolicy, 1);
  assert.equal(result.summary.incompleteEvidence, 1);
  assert.doesNotMatch(
    JSON.stringify(result),
    /Notifica|ART.143|https:|old-a|old-b/,
  );
  assert.deepEqual(
    result.inventory.find((r) => r.sha256 === retained.sha256)?.lastDecisions,
    ["archived", "skipped_no_document_url"],
  );
  assert.equal(readVerifiedAlboDocument(root, retained.storage_path), null);
});
