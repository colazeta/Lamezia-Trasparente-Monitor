import test from 'node:test';
import assert from 'node:assert/strict';
import { missingPages, possibleCodes, reviewScans } from './reviewScans.mjs';

// No OCR, real documents, external processes or language data in the test suite.
test('select only pages without usable native text, retaining physical page numbers', () => {
  const partial = { status: 'read', pageCount: 5, textPages: 2 };
  assert.deepEqual(missingPages(partial, '\fTesto\f42\fAB\fCIG\f'), [1, 3, 4]);
  assert.deepEqual(missingPages({ status: 'read', pageCount: 1, textPages: 1 }, 'Atto'), []);
  assert.deepEqual(missingPages({ status: 'needs-ocr', pageCount: 2, textPages: 0 }, '\f\f'), [1, 2]);
});

test('reject unreadable documents and disagreements with the physical page inventory', () => {
  for (const doc of [
    { status: 'unreadable', pageCount: 2, textPages: 1 },
    { status: 'needs-ocr', pageCount: 2, textPages: 1 },
    { status: 'read', pageCount: 2, textPages: 2 },
    { status: 'read', pageCount: 1, textPages: 1 },
  ]) assert.throws(() => missingPages(doc, 'Testo\f\f'));
});

test('return only labelled candidate codes, without surrounding text, duplicates or personal details', () => {
  const hints = possibleCodes('Riservato nome@example.test. C.I.G.: BCB680D8DC, cig BCB680D8DC.\n'
    + 'CIG – Z1234567AB. C.U.P. C86F25000170004, CUP: c86f25000170004. € 312,17');
  assert.deepEqual(hints, { cigs: ['BCB680D8DC', 'Z1234567AB'], cups: ['C86F25000170004'] });
});

test('never infer identifiers from unlabelled, divided, truncated or visually ambiguous tokens', () => {
  const text = 'BCB680D8DC C86F25000170004 CIG ABCDEFABCD CIG BCB68OD8DC CIG BCB680D8DC1 '
    + 'CUP C86F2500017OOO4 CUP C86F25000170004X CIG BCB68 0D8DC CIG BCB680D8D';
  assert.deepEqual(possibleCodes(text), { cigs: [], cups: [] });
});

test('unsupported language options cannot trigger an archive read or silent fallback', async () => {
  for (const language of ['', 'ita+eng', 'osd', '--help']) {
    await assert.rejects(reviewScans({ language }), /Unsupported language/);
  }
});
