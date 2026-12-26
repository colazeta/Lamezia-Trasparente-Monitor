import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, writeFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { reviewArchive } from './reviewArchive.mjs';

// The bytes have a PDF signature but no valid pages. The policy tests are independent
// of Poppler. readActs.test.mjs checks actual text extraction from a complete fixture.
const bytes = '%PDF-1.4\nprivate-mock-text\n';
const hash = createHash('sha256').update(bytes).digest('hex');
const current = {
  id: 'albo-2026-1', publication_number: '2026/1', sha256: hash, size_bytes: bytes.length,
  storage_path: 'data/public/albo/documents/2026/' + hash + '.pdf', content_type: 'application/pdf',
  public_visibility: 'publishable', privacy_risk: 'low', preservation_status: 'archived',
  reason: 'eligible_low_risk_publishable_pdf',
};
const historical = {
  storage_path: current.storage_path, sha256: hash, source_publication_number: '2026/1',
  review_status: 'approved_public_civic_document', evidence_ref: 'test', reason: 'test',
};

async function setup(t, documents = [current], decisions = [current], reviewed = []) {
  const root = await mkdtemp(join(tmpdir(), 'reviewArchive-'));
  t.after(() => rm(root, { force: true, recursive: true }));
  const dir = join(root, 'data/public/albo');
  await mkdir(join(dir, 'documents/2026'), { recursive: true });
  await writeFile(join(dir, 'documents-manifest.json'), JSON.stringify({ documents, decisions }));
  await writeFile(join(dir, 'reviewed-document-serving-allowlist.json'), JSON.stringify({
    schema_version: 'albo-reviewed-document-serving.v1', reviewed_at: '2026-12-01',
    source: 'Test', source_url: 'https://www.comune.lamezia-terme.cz.it/', known_limits: [],
    documents: reviewed,
  }));
  return root;
}

test('no physical PDFs is incomplete coverage, no source files means unknown policy', async t => {
  const root = await setup(t);
  const report = await reviewArchive(root);
  assert.equal(report.status, 'incomplete');
  assert.equal(report.coverage.allowedPaths, 1);
  assert.equal(report.coverage.missingPaths, 1);
  assert.equal(report.coverage.readDocuments, 0);
  assert.deepEqual(report.documents, []);
  assert.equal((await reviewArchive(join(root, 'missing'))).status, 'policy-unavailable');
});

test('current exclusion takes precedence over a historical approval, no unlisted file is scanned', async t => {
  const root = await setup(t, [current], [current, { ...current, privacy_risk: 'high' }], [historical]);
  await writeFile(join(root, current.storage_path), bytes);
  await writeFile(join(root, 'data/public/albo/documents/2026/other.pdf'), bytes);
  const report = await reviewArchive(root);
  assert.equal(report.status, 'empty');
  assert.equal(report.coverage.allowedPaths, 0);
  assert.deepEqual(report.documents, []);
});

test('enforce declared size, PDF digest and symlink protection before passing bytes to the reader', async t => {
  for (const kind of ['wrong-size', 'wrong-digest', 'symlink']) {
    const row = kind === 'wrong-size' ? { ...current, size_bytes: 1 } : current;
    const root = await setup(t, [row], [row]);
    const file = join(root, current.storage_path);
    if (kind === 'symlink') {
      await writeFile(join(root, 'other.pdf'), bytes);
      await symlink(join(root, 'other.pdf'), file);
    } else await writeFile(file, kind === 'wrong-size' ? bytes : bytes.replace('mock', 'test'));
    const report = await reviewArchive(root);
    assert.equal(report.coverage.rejectedPaths, 1);
    assert.deepEqual(report.documents, []);
  }
});

test('only approved, verified local bytes reach the reader. A shared file counts once', async t => {
  const root = await setup(t, [current], [current], [historical]);
  await writeFile(join(root, current.storage_path), bytes);
  const report = await reviewArchive(root);
  assert.equal(report.mode, 'review');
  assert.equal(report.coverage.reviewedPaths, 1);
  assert.equal(report.coverage.currentPaths, 1);
  assert.equal(report.coverage.verifiedDocuments, 1);
  assert.equal(report.coverage.unreadableDocuments, 1);
  assert.equal(report.documents[0].id, hash);
  assert.doesNotMatch(JSON.stringify(report), /private-mock|storage_path|albo-2026|\.pdf|2026\/1/);
});
