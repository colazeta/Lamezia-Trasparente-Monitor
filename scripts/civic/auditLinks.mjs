// Private reconciliation after publication. Only the aggregate is written by default.
// node --import tsx scripts/civic/auditLinks.mjs [--review] > /tmp/...
import { fileURLToPath } from 'node:url';
import { readArchiveLinks } from './archiveLinks.mjs';
import { reviewArchive } from './reviewArchive.mjs';

export function reconcile(report, index, review = false) {
  if (!report.coverage || report.mode !== 'review') throw Error('Archivio non verificabile');
  const grouped = new Map(index.rows.map(row => [row.cig, row]));
  const cases = [];
  const totals = {};
  const signals = {};
  const referenceTypes = {};
  for (const doc of report.documents) {
    if (doc.status !== 'read') continue;
    for (const kind of new Set(doc.references.map(r => r.kind))) {
      referenceTypes[kind] = (referenceTypes[kind] ?? 0) + 1;
    }
    const row = grouped.get(doc.cig);
    // Compare the contract identifier only. Never assert identity of two publications,
    // copy a project to the register or infer eligibility from a shared CUP.
    const status = !doc.cig ? 'no-unique-cig'
      : !row ? 'outside-index'
      : row.status !== 'linked' ? row.status
      : !doc.cup ? 'no-unique-cup'
      : row.cups.includes(doc.cup) ? 'consistent' : 'review-cup';
    totals[status] = (totals[status] ?? 0) + 1;
    if (review && doc.cig) {
      cases.push({
        id: doc.id, cig: doc.cig, cup: doc.cup, status,
        pages: doc.references.filter(r => ['cig', 'specificCig', 'cup'].includes(r.kind)
          && [doc.cup, doc.cig].includes(r.value)),
        archiveCups: row?.cups ?? [],
        publicationsCitingCig: index.byCig[doc.cig] ?? [],
      });
    }
  }
  for (const check of report.checks) {
    const key = check.kind + ':' + check.status;
    signals[key] = (signals[key] ?? 0) + 1;
  }
  return {
    version: 1, mode: 'review', status: report.status, coverage: report.coverage,
    sources: index.sources, archiveCoverage: index.coverage,
    textDocumentsByResult: totals, documentsByReference: referenceTypes,
    groupsByCheck: signals,
    ...(review ? { cases, checks: report.checks } : {}),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const report = await reviewArchive();
  if (!report.coverage) {
    process.stderr.write('Criteri di pubblicazione non disponibili. Verifica sospesa.\n');
    process.exitCode = 1;
  } else {
    const result = reconcile(report, readArchiveLinks(), process.argv.includes('--review'));
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    if (report.status !== 'complete') process.exitCode = 2;
  }
}
