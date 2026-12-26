// Private reconciliation after publication. Only the aggregate is written by default.
// node --import tsx scripts/civic/auditLinks.mjs [--review] > /tmp/...
import { readFileSync } from 'node:fs';
import { reconcileContracts } from './reconcileContracts.mjs';
import { fileURLToPath } from 'node:url';
import { cronologie } from '../../artifacts/lamezia-trasparente/src/pages/monitoraggio/cronologie.ts';
import { readArchiveLinks } from './archiveLinks.mjs';
import { reviewArchive } from './reviewArchive.mjs';

// A link points a reviewer back to the same immutable bytes. Never discard a
// repeated signal or close it automatically from an earlier editorial decision.
export function priorReview(check, archive = cronologie) {
  const identity = check.cup ? 'cup:' + check.cup : 'cig:' + check.cig;
  const documents = [...new Set(check.evidence?.map(e => e.id))];
  if (!check.cig || !documents.length || documents.some(id => !/^[0-9a-f]{64}$/.test(id))) return null;
  const item = archive.find(row => row.id === identity &&
    (!check.cup || row.verifica.contesto?.includes('CIG ' + check.cig)) &&
    documents.every(id => row.verifica.riferimenti.some(a => a.url.includes('/' + id + '.pdf#page='))));
  return item ? { id: item.id, previousOutcome: item.verifica.esito } : null;
}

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
  let withPriorDocumentReview = 0;
  const checks = report.checks.map(check => {
    const prior = priorReview(check);
    if (prior) withPriorDocumentReview++;
    const key = check.kind + ':' + check.status;
    signals[key] = (signals[key] ?? 0) + 1;
    return prior ? { ...check, prior } : check;
  });
  return {
    version: 1, mode: 'review', status: report.status, coverage: report.coverage,
    sources: index.sources, archiveCoverage: index.coverage,
    textDocumentsByResult: totals, documentsByReference: referenceTypes,
    groupsByCheck: signals, withPriorDocumentReview,
    ...(review ? { cases, checks } : {}),
  };
}

export function auditContracts(review = false) {
  const snapshot = name => JSON.parse(readFileSync(
    new URL('../../data/public/contracts/anac-' + name + '/latest.json', import.meta.url), 'utf8'));
  const { coverage, cases } = reconcileContracts(snapshot('bdncp').cigDetails.records,
    snapshot('awards').records, snapshot('execution').records, snapshot('authority').records);
  return review ? { coverage, cases } : { coverage };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const report = await reviewArchive();
  if (!report.coverage) {
    process.stderr.write('Criteri di pubblicazione non disponibili. Verifica sospesa.\n');
    process.exitCode = 1;
  } else {
    const review = process.argv.includes('--review');
    const result = reconcile(report, readArchiveLinks(), review);
    result.contractAudit = auditContracts(review);
    process.stdout.write(JSON.stringify(result, null, 2) + '\n');
    if (report.status !== 'complete') process.exitCode = 2;
  }
}
