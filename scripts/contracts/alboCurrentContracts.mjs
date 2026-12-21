// Separate from the current Albo aggregate. Read the same official grid and CSV
// in memory, retaining only an allow-listed index of municipal procurement facts.
// Neither originals, attachments, free text, people nor detail URLs are mirrored.
// Check the registration at the official grid during its publication window.
// Keep historical references distinct from a claim of continued availability.
// Run node scripts/contracts/alboCurrentContracts.mjs and review the diff before release.
import { acquire, OFFICIAL_URL, parseCsv } from "../albo-jcitygov-current.mjs";
import { readFile, mkdir, writeFile, rename, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const schemaVersion = "albo-current-contracts.v1";
const departments = new Set([
  "Polizia Locale",
  "Settore Tecnico",
  "Settore Gestione e Valorizzazione del Patrimonio e del Territorio Comunale",
  "Provveditorato Economato",
  "Settore Servizi Manutentivi",
  "Sezione lavori",
  "Servizi Informativi Informatici e Portale",
  "Pianificazione territoriale ed urbanistica",
  "Servizi amministrativi per le politiche educative",
  "Mobilità urbana",
  "Opere Pubbliche",
  "Entrate comunali",
  "Segreteria Generale",
  "Programmazione economico finanziaria",
]);
const subjects = [
  [/\bIMPIANTI\b.*\bSTADIO\b/, "Impianti dello stadio"],
  [/\bSPESE POSTALI\b.*\bVERBALI\b/, "Spese postali per verbali"],
  [/\bORGANIZZAZIONE\b.*\bEVENTO\b/, "Organizzazione di un evento"],
  [/\bASILO\b.*\bNIDO\b/, "Asilo nido"],
  [/\bFIORI\b/, "Fornitura di fiori"],
  [/\bSTAMPA\b.*\bFORNITURA\b/, "Stampa e fornitura"],
  [/\bRIPRISTINO\b.*\bVIABILIT/, "Ripristino della viabilità"],
  [/\bVIDEOSORVEGLIANZA\b/, "Videosorveglianza"],
  [/\bSPAZI ESPOSITIVI\b/, "Spazi espositivi"],
  [/\bSERVIZIO\b.*\bSUPPORTO TECNICO\b/, "Servizio di supporto tecnico"],
  [/\bTERRITORIALE\b.*\bDIGITAL/, "Progetto territoriale digitale"],
  [/\bDIGITAL\b.*\bLOTTO\b/, "Progetto digitale"],
  [/\bCONCESSIONE\b.*\bGESTIONE\b/, "Servizio in concessione"],
  [/\bRINNOVO CERTIFICATO PREVENZIONE INCENDI\b/, "Prevenzione incendi"],
  [
    /\bABBONAMENTO\b.*\bVIOLAZIONI\b/,
    "Abbonamento per la gestione delle violazioni",
  ],
  [/\bSERVIZI\b.*\bPOLIZIA\b/, "Servizi di polizia locale"],
  [/\bADEGUAMENTO\b.*\bPIAZZA\b/, "Lavori di adeguamento della piazza"],
  [/\bFUNZIONI TECNICHE\b/, "Funzioni tecniche"],
  [/\bPROGETTO CULTURALE\b/, "Progetto culturale"],
  [/\bBONIFICA AMBIENTALE\b/, "Bonifica ambientale"],
  [/\bASILO\b/, "Asilo"],
  [/\bGAS METANO\b/, "Fornitura di gas metano"],
  [/\bENERGIA ELETTRICA\b/, "Fornitura di energia elettrica"],
  [/\bAUTOMEZZI\b/, "Automezzi comunali"],
  [/\bMESSA IN SICUREZZA\b/, "Interventi di messa in sicurezza"],
  [/\bMANUTENZIONE\b.*\bSTRADALE\b/, "Manutenzione stradale"],
  [/\bFORNITURA\b.*\bSCUOLE\b/, "Forniture per le scuole"],
  [/\bEDIFICIO SCOLASTICO\b/, "Edilizia scolastica"],
  [/\bISTITUTI SCOLASTICI\b/, "Servizi per gli istituti scolastici"],
  [/\bLAVORI\b.*\bRIQUALIFICAZIONE\b/, "Lavori di riqualificazione"],
  [/\bSERVIZIO TECNICO\b/, "Servizio tecnico"],
  [/\bFORNITURA\b/, "Fornitura"],
  [/\bLAVORI\b/, "Lavori"],
  [/\bSERVIZIO?\b/, "Servizi"],
  [/.*/, "Determina comunale"],
];
// Terms refer to the wording of determinations. No finding about
// performance, payment or regularity can be inferred from these alone.
const kinds = new Set([
  "decision",
  "award",
  "liquidation",
  "progress",
  "other",
  "subcontract",
  "change",
  "regularExecution",
]);
const fail = () => {
  throw Error("unsafe-or-inconsistent-albo-contracts");
};
// A unified CIG can contain letters only. For that rare case require a
// pre-existing, unique municipal ANAC card and corroborate its CUP on intake.
let letters;
function confirmedCup(cig) {
  if (!letters) {
    const path = new URL(
      "../../data/public/contracts/anac-bdncp/latest.json",
      import.meta.url,
    );
    const { cigDetails } = JSON.parse(readFileSync(path, "utf8"));
    letters = new Map();
    for (const card of cigDetails?.records ?? []) {
      if (!/^[A-UXYZ][A-F]{9}$/.test(card.cig)) continue;
      const cup = card.cups?.length === 1 ? card.cups[0] : null;
      letters.set(
        card.cig,
        !letters.has(card.cig) &&
          !card.delegated &&
          !card.cancelled &&
          /^[A-Z]\d\d[A-Z][A-Z0-9]{11}$/.test(cup)
          ? cup
          : null,
      );
    }
  }
  return letters.get(cig);
}
const validCode = (s) =>
  typeof s === "string" &&
  /^(?:\d{7}[A-F0-9]{3}|[A-UXYZ][A-F0-9]{9})$/.test(s) &&
  !/^(.)\1+$/.test(s);
const time = (s) =>
  typeof s === "string" &&
  /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString() === s;
const day = (s) => typeof s === "string" && time(s + "T00:00:00.000Z");
const iso = (s) =>
  /^\d{2}\/\d{2}\/20\d{2}$/.test(s) ? s.split("/").reverse().join("-") : null;
const exact = (x, fields) =>
  x &&
  Object.getPrototypeOf(x) === Object.prototype &&
  Object.keys(x).sort().join() === fields.split(" ").sort().join();
export function requireSafeContractSnapshot(x) {
  if (
    !exact(x, "schemaVersion observedAt officialUrl records") ||
    x.schemaVersion !== schemaVersion ||
    !time(x.observedAt) ||
    x.officialUrl !== OFFICIAL_URL ||
    !Array.isArray(x.records) ||
    !x.records.length
  )
    fail();
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Rome",
  }).format(new Date(x.observedAt));
  const seen = new Set();
  for (const r of x.records) {
    if (
      !exact(
        r,
        "cig publicationNumber actDate publicationDate expiresOn kind direct subject",
      ) ||
      !validCode(r.cig) ||
      typeof r.publicationNumber !== "string" ||
      !/^20\d\d\/[1-9]\d{0,9}$/.test(r.publicationNumber) ||
      seen.has(r.publicationNumber) ||
      !day(r.actDate) ||
      !day(r.publicationDate) ||
      !day(r.expiresOn) ||
      r.actDate > r.publicationDate ||
      r.publicationDate > r.expiresOn ||
      r.publicationDate > today ||
      !r.publicationNumber.startsWith(r.publicationDate.slice(0, 4) + "/") ||
      !kinds.has(r.kind) ||
      (r.kind === "other" && r.direct) ||
      typeof r.direct !== "boolean" ||
      !subjects.some(([, label]) => r.subject === label)
    )
      fail();
    seen.add(r.publicationNumber);
  }
}
function action(t) {
  if (
    /\b(?:ANNULLAMENTO|REVOCA|RETTIFICA|DINIEGO|PROPOSTA|RICHIESTA|MANCATA|NEGATA|RIGETTO|SOSPENSIONE|NON|RIFIUTO)\b/.test(
      t,
    ) ||
    /\b(?:RIFERIMENTO ALL['’]|(?:RIFERIMENTO AD?|PER|PREVIA|SEGUITO DI|ATTO DI|AI FINI DI)\s+(?:L['’])?)(?:AUTORIZZAZIONE|APPROVAZIONE|AGGIUDICAZIONE|LIQUIDAZIONE)\b/.test(
      t,
    )
  )
    return "other";
  if (/\bAUTORIZZAZIONE (?:AL )?SUBAPPALTO\b/.test(t)) return "subcontract";
  if (/\bAPPROVAZIONE (?:DELLA )?PERIZIA DI VARIANTE\b/.test(t))
    return "change";
  if (/\bAPPROVAZIONE (?:DEL )?CERTIFICATO DI REGOLARE ESECUZIONE\b/.test(t))
    return "regularExecution";
  if (/\bLIQUIDAZIONE\b/.test(t))
    return /\bS\.?A\.?L\b/.test(t) ? "progress" : "liquidation";
  if (/\bAGGIUDICAZIONE DEFINITIVA\b/.test(t)) return "award";
  if (/\b(?:DECISIONE|DETERMINA(?:ZIONE)?) (?:A|DI) CONTRARRE\b/.test(t))
    return "decision";
  return "other";
}
export function projectDetermination(row) {
  if (
    row[18] !== "ATTI AMMINISTRATIVI" ||
    row[19] !== "DETERMINAZIONE" ||
    row[13].trim() ||
    !departments.has(row[1])
  )
    return;
  const t = row[2].normalize("NFKC").toUpperCase().replace(/\s+/g, " ");
  // Only the name of the sports facility is unambiguous. Any other
  // occurrence of a protected term in the same act still excludes it.
  const screened = t.replace(/\bCAMPO DA CALCIO MINORE\b/g, "CAMPO DA CALCIO");
  if (
    /\b(?:MINOR[EI]|DISABIL|FRAGIL|SANITAR|BENEFICIAR|RISERVAT|OMISSIS|GIUDIZ|PIGNOR|CONTENZIOS|PENALE|RICORSO|SENTENZA|ASSISTEN|LEGALE|INCIDENTE|SOCCORSO|PERSONALE|NUCLEI|FAMIGL|DISAGIO)/.test(
      screened,
    )
  )
    return;
  const marks = t.match(/\bC\.?I\.?G\b/g);
  const cig = t.match(/\bC\.?I\.?G[.:\s-]*(?:N\.?\s+)?([A-Z0-9]{10})\b/)?.[1];
  if (cig && !/\d/.test(cig)) {
    const cups = t.match(/\b[A-Z]\d\d[A-Z][A-Z0-9]{11}\b/g) ?? [];
    if (
      cups.length !== 1 ||
      cups[0] !== confirmedCup(cig) ||
      !/\bC\.?U\.?P[.:\s-]+[A-Z]\d\d[A-Z][A-Z0-9]{11}\b/.test(t)
    )
      return;
  }
  if (
    marks?.length !== 1 ||
    !validCode(cig) ||
    t.match(/\b(?:\d{7}[A-F0-9]{3}|[A-UXYZ][A-F0-9]{9})\b/g)?.length !== 1 ||
    /\b(?:ACCORDO QUADRO|CIG PADRE|CIG MADRE|CIG MASTER)\b/.test(t)
  )
    return;
  const actDate = iso(row[16]);
  if (!day(actDate)) return;
  const kind = action(t);
  return {
    cig,
    publicationNumber: row[5] + "/" + row[6],
    actDate,
    publicationDate: iso(row[22]),
    expiresOn: iso(row[23]),
    kind,
    direct: kind !== "other" && /\bAFFIDAMENTO DIRETTO\b/.test(t),
    subject: subjects.find(([p]) => p.test(t))[1],
  };
}
export function mergeObserved(prior, observedAt, active) {
  requireSafeContractSnapshot({
    schemaVersion,
    observedAt,
    officialUrl: OFFICIAL_URL,
    records: active,
  });
  if (prior) {
    requireSafeContractSnapshot(prior);
    if (prior.observedAt >= observedAt) fail();
  }
  const byId = new Map(active.map((r) => [r.publicationNumber, r]));
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Rome",
  }).format(new Date(observedAt));
  if (active.some((row) => row.expiresOn < today)) fail();
  for (const old of prior?.records ?? []) {
    const current = byId.get(old.publicationNumber);
    if (
      current
        ? Object.keys(old).some((k) => old[k] !== current[k])
        : old.expiresOn >= today
    )
      fail();
    byId.set(old.publicationNumber, old);
  }
  const records = [...byId.values()].sort(
    (a, b) =>
      b.publicationDate.localeCompare(a.publicationDate) ||
      b.publicationNumber.localeCompare(a.publicationNumber, "it", {
        numeric: true,
      }),
  );
  if (prior && JSON.stringify(prior.records) === JSON.stringify(records))
    return prior;
  return { schemaVersion, observedAt, officialUrl: OFFICIAL_URL, records };
}
// A separate review signal only. Never change the published projection.
export function cupSignal(text) {
  const title = text.normalize("NFKC").toUpperCase();
  const labels = title.match(/\bC\.?U\.?P\b/g) ?? [];
  if (!labels.length) return null;
  const code = title.match(/\bC\.?U\.?P[.:\s-]+([A-Z]\d{2}[A-Z]\d{11})\b/)?.[1];
  return labels.length === 1 &&
    code &&
    title.match(/\b[A-Z]\d{2}[A-Z][A-Z0-9]{11}\b/g)?.length === 1
    ? code
    : "ambiguous";
}

export async function collect(
  prior,
  fetcher = fetch,
  now = () => new Date(),
  signals,
) {
  // Reuse all transport, identity, live-window and pagination checks. Only
  // consume the CSV after acquire has accepted the entire response.
  const chunks = [];
  const observed = await acquire(async (...args) => {
    const response = await fetcher(...args);
    if (
      !response.body ||
      !response.headers
        .get("content-type")
        ?.toLowerCase()
        .startsWith("text/csv")
    )
      return response;
    const body = response.body.pipeThrough(
      new TransformStream({
        transform(chunk, controller) {
          chunks.push(chunk);
          controller.enqueue(chunk);
        },
      }),
    );
    return new Response(body, {
      status: response.status,
      headers: response.headers,
    });
  }, now);
  const csv = new TextDecoder("utf-8", { fatal: true }).decode(
    Buffer.concat(chunks),
  );
  const records = [];
  for (const row of parseCsv(csv)) {
    const act = projectDetermination(row);
    if (!act) continue;
    records.push(act);
    signals?.set(act.publicationNumber, cupSignal(row[2]));
  }
  return mergeObserved(prior, observed.observedAt, records);
}
async function run() {
  const dir = new URL(
    "../../data/public/contracts/albo-current/",
    import.meta.url,
  );
  const file = new URL("latest.json", dir);
  const previous = await readFile(file, "utf8").catch((e) => {
    if (e.code !== "ENOENT") throw e;
    return null;
  });
  const prior = previous === null ? null : JSON.parse(previous);
  const result = await collect(prior);
  requireSafeContractSnapshot(result);
  if (result !== prior) {
    await mkdir(dir, { recursive: true });
    const tmp = new URL(randomUUID() + ".tmp", dir);
    try {
      await writeFile(tmp, JSON.stringify(result, null, 2) + "\n", {
        flag: "wx",
      });
      await rename(tmp, file);
    } finally {
      await rm(tmp, { force: true });
    }
  }
  console.log(
    JSON.stringify({
      changed: prior !== result,
      records: result.records.length,
      cigs: new Set(result.records.map((r) => r.cig)).size,
    }),
  );
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  run().catch(() => {
    console.error(
      "Albo procurement refresh failed. Retain the prior data and review.",
    );
    process.exitCode = 1;
  });
