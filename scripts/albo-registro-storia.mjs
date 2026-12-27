// Ricostruisce il registro dai dati che il progetto aveva già pubblicato:
// le edizioni di latest.json raccolte tra giugno e settembre 2026, l’indice
// delle delibere e quello dei contratti. Si usa una volta, per recuperare gli
// atti che il Comune non mostra più.
//
//   node scripts/albo-registro-storia.mjs      (serve la storia git completa)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { classify, mergeRegister, serialise, voci } from "./albo-registro.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const latest = "data/public/albo/latest.json";
const git = (...args) =>
  execFileSync("git", args, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
const json = (path) => JSON.parse(readFileSync(new URL(path, `file://${root}`), "utf8"));
const reserved = new Set(voci.tipi.filter((k) => k.riservato).map((k) => k.id));
const drop = (record) =>
  Object.fromEntries(Object.entries(record).filter(([, v]) => v !== undefined));
// Quando il tipo non era pubblico resta la famiglia, che lo era.
const FAMILY = {
  determinazioni: "determina",
  notifiche_depositi: "notifica",
  stato_civile: "stato-civile",
  avvisi: "avviso",
  elettorale: "elettorale",
};

/** Solo ciò che l’ultima edizione pubblica mostrava ancora. */
export function fromEdition(item, bodies = new Map()) {
  const open = item.public_visibility === "publishable";
  const { kind: declared, office, topic } = classify({
    type: item.act_type,
    office: item.office,
    subject: open ? item.subject : "",
  });
  const family = item.classification?.act_category?.id;
  const kind = item.act_type
    ? declared
    : family === "deliberazioni" && bodies.has(item.publication_number)
      ? `delibera-${bodies.get(item.publication_number)}`
      : (FAMILY[family] ?? "altro");
  const personal = reserved.has(kind);
  const date = item.act_date?.slice(0, 10);
  return drop({
    number: item.publication_number,
    start: item.publication_start,
    end: item.publication_end,
    kind,
    office: personal ? undefined : office,
    act:
      !personal && office !== "altro-ente" && date && /^[1-9]\d{0,6}$/.test(item.act_number ?? "")
        ? { number: item.act_number, date }
        : undefined,
    topic: personal ? undefined : topic,
    source: "tinnvision",
  });
}

function editions() {
  const commits = git("log", "--reverse", "--format=%H", "--", latest).trim().split("\n");
  const items = new Map();
  for (const commit of commits) {
    const edition = JSON.parse(git("show", `${commit}:${latest}`));
    for (const item of edition.items) items.set(item.publication_number, item);
    // Ciò che è stato ritirato per prudenza resta ritirato.
    for (const item of edition.excluded ?? []) items.delete(item.publication_number);
  }
  return [...items.values()];
}

function indexes() {
  const { records: contracts } = json("data/public/contracts/albo-current/latest.json");
  const { records: decisions } = json("data/public/albo/delibere-jcitygov.json");
  return [
    ...contracts.map((r) => {
      const { topic } = classify({ type: "DETERMINAZIONE", subject: r.subject });
      return drop({
        number: r.publicationNumber,
        start: r.publicationDate,
        end: r.expiresOn,
        kind: "determina",
        topic,
        cig: r.cig,
        source: "jcitygov",
      });
    }),
    ...decisions.map((r) => ({
      number: r.registration,
      start: r.start,
      end: r.end,
      kind: `delibera-${r.organ}`,
      act: { number: r.number, date: r.actDate },
      source: "jcitygov",
    })),
  ];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { items: archive } = json("data/public/albo/delibere-archive.json");
  const bodies = new Map(
    archive
      .filter((item) => ["giunta", "consiglio"].includes(item.deliberation_body))
      .map((item) => [item.publication_number, item.deliberation_body]),
  );
  const { observedAt } = json("data/public/contracts/albo-current/latest.json");
  const past = [...editions(), ...archive].map((item) => fromEdition(item, bodies));
  const register = mergeRegister(observedAt, past, indexes());
  writeFileSync(new URL("data/public/albo/registro.json", `file://${root}`), serialise(register));
  console.log({ passate: past.length, totale: register.records.length });
}
