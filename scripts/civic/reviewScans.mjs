// Optional, post-publication experiment. Never run as part of acquisition, CI or deploy.
// node --import tsx scripts/civic/reviewScans.mjs [--lang ita|eng] [--review]
// No network, files written or unlabelled identifiers. Inspect each hint on the original.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { alboDocumentServingFiles } from '../../artifacts/lamezia-trasparente/albo-document-serving.ts';
import { validateArchivedStoragePath, verifyArchivedPdfFile } from '../albo-document-storage.ts';
import { reviewArchive } from './reviewArchive.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const maxPages = 100;
const MiB = 1024 * 1024;
const useful = text => /[a-z]{3}/i.test(text);

// Repeat readActs' exact physical-page split and threshold on the verified bytes.
// If page counts or usable-text counts disagree, do not rasterise any page.
export function missingPages(doc, text) {
  const pages = text.replace(/\f$/, '').split('\f');
  const missing = pages.flatMap((page, i) => useful(page) ? [] : [i + 1]);
  if (doc.pageCount !== pages.length || doc.textPages !== pages.length - missing.length
    || doc.status !== (doc.textPages ? 'read' : 'needs-ocr')) throw Error('Inconsistent page count');
  return missing;
}

// No guessing O/0 or I/1, no stitching fragments across words or page boundaries.
export function possibleCodes(text) {
  const line = text.normalize('NFKC').toUpperCase().replace(/\s+/gu, ' ');
  const codes = pattern => [...new Set([...line.matchAll(pattern)].map(m => m[1]))];
  return {
    cigs: codes(/\bC\.?I\.?G\.? ?[:–-]? ?([A-F0-9XYZ][A-F0-9]{9})\b/g).filter(c => /\d/.test(c)),
    cups: codes(/\bC\.?U\.?P\.? ?[:–-]? ?([A-Z]\d{2}[A-Z]\d{11})\b/g),
  };
}

function run(program, args, input, maxBuffer, deadline) {
  const timeout = Math.min(20_000, deadline - Date.now());
  if (timeout <= 0) throw Error('Timed out');
  const child = spawnSync(program, args, {
    input, maxBuffer, timeout, killSignal: 'SIGKILL',
    env: { ...process.env, OMP_THREAD_LIMIT: '1' },
  });
  if (child.status !== 0 || child.error) throw Error('Offline tool unavailable or failed');
  return child.stdout;
}

// The policy must be unchanged throughout the run. Abort before returning even an
// aggregate if a revocation or a new approval arrives while processing the snapshot.
function policyHash() {
  const hash = createHash('sha256');
  for (const file of ['documents-manifest.json', 'reviewed-document-serving-allowlist.json']) {
    const path = join(root, 'data/public/albo', file);
    if (realpathSync(path) !== path) throw Error('Policy path changed');
    hash.update(readFileSync(path)).update('\0');
  }
  return hash.digest('hex');
}

export async function reviewScans({ language = 'ita', review = false } = {}) {
  if (!['ita', 'eng'].includes(language)) throw Error('Unsupported language');
  const snapshot = policyHash();
  const assertCurrent = () => {
    if (policyHash() !== snapshot) throw Error('Policy changed');
  };
  const report = await reviewArchive();
  if (!report.coverage || !report.coverage.allowedPaths) throw Error('No verified policy or files');
  const paths = new Map(alboDocumentServingFiles(root).map(path => [validateArchivedStoragePath(path).sha256, path]));
  assertCurrent();
  const deadline = Date.now() + 8 * 60_000;
  const models = run('tesseract', ['--list-langs'], undefined, MiB, deadline).toString().split(/\s+/);
  if (!models.includes(language)) throw Error('Language unavailable');
  const { totalPages, pagesWithText, missingPaths, rejectedPaths, unreadableDocuments, needsOcr } = report.coverage;
  const coverage = { pagesWithoutText: totalPages - pagesWithText, attempted: 0, processed: 0,
    withText: 0, withCodes: 0, withCig: 0, withCup: 0, failed: 0, skipped: 0 };
  const hints = [];
  for (const doc of report.documents) {
    if (coverage.attempted >= maxPages || Date.now() >= deadline) break;
    if (!['read', 'needs-ocr'].includes(doc.status) || doc.textPages >= doc.pageCount
      || doc.pageCount > maxPages || doc.sha256 !== doc.id || !paths.has(doc.id)) continue;
    let input, pages;
    try {
      input = await verifyArchivedPdfFile(join(root, 'data'),
        { storage_path: paths.get(doc.id), sha256: doc.id }, { requireSize: false });
      pages = missingPages(doc, run('pdftotext', ['-layout', '-enc', 'UTF-8', '-', '-'],
        input, 32 * MiB, deadline).toString());
    } catch { continue; }
    for (const page of pages) {
      if (coverage.attempted >= maxPages || Date.now() >= deadline) break;
      assertCurrent();
      coverage.attempted++;
      try {
        const n = String(page);
        const image = run('pdftoppm', ['-f', n, '-l', n, '-singlefile', '-gray', '-scale-to', '2400', '-'],
          input, 8 * MiB, deadline);
        const text = run('tesseract', ['stdin', 'stdout', '-l', language], image, MiB, deadline).toString();
        const { cigs, cups } = possibleCodes(text);
        coverage.processed++;
        if (useful(text)) coverage.withText++;
        if (cigs.length) coverage.withCig++;
        if (cups.length) coverage.withCup++;
        if (cigs.length || cups.length) {
          coverage.withCodes++;
          if (review) hints.push({ id: doc.id, page, cigs, cups });
        }
      } catch { coverage.failed++; }
    }
  }
  assertCurrent();
  coverage.skipped = coverage.pagesWithoutText - coverage.attempted;
  const incomplete = missingPaths || rejectedPaths || unreadableDocuments > needsOcr
    || coverage.withText !== coverage.pagesWithoutText;
  return { mode: 'ocr-hints', language, status: incomplete ? 'incomplete' : 'processed',
    coverage, ...(review ? { hints } : {}) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const args = process.argv.slice(2);
    const review = args.includes('--review');
    if (review) args.splice(args.indexOf('--review'), 1);
    if (args.length && (args.length !== 2 || args[0] !== '--lang')) throw Error('Unexpected argument');
    const result = await reviewScans({ review, language: args[1] });
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    if (result.status !== 'processed') process.exitCode = 2;
  } catch {
    process.stderr.write('Verifica sospesa. Controllare archivio, strumenti e modello locale. Uso: reviewScans.mjs [--lang ita|eng] [--review]\n');
    process.exitCode = 1;
  }
}
