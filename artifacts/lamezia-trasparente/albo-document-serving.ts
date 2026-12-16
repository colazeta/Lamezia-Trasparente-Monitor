import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, unlinkSync } from "node:fs";
import path from "node:path";

export const ALBO_DOCUMENT_PREFIX = "data/public/albo/documents/";

const PUBLIC_PDF_PATH =
  /^data\/public\/albo\/documents\/[0-9]{4}\/([a-f0-9]{64})\.pdf$/iu;

export function alboDocumentServingFiles(repoRoot: string): string[] {
  const manifest = readJsonObject(
    path.join(repoRoot, "data/public/albo/documents-manifest.json"),
  );
  const reviewed = readJsonObject(
    path.join(
      repoRoot,
      "data/public/albo/reviewed-document-serving-allowlist.json",
    ),
  );

  // A stale archive row or earlier human approval must not override a
  // current exclusion. An absent publication alone is not a revocation.
  if (!Array.isArray(manifest.decisions)) return [];
  const archived = new Map<string, Record<string, unknown>>();
  const restricted = new Set<string>();
  for (const value of manifest.decisions) {
    const row = objectValue(value);
    if (
      !row ||
      typeof row.publication_number !== "string" ||
      !row.publication_number
    )
      return [];
    if (
      row.public_visibility !== "publishable" ||
      row.privacy_risk !== "low" ||
      row.preservation_status === "excluded" ||
      row.preservation_status === "human_review_required"
    ) {
      restricted.add(row.publication_number);
    } else if (typeof row.id === "string" && currentManifestDocumentPath(row)) {
      archived.set(row.id, row);
    }
  }

  const allowed = new Set<string>();
  for (const value of arrayValue(manifest.documents)) {
    const row = objectValue(value);
    if (
      !row ||
      typeof row.id !== "string" ||
      typeof row.publication_number !== "string"
    )
      continue;
    const decision = archived.get(row.id);
    const file = currentManifestDocumentPath(row);
    if (
      file &&
      decision?.storage_path === file &&
      decision.publication_number === row.publication_number &&
      !restricted.has(row.publication_number)
    )
      allowed.add(file);
  }
  for (const value of arrayValue(reviewed.documents)) {
    const row = objectValue(value);
    const file = reviewedDocumentPath(row);
    if (
      file &&
      typeof row?.source_publication_number === "string" &&
      row.source_publication_number &&
      !restricted.has(row.source_publication_number)
    )
      allowed.add(file);
  }
  return [...allowed].sort();
}

export function pruneUnallowlistedAlboDocumentFiles(
  repoRoot: string,
  outputDir: string,
): string[] {
  const resolvedRepoRoot = path.resolve(repoRoot);
  const resolvedOutputDir = path.resolve(outputDir);
  if (resolvedOutputDir === resolvedRepoRoot) {
    throw new Error(
      "Refusing to prune Albo documents from the repository root",
    );
  }

  const documentRoot = path.join(resolvedOutputDir, ALBO_DOCUMENT_PREFIX);
  if (!existsSync(documentRoot)) return [];

  const allowed = new Set(alboDocumentServingFiles(repoRoot));
  const removed: string[] = [];
  const visit = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const absolutePath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        visit(absolutePath);
        continue;
      }
      if (!entry.isFile() || !/\.pdf$/iu.test(entry.name)) continue;

      const relativePath = path
        .relative(resolvedOutputDir, absolutePath)
        .replace(/\\/gu, "/");
      if (allowed.has(relativePath)) continue;
      unlinkSync(absolutePath);
      removed.push(relativePath);
    }
  };

  visit(documentRoot);
  return removed.sort();
}

export function readVerifiedAlboDocument(
  repoRoot: string,
  relativePath: string,
): Buffer | null {
  if (!alboDocumentServingFiles(repoRoot).includes(relativePath)) return null;

  const match = PUBLIC_PDF_PATH.exec(relativePath);
  const expectedSha256 = match?.[1]?.toLowerCase();
  if (!expectedSha256) return null;

  const absolutePath = path.join(repoRoot, relativePath);
  if (!existsSync(absolutePath)) return null;
  const source = readFileSync(absolutePath);
  const actualSha256 = createHash("sha256").update(source).digest("hex");
  return actualSha256 === expectedSha256 ? source : null;
}

function currentManifestDocumentPath(value: unknown): string | null {
  const document = objectValue(value);
  if (
    !document ||
    document.public_visibility !== "publishable" ||
    document.privacy_risk !== "low" ||
    document.preservation_status !== "archived" ||
    document.reason !== "eligible_low_risk_publishable_pdf" ||
    document.content_type !== "application/pdf"
  ) {
    return null;
  }
  return verifiedStoragePath(document.storage_path, document.sha256);
}

function reviewedDocumentPath(value: unknown): string | null {
  const document = objectValue(value);
  if (
    !document ||
    document.review_status !== "approved_public_civic_document"
  ) {
    return null;
  }
  return verifiedStoragePath(document.storage_path, document.sha256);
}

function verifiedStoragePath(
  storagePath: unknown,
  sha256: unknown,
): string | null {
  if (typeof storagePath !== "string" || typeof sha256 !== "string") {
    return null;
  }
  const match = PUBLIC_PDF_PATH.exec(storagePath);
  return match?.[1]?.toLowerCase() === sha256.toLowerCase()
    ? storagePath
    : null;
}

function readJsonObject(filePath: string): Record<string, unknown> {
  const parsed = JSON.parse(readFileSync(filePath, "utf8")) as unknown;
  const object = objectValue(parsed);
  if (!object) throw new Error(`Invalid Albo document allow-list: ${filePath}`);
  return object;
}

function arrayValue(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function objectValue(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
