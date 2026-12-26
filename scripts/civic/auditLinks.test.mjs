import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcile } from './auditLinks.mjs';

const cig = 'B000000001', other = 'B000000002', cup = 'C00A00000000001', another = 'C00A00000000002';
const index = {
  rows: [{ cig, cups: [cup, another], status: 'linked' }, { cig: other, cups: [], status: 'conflict' }],
  byCig: { [cig]: ['2026/1', '2026/2'], [other]: ['2026/4'] },
};
const doc = (id, cig, cup) => ({ id, cig, cup, status: 'read', references: [
  { kind: 'cup', page: 1, value: cup },
  { kind: 'cup', page: 2, value: cup },
  { kind: 'cig', page: 1, value: cig },
  { kind: 'cig', page: 3, value: 'B000009999' },
].filter(r => r.value) });
const report = {
  mode: 'review', status: 'incomplete', coverage: { readDocuments: 6, unreadableDocuments: 1 },
  documents: [
    doc('one', cig, another), doc('two', cig, 'C00A00000000003'), doc('three', other, cup),
    doc('four', null, cup), doc('five', 'B000000099', cup), doc('six', cig, null),
    { id: 'seven', status: 'needs-ocr' },
  ], checks: [{ kind: 'chapter', status: 'review', evidence: [{ id: 'private' }] }],
};

test('count once by document and reserve all identifiers and page evidence to private review', () => {
  const result = reconcile(report, index);
  assert.equal(result.status, 'incomplete');
  assert.deepEqual(result.textDocumentsByResult, {
    consistent: 1, 'review-cup': 1, conflict: 1, 'no-unique-cig': 1, 'outside-index': 1, 'no-unique-cup': 1,
  });
  assert.equal(result.documentsByReference.cup, 5);
  assert.deepEqual(result.groupsByCheck, { 'chapter:review': 1 });
  assert.doesNotMatch(JSON.stringify(result), /private|B00000|C00A|2026\//);
  assert.throws(() => reconcile({ ...report, coverage: null }, index));
});

test('multiple publications are references, ambiguous CIGs cannot assign a CUP even when it exists elsewhere', () => {
  const { cases } = reconcile(report, index, true);
  assert.equal(cases.length, 5);
  assert.deepEqual(cases[0].publicationsCitingCig, ['2026/1', '2026/2']);
  assert.deepEqual(cases[0].pages.map(r => r.page), [1, 2, 1]);
  assert.equal(cases[1].status, 'review-cup');
  assert.deepEqual(cases[2].archiveCups, []);
  assert.equal(cases[3].status, 'outside-index');
  assert.equal(cases[4].cup, null);
});
