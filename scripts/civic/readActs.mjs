// Local, review-only reader. node scripts/civic/readActs.mjs ./manifest.json > review.json
// {"documents":[{"id":"sal1","path":"pdf/sal1.pdf","sha256":"<optional 64 hex digits>"}]}
// Pre-extracted input uses {"id":"sal1","pages":["page one","page two"]} instead.
// CLI paths are confined to the manifest directory. Use opaque IDs assigned by the reviewer.
// No downloads, OCR, output files, raw text, paths or names. Requires Poppler only for PDFs.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, realpath, stat } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const maxBytes = 32 * 1024 * 1024;
const unique = items => [...new Set(items)];
const values = (refs, kind) => unique(refs.filter(r => r.kind === kind).map(r => r.value));
const only = items => items.length === 1 ? items[0] : null;
const digest = data => createHash('sha256').update(data).digest('hex');
const normalise = text => text.normalize('NFKC').replace(/[‘’ʼ]/g, "'").replace(/\s+/gu, ' ').trim();

function date(value) {
  const [day, month, year] = value.split('/');
  const iso = [year, month, day].join('-');
  const ms = Date.parse(iso);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === iso ? iso : null;
}

// One local estimate, with an explicit net unit price and a separate VAT clause.
// Never use a voucher's face value, a gross commitment or a different page as a fallback.
function voucherEstimate(text) {
  if (!/\bbuoni pasto\b/i.test(text)) return null;
  const count = only([...text.matchAll(/\b(?:n\.?|numero) ?([1-9]\d{0,6}) buoni pasto(?: elettronici)?\b/gi)]);
  const price = only([...text.matchAll(/\b(?:valore del buono pasto|prezzo unitario(?: del buono pasto)?) (?:al netto dell' ?iva|iva esclusa|netto iva) (?:è di|pari a|di) (?:€|euro) ?(\d{1,5}),(\d{2,3})\b/gi)]);
  const total = only([...text.matchAll(/\bspesa presuntiva (?:ammonta a|pari a|di) (?:€|euro) ?(\d{1,12}|\d{1,3}(?:\.\d{3}){1,3}),(\d{2}) (?:oltre iva|iva esclusa)\b/gi)]);
  if (!count || !price || !total || !(count.index < price.index && price.index < total.index)) return null;
  const between = (a, b) => text.slice(a.index + a[0].length, b.index);
  if (!/^(?: del valore nominale di (?:€|euro) ?\d{1,5},\d{2})?[\s\p{P}\p{S}]*(?:il )?$/iu.test(between(count, price))
    || !/^[,; ]*(?:pertanto )?(?:la )?$/i.test(between(price, total))) return null;
  // Keep the third decimal until after multiplication. Bounds above keep all integers safe.
  const unitMillis = Number(price[1] + price[2].padEnd(3, '0'));
  const statedCents = Number(total[1].replaceAll('.', '') + total[2]);
  return { quantity: Number(count[1]), unitMillis, statedCents };
}

function extract(pages) {
  const refs = [];
  for (const [index, raw] of pages.entries()) {
    const page = index + 1;
    const text = normalise(raw);
    const seen = new Set();
    function add(kind, value) {
      if (!value || seen.has(kind + ':' + value)) return;
      // Avoid reading a ten-letter word after the label "CIG" as an identifier.
      if (/cig$/i.test(kind) && !/\d/.test(value)) return;
      seen.add(kind + ':' + value);
      refs.push({ kind, value, page });
    }
    function scan(kind, pattern, convert = x => x) {
      for (const m of text.matchAll(pattern)) add(kind, convert(m[1]));
    }
    const upper = s => s.toUpperCase();
    scan('cup', /\bC\.?U\.?P\.?\s*[:–-]?\s*([A-Z]\d{2}[A-Z]\d{11})\b/gi, upper);
    scan('cig', /\b(?:C\.?I\.?G\.?|codice identificativo (?:di )?gara)\s*[:–-]?\s*([A-Z\d]{10})\b/gi, upper);
    scan('frameworkCig', /\bCIG (?:(?:dell'\s*)?accordo quadro(?: è il seguente)?(?: C\.?I\.?G\.?)?|A\.?Q\.?)\s*:?\s*([A-Z\d]{10})\b/gi, upper);
    scan('specificCig', /\bCIG (?:(?:del )?contratto specifico(?: è il seguente)?(?: C\.?I\.?G\.?)?|C\.?S\.?)\s*:?\s*([A-Z\d]{10})\b/gi, upper);
    scan('chapter', /\b(?:capitolo|cap\.)(?: di spesa)?\s*(?:n\.?\s*)?(\d{1,7}\s*\/\s*\d{1,4})\b/gi, s => s.replace(/\s/g, ''));
    scan('invoice', /\bfattura(?: elettronica)? n\.?\s*(\d{1,12}(?:\/\d{1,8})?)\b(?![-/])/gi);
    scan('practice', /\bpratica (?:n\.?\s*)?(?:cod\.?\s*)?(IG\d{9})\b/gi, upper);
    scan('sal', /\bS\.?A\.?L\.? n\.?\s*(\d{1,3})\b/gi);
    const estimate = voucherEstimate(text);
    if (estimate) {
      add('voucherQuantity', String(estimate.quantity));
      add('voucherUnitMillis', String(estimate.unitMillis));
      add('voucherNetCents', String(estimate.statedCents));
    }
    if (/\bliquidazioni\b.{0,90}\bimpegno\b/i.test(text)) {
      for (const m of text.matchAll(/\b(20\d\d) (\d{1,7}) \d{1,4} (\d{1,4}-\d{1,7}-\d{1,4})\b/g)) {
        add('liquidation', m[1] + '/' + m[2]);
        add('commitment', m[3]);
      }
    }
    // Keep each IMPEGNI row intact. A bare ledger chapter is not a chapter/article.
    // Value order follows the municipal table: year:chapter:number:progress.
    if (/\bimpegni\b.{0,80}\banno capitolo num\.? progr\.?/i.test(text)) {
      for (const m of text.matchAll(/\b(20\d\d) (\d{1,7}) (\d{1,7}) (\d{1,4}) (?=\d\d \d\d \d \d\d \d\.\d\d\.)/g)) {
        add('ledger', m.slice(1).join(':'));
      }
    }
    if (page === 1) {
      scan('registeredOn', /\bREGISTRO GENERALE N\.?\s*\d+ del (\d{2}\/\d{2}\/\d{4})\b/gi, date);
    }
    scan('signedOn', /\bcontratto(?: specifico)?(?::| è stato)? stipulato in data (\d{2}\/\d{2}\/\d{4})\b/gi, date);
    scan('deliveredOn', /\bconsegna (?:dei )?lavori\s*:\s*(\d{2}\/\d{2}\/\d{4})\b/gi, date);
    scan('urgentDeliveryOn', /\blavori sono stati consegnati in data (\d{2}\/\d{2}\/\d{4}),? come da verbale di consegna dei lavori in via d'urgenza sottoscritto\b/gi, date);
    // Look for an affirmative operative clause, not a quotation of the legal article.
    if (/\b\d{1,3}\. di autorizzare(?:, ai sensi [^;]{1,140},)? l'esecuzione del contratto in via d'urgenza[^;]{0,155}nelle more della stipula del contratto specifico\b/i.test(text)) {
      add('urgency', 'authorised');
    }
  }
  return refs;
}

// A mentioned CIG may be a framework or another procurement. Prefer the act's own heading.
// The explicit specific CIG is the fallback for a heading containing only a CUP.
function subject(pages, refs) {
  const heading = normalise(pages[0]).split(/\b(?:IL DIRIGENTE|PREMESSO CHE)\b/i, 1)[0];
  const header = extract([heading]);
  const cup = only(values(header, 'cup'));
  const direct = values(header, 'cig').filter(v => !values(refs, 'frameworkCig').includes(v));
  const specific = values(direct.length ? header : refs, 'specificCig');
  const cig = only(unique([...direct, ...specific]));
  return { cup, cig };
}

function compare(documents) {
  const groups = new Map();
  const checks = [];
  for (const doc of documents) {
    // Arithmetic is internal to one page of one act. No CUP or inter-act join is needed.
    if (doc.cig) {
      for (const { page, value } of doc.references.filter(r => r.kind === 'voucherQuantity')) {
        const evidence = doc.references.filter(r => r.page === page && r.kind.startsWith('voucher'))
          .map(r => ({ id: doc.id, ...r }));
        const quantity = Number(value);
        const unitMillis = Number(only(values(evidence, 'voucherUnitMillis')));
        const statedCents = Number(only(values(evidence, 'voucherNetCents')));
        const expectedCents = Math.floor((quantity * unitMillis + 5) / 10);
        if (expectedCents === statedCents) continue;
        checks.push({ kind: 'meal-voucher-total', status: 'review', cup: doc.cup, cig: doc.cig,
          quantity, unitMillis, statedCents, expectedCents, differenceCents: expectedCents - statedCents, evidence });
      }
    }
    if (!doc.cup || !doc.cig) continue;
    const key = doc.cup + ':' + doc.cig;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(doc);
  }
  for (const group of groups.values()) {
    const { cup, cig } = group[0];
    const refs = group.flatMap(d => d.references.map(r => ({ id: d.id, ...r })));
    const evidence = (kinds, ids) => refs.filter(r => kinds.includes(r.kind) && (!ids || ids.has(r.id)));
    // A project may use several chapters. Flag only multiple explicit chapter/subchapter
    // references within one act. Do not select a winner, even if a later SAL uses one value.
    const conflicts = group.filter(d => values(d.references, 'chapter').length > 1);
    if (conflicts.length) {
      const ids = new Set(conflicts.map(d => d.id));
      const commitments = values(evidence(['commitment'], ids), 'commitment');
      const related = group.filter(d => !ids.has(d.id) && d.references.some(r =>
        r.kind === 'commitment' && commitments.includes(r.value)));
      // Candidates only. A matching number and progress do not establish the year.
      const ledger = evidence(['ledger']).filter(r => {
        const [, , num, progress] = r.value.split(':');
        return commitments.some(c => c.endsWith('-' + num + '-' + progress));
      });
      checks.push({ kind: 'chapter', status: 'review', cup, cig,
        evidence: evidence(['chapter', 'invoice', 'sal', 'liquidation', 'commitment'], ids),
        related: [...ledger, ...evidence(['chapter', 'sal', 'liquidation', 'commitment'], new Set(related.map(d => d.id)))] });
    }
    const notice = group.find(d => values(d.references, 'signedOn').length && values(d.references, 'deliveredOn').length);
    if (!notice) continue;
    const start = only(values(refs, 'deliveredOn'));
    const signed = only(values(refs, 'signedOn'));
    if (start && signed && start >= signed) continue;
    const auth = group.find(d => {
      const registered = only(values(d.references, 'registeredOn'));
      return registered && registered <= start && values(d.references, 'urgency').length
        && only(values(d.references, 'specificCig')) === cig;
    });
    const minutes = group.find(d => d.id !== auth?.id && d.id !== notice.id
      && values(d.references, 'urgentDeliveryOn').includes(start));
    const explained = Boolean(start && signed && auth && minutes && auth.id !== notice.id
      && [auth, minutes, notice].every(d => only(values(d.references, 'cup')) === cup)
      && only(values(refs, 'urgentDeliveryOn')) === start);
    checks.push({ kind: 'early-start', status: explained ? 'explained' : 'review', cup, cig,
      evidence: evidence(['deliveredOn', 'signedOn', 'urgency', 'urgentDeliveryOn', 'registeredOn']) });
  }
  return checks;
}

async function fromPdf(doc, base) {
  const path = await realpath(resolve(base || '.', doc.path));
  if (base) {
    const rel = relative(base, path);
    if (rel === '..' || rel.startsWith('..' + sep) || isAbsolute(rel)) return { status: 'outside-archive' };
  }
  const info = await stat(path);
  if (!info.isFile() || info.size > maxBytes) return { status: 'unsupported' };
  const input = await readFile(path);
  if (input.length > maxBytes || input.toString('ascii', 0, 5) !== '%PDF-') return { status: 'invalid-pdf' };
  const sha256 = digest(input);
  if (doc.sha256 && doc.sha256.toLowerCase() !== sha256) return { status: 'checksum-mismatch', sha256 };
  const result = spawnSync('pdftotext', ['-layout', '-enc', 'UTF-8', '-', '-'], {
    input, encoding: 'utf8', timeout: 20_000, maxBuffer: maxBytes, killSignal: 'SIGKILL',
  });
  if (result.error?.code === 'ENOENT') return { status: 'missing-poppler', sha256 };
  if (result.status !== 0 || result.error) return { status: 'unreadable', sha256 };
  // Preserve interior blank pages so a later reference retains its physical page number.
  const pages = result.stdout.replace(/\f$/, '').split('\f');
  return { pages, sha256 };
}

export async function readActs(documents, { directory } = {}) {
  const base = directory ? await realpath(directory) : null;
  if (!Array.isArray(documents) || !documents.length) throw new TypeError('Expected documents');
  const ids = new Set();
  const results = [];
  for (const doc of documents) {
    const file = typeof doc?.path === 'string' && doc.path.length > 0;
    const inline = Array.isArray(doc?.pages) && doc.pages.length > 0 && doc.pages.every(s => typeof s === 'string');
    if (typeof doc?.id !== 'string' || !/^[a-zA-Z0-9_-]{1,64}$/.test(doc.id) || ids.has(doc.id)
      || (file && (doc.pages !== undefined || (base && isAbsolute(doc.path))))
      || (!file && (!inline || doc.path !== undefined)) || (doc.sha256 !== undefined
        && (!file || typeof doc.sha256 !== 'string' || !/^[a-f\d]{64}$/i.test(doc.sha256)))) {
      throw new TypeError('Invalid document manifest');
    }
    ids.add(doc.id);
    const row = { id: doc.id, source: file ? 'pdf' : 'pages', pageCount: 0, textPages: 0, references: [] };
    results.push(row);
    const result = file ? await fromPdf(doc, base).catch(() => ({ status: 'unavailable' })) : doc;
    if (file && result.sha256) row.sha256 = result.sha256;
    if (!result.pages) { row.status = result.status; continue; }
    row.pageCount = result.pages.length;
    row.textPages = result.pages.filter(p => /[a-z]{3}/i.test(p)).length;
    row.status = row.textPages ? 'read' : 'needs-ocr';
    if (row.status !== 'read') continue;
    row.references = extract(result.pages);
    Object.assign(row, subject(result.pages, row.references));
  }
  return { mode: 'review', documents: results, checks: compare(results) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const file = await realpath(process.argv[2]);
    const manifest = JSON.parse(await readFile(file, 'utf8'));
    const report = await readActs(manifest.documents, { directory: dirname(file) });
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
    if (report.documents.some(d => d.status !== 'read')) process.exitCode = 2;
  } catch {
    process.stderr.write('Manifesto locale assente o non valido. Uso: node readActs.mjs manifest.json\n');
    process.exitCode = 1;
  }
}
