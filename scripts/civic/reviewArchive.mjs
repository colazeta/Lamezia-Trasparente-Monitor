// Independent, offline review of the public Albo snapshot. Never run from acquisition,
// deployment or a browser. Keep stdout outside the public tree. Node >= 22.18 or tsx.
// node scripts/civic/reviewArchive.mjs > review.json
// No crawling or parsing of incoming Albo records. The preservation manifest and
// its no_pdf_parsing/no_ocr policy stay unchanged. Only the serving policy grants access.
import { readFile, realpath } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alboDocumentServingFiles } from '../../artifacts/lamezia-trasparente/albo-document-serving.ts';
import {
  readReviewedDocumentServingAllowlist, validateArchivedStoragePath, verifyArchivedPdfFile,
} from '../albo-document-storage.ts';
import { readActs } from './readActs.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));

async function inventory(directory) {
  const data = join(directory, 'data');
  const current = join(data, 'public/albo/documents-manifest.json');
  const review = join(data, 'public/albo/reviewed-document-serving-allowlist.json');
  // Do not follow a substituted directory or policy file.
  if (await realpath(current) !== current || await realpath(review) !== review) return null;
  const manifest = JSON.parse(await readFile(current, 'utf8'));
  const historical = await readReviewedDocumentServingAllowlist(data);
  if (!historical || !Array.isArray(manifest.documents) || !Array.isArray(manifest.decisions)
      || manifest.decisions.some(row => !row || typeof row.publication_number !== 'string' || !row.publication_number)) return null;
  const sizes = new Map();
  for (const row of manifest.documents) {
    if (sizes.has(row.storage_path) && sizes.get(row.storage_path) !== row.size_bytes) return null;
    sizes.set(row.storage_path, row.size_bytes);
  }
  // Delegate exclusions, current revocations and historical approvals to the same
  // function that determines which paths may appear on the public site.
  const allowed = alboDocumentServingFiles(directory);
  return { data, sizes, allowed, reviewed: new Set(historical.documents.map(d => d.storage_path)) };
}

export async function reviewArchive(directory = root) {
  const base = resolve(directory);
  const policy = await inventory(base).catch(() => null);
  if (!policy) return { mode: 'review', status: 'policy-unavailable', coverage: null, documents: [], checks: [] };
  const { allowed, sizes, reviewed, data } = policy;
  const inputs = new Map();
  let missing = 0;
  let rejected = 0;
  for (const path of allowed) {
    try {
      const { sha256 } = validateArchivedStoragePath(path);
      // Enforce the repository's 10 MiB cap, no symlinks, PDF signature, and the
      // physical SHA-256. A declared size is mandatory for current documents.
      await verifyArchivedPdfFile(data, { storage_path: path, sha256, size_bytes: sizes.get(path) },
        { requireSize: sizes.has(path) });
      inputs.set(sha256, { id: sha256, path, sha256 });
    } catch (error) {
      if (error?.code === 'ENOENT') missing++;
      else rejected++;
    }
  }
  // The reader verifies the digest again on the same bytes passed to Poppler.
  const report = inputs.size ? await readActs([...inputs.values()], { directory: base })
    : { mode: 'review', documents: [], checks: [] };
  const read = report.documents.filter(row => row.status === 'read');
  // A readable document can still contain pages without extractable text.
  // Preserve the document-level count, but never report complete page coverage.
  const partiallyReadable = read.filter(d => d.textPages < d.pageCount).length;
  const incomplete = missing + rejected + inputs.size - read.length + partiallyReadable;
  return {
    ...report,
    status: !allowed.length ? 'empty' : incomplete ? 'incomplete' : 'complete',
    coverage: {
      allowedPaths: allowed.length,
      currentPaths: allowed.filter(file => sizes.has(file)).length,
      reviewedPaths: allowed.filter(file => reviewed.has(file)).length,
      missingPaths: missing,
      rejectedPaths: rejected,
      verifiedPaths: allowed.length - missing - rejected,
      verifiedDocuments: inputs.size,
      readDocuments: read.length,
      unreadableDocuments: inputs.size - read.length,
      totalPages: report.documents.reduce((n, d) => n + d.pageCount, 0),
      pagesWithText: read.reduce((n, d) => n + d.textPages, 0),
      partiallyReadable,
      needsOcr: report.documents.filter(d => d.status === 'needs-ocr').length,
      withReferences: read.filter(row => row.references.length).length,
      withCupAndCig: read.filter(row => row.cup && row.cig).length,
    },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const report = await reviewArchive();
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  if (report.status === 'policy-unavailable') process.exitCode = 1;
}
