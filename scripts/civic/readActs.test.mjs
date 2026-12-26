import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { readActs } from './readActs.mjs';

const doc = (id, ...pages) => ({ id, pages });
const demo = 'CUP C86F25000170004. CIG B9D855CBB2.';
const cup = 'CUP C86F24000150006';
const project = cup + '. CIG B63A87D3EA.';
const notice = doc('avv', cup + ' CIG Accordo Quadro: B280C7CFC7 CIG Contratto specifico: B63A87D3EA CONTRATTO: stipulato in data 06/02/2026 CONSEGNA LAVORI: 17/06/2025');
const auth = doc('urg', 'REGISTRO GENERALE N. 965 del 11/06/2025 ' + cup, '', '', '', '',
  'CIG dell’Accordo Quadro è il seguente C.I.G.: B280C7CFC7. CIG del Contratto Specifico è il seguente C.I.G.: B63A87D3EA', '',
  '11. di autorizzare, ai sensi del regolamento, l’esecuzione del contratto in via d’urgenza secondo gli atti, nelle more della stipula del contratto specifico');
const minutes = doc('cons', project, 'I lavori sono stati consegnati in data 17/06/2025, come da verbale di consegna dei lavori in via d’urgenza sottoscritto.');
const substitute = (d, from, to) => doc(d.id, ...d.pages.map(p => p.replace(from, to)));

test('Nike/Estia: flag mismatched chapters inside one SAL, group copies, retain page numbers and ledger IDs', async () => {
  const first = doc('salE1', demo + ' Liquidazione SAL n. 1', 'capitolo 3233/1 e fattura n. 2/2 del 21/01/2026',
    'capitolo 33233 / 1', 'LIQUIDAZIONI Anno Numeraz. Progressivo Impegno Creditore Impegno 2026 144 1 1-1280-1');
  const second = doc('salE2', demo + ' SAL n. 2', 'capitolo 3233/1', 'cap. 3233/1 fattura n. 2/33',
    'LIQUIDAZIONI Anno Numeraz. Progressivo Impegno Creditore Impegno 2026 565 1 1-1280-1');
  const award = doc('imp', demo, '', '', 'capitolo 3233/1', '',
    'IMPEGNI Anno Capitolo Num. Progr. 2025 3233 1280 1 08 02 2 02 2.02.01.09.999 2025 3233 1281 1 08 02 2 02 2.02.01.09.999');
  const report = await readActs([first, doc('salN1', ...first.pages.slice(0, 3)), second, doc('building', project, 'capitolo 4587/0'), award]);
  assert.equal(report.mode, 'review');
  assert.equal(report.checks.length, 1);
  const [check] = report.checks;
  assert.equal(check.status, 'review');
  assert.equal(check.cig, 'B9D855CBB2');
  assert.deepEqual(check.evidence.filter(r => r.kind === 'chapter').map(r => [r.id, r.page, r.value]),
    [['salE1', 2, '3233/1'], ['salE1', 3, '33233/1'], ['salN1', 2, '3233/1'], ['salN1', 3, '33233/1']]);
  assert.deepEqual(check.evidence.filter(r => r.page === 4).map(r => r.value), ['2026/144', '1-1280-1']);
  assert.deepEqual(check.related.filter(r => r.kind === 'ledger').map(r => [r.id, r.page, r.value]), [['imp', 6, '2025:3233:1280:1']]);
  assert.ok(check.related.some(r => r.kind === 'liquidation' && r.value === '2026/565'));
  assert.ok(report.documents[2].references.some(r => r.kind === 'invoice' && r.value === '2/33'));
  assert.deepEqual((await readActs([second, doc('other', demo, 'capitolo 75/1')])).checks, []);
});

test('Nike: dated authorisation and matching handover justify only the order of the two dates', async () => {
  const result = await readActs([auth, notice, minutes]);
  const [check] = result.checks;
  assert.equal(check.kind, 'early-start');
  assert.equal(check.cig, 'B63A87D3EA');
  assert.equal(check.status, 'explained');
  assert.ok(check.evidence.some(r => r.id === 'urg' && r.kind === 'urgency' && r.page === 8));
  assert.ok(check.evidence.some(r => r.id === 'cons' && r.value === '2025-06-17' && r.page === 2));
});

test('Missing, conflicting, late, negated or out-of-scope evidence cannot explain an early start', async () => {
  for (const other of [
    [], [auth], [minutes], [auth, substitute(minutes, '17/06', '12/06')],
    [substitute(auth, '11/06', '21/06'), minutes], [substitute(auth, 'di autorizzare', 'di non autorizzare'), minutes],
    [auth, substitute(minutes, 'B63A87D3EA', 'B280C7CFC7')], [substitute(auth, cup, 'CUP C86F24000180006'), minutes],
    [auth, minutes, doc('other', project, 'CONTRATTO: stipulato in data 07/02/2026')],
    [auth, doc('mixed', ...minutes.pages, 'CUP C86F24000180006')],
  ]) assert.equal((await readActs([notice, ...other])).checks[0].status, 'review');
  for (const day of ['17/06/2026', '31/02/2025']) {
    assert.deepEqual((await readActs([substitute(notice, '17/06/2025', day)])).checks, []);
  }
});

test('Gas: the cited construction contract must not replace the two different practices or invoice references', async () => {
  const gas = (id, cig, practice, invoice) => doc(id, cup + ' CIG ' + cig, '',
    'CIG del Contratto Specifico è il seguente : B63A87D3EA',
    'pratica n. cod. ' + practice + ' fattura n. ' + invoice + ' privato@example.test 3.432,23');
  const result = await readActs([gas('gas1', 'B86BDBA14E', 'IG107554057', '6000000086'),
    gas('gas2', 'B86BF75EDD', 'IG108370679', '6000000087')]);
  assert.deepEqual(result.documents.map(d => [d.cig, ...d.references.filter(r => r.page === 4).map(r => r.value)]),
    [['B86BDBA14E', '6000000086', 'IG107554057'], ['B86BF75EDD', '6000000087', 'IG108370679']]);
  assert.doesNotMatch(JSON.stringify(result), /privato|example|3\.432/);
});

const voucherCig = 'CIG BCB680D8DC';
const vouchers = 'n. 56 buoni pasto del valore nominale di € 7,00;\n• – il valore del buono pasto al netto dell’IVA è di € 6,125';
const estimate = 'pertanto la spesa presuntiva ammonta a € 300,16 oltre IVA';

test('Determina 84: confronta i valori netti della stessa pagina anche con il solo CIG', async () => {
  const report = await readActs([doc('d84', voucherCig, vouchers + ' ' + estimate, '', 'privato@example.test € 312,17')]);
  assert.equal(report.documents[0].textPages, 3);
  assert.deepEqual(report.checks, [{
    kind: 'meal-voucher-total', status: 'review', cup: null, cig: 'BCB680D8DC',
    quantity: 56, unitMillis: 6125, statedCents: 30016, expectedCents: 34300, differenceCents: 4284,
    evidence: [
      { id: 'd84', page: 2, kind: 'voucherQuantity', value: '56' },
      { id: 'd84', page: 2, kind: 'voucherUnitMillis', value: '6125' },
      { id: 'd84', page: 2, kind: 'voucherNetCents', value: '30016' },
    ],
  }]);
  assert.doesNotMatch(JSON.stringify(report), /privato|example|312,17|7,00/);
});

test('Buoni pasto: arrotonda al centesimo solo dopo il prodotto e conserva il segno dello scarto', async () => {
  const page = (count, unit, total) => 'n. ' + count + ' buoni pasto, prezzo unitario netto IVA pari a euro ' + unit
    + ', spesa presuntiva di euro ' + total + ' IVA esclusa';
  const report = await readActs([doc('v', demo, page(56, '6,125', '343,00'), page(3, '6,125', '18,38'),
    page(2, '6,122', '12,24'), page(200, '6,50', '1.300,00'), page(2, '6,125', '12,26'))]);
  assert.equal(report.documents[0].references.filter(r => r.kind === 'voucherQuantity').length, 5);
  assert.equal(report.checks.length, 1);
  const [check] = report.checks;
  assert.equal(check.expectedCents, 1225);
  assert.equal(check.differenceCents, -1);
  assert.equal(check.cup, 'C86F25000170004');
  assert.equal(check.evidence.length, 3);
  assert.ok(check.evidence.every(r => r.page === 6));
});

test('Buoni pasto: ignora terne ambigue, incomplete, lorde o distribuite tra pagine e atti', async () => {
  const text = vouchers + ' ' + estimate;
  const report = await readActs([
    doc('a', voucherCig, vouchers, estimate),
    doc('b', voucherCig, vouchers),
    doc('c', voucherCig, estimate),
    doc('d', voucherCig, text.replace('oltre IVA', 'IVA inclusa')),
    doc('e', voucherCig, text.replace('al netto', 'al lordo')),
    doc('f', voucherCig, text + ' e n. 12 buoni pasto'),
    doc('g', voucherCig, text + ' ' + estimate.replace('300,16', '343,00')),
    doc('h', voucherCig, text.replace('6,125', '6,1259')),
    doc('i', voucherCig, text.replace('pertanto', 'più spese di gestione, pertanto')),
    doc('ambiguous', voucherCig + ' CIG B111111111', text),
  ]);
  assert.deepEqual(report.checks, []);
});

test('Reject unsafe or ambiguous manifests. Keep unavailable or scanned documents separate from readable ones', async () => {
  for (const rows of [[minutes, minutes], [doc('../file', demo)], [], [{ ...minutes, path: 'file.pdf' }], [{ ...minutes, sha256: 'bad' }]]) {
    await assert.rejects(readActs(rows), TypeError);
  }
  const r = await readActs([doc('scan', '', '1'), { id: 'missing', path: 'missing-sensitive-name.pdf' }, notice]);
  assert.deepEqual(r.documents.map(d => d.status), ['needs-ocr', 'unavailable', 'read']);
  assert.deepEqual(r.documents.map(d => d.textPages), [0, 0, 1]);
  assert.doesNotMatch(JSON.stringify(r), /sensitive/);
});

// Small two-page synthetic PDF with an empty first page. No external fixture or network.
function fixture() {
  const stream = 'BT /F1 12 Tf 36 700 Td (capitolo 3233/1 privateNote) Tj ET';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 /MediaBox [0 0 612 792] >>',
    '<< /Type /Page /Parent 2 0 R >>',
    '<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 5 0 R >> >> /Contents 6 0 R >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream',
  ];
  let pdf = '%PDF-1.4\n';
  let xref = 'xref\n0 7\n0000000000 65535 f \n';
  objects.forEach((s, i) => {
    xref += String(pdf.length).padStart(10, '0') + ' 00000 n \n';
    pdf += (i + 1) + ' 0 obj\n' + s + '\nendobj\n';
  });
  return pdf + xref + 'trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n' + pdf.length + '\n%%EOF\n';
}

test('CLI resolves relative inputs, rejects checksum drift and archive escapes, reads physical pages with Poppler', async t => {
  const script = fileURLToPath(new URL('./readActs.mjs', import.meta.url));
  const folder = await mkdtemp(script + '-');
  t.after(() => rm(folder, { recursive: true, force: true }));
  await writeFile(folder + '/a.pdf', fixture());
  await symlink(script, folder + '/b.pdf');
  const file = folder + '/manifest.json';
  await writeFile(file, JSON.stringify({ documents: [
    { id: 'pdf', path: 'a.pdf' }, { id: 'outside', path: 'b.pdf' }, { id: 'checksum', path: 'a.pdf', sha256: 'a'.repeat(64) },
  ] }));
  const r = spawnSync(process.execPath, [script, file], { encoding: 'utf8' });
  assert.equal(r.status, 2);
  assert.doesNotMatch(r.stdout + r.stderr, /privateNote|\.pdf|\.mjs/);
  const [pdf, outside, checksum] = JSON.parse(r.stdout).documents;
  assert.equal(outside.status, 'outside-archive');
  assert.equal(checksum.status, 'checksum-mismatch');
  assert.match(pdf.sha256, /^[a-f\d]{64}$/);
  if (spawnSync('pdftotext', ['-v']).error?.code === 'ENOENT') {
    assert.equal(pdf.status, 'missing-poppler');
  } else {
    assert.equal(pdf.status, 'read');
    assert.equal(pdf.pageCount, 2);
    assert.equal(pdf.textPages, 1);
    assert.deepEqual(pdf.references, [{ kind: 'chapter', value: '3233/1', page: 2 }]);
  }
});

test('un avviso può distinguere accordo quadro e contratto specifico con sigle', async () => {
  const { documents } = await readActs([
    doc('avviso', 'CUP: C81B21003460001 CIG AQ: B000000001 CIG CS: B8F31A5A06'),
    doc('ambiguo', 'CUP: C81B21003460001 CIG: B000000002 CIG CS: B8F31A5A06'),
  ]);
  assert.equal(documents[0].cig, 'B8F31A5A06');
  assert.equal(documents[0].cup, 'C81B21003460001');
  assert.equal(documents[1].cig, null);
});
