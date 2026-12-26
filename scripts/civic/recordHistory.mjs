// Only editorial cases are public. Never take private audit data as input.
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { cronologie } from "../../artifacts/lamezia-trasparente/src/pages/monitoraggio/cronologie.ts";

const archive = new URL(
  "../../artifacts/lamezia-trasparente/src/pages/monitoraggio/storico.json",
  import.meta.url,
);

const day = (s) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().startsWith(s);

export function appendEditions(previous, current, date) {
  if (!day(date)) throw Error("Data di revisione non valida");
  const history = structuredClone(previous);
  const known = new Set();
  for (const { id, titolo, verifica: v } of current) {
    if (
      known.has(id) ||
      !id.includes(":") ||
      v.codice !== "cronologie" ||
      !v.riferimenti?.length ||
      !v.fatto ||
      !v.esito ||
      !v.limite ||
      !v.prossimo
    )
      throw Error("Fascicolo duplicato o incompleto");
    known.add(id);
    const revisions = (history[id] ??= []);
    const snapshot = {
      titolo,
      domanda: v.domanda,
      esito: v.esito,
      fatto: v.fatto,
      metodo: v.metodo,
      limite: v.limite,
      prossimo: v.prossimo,
      riferimenti: v.riferimenti,
    };
    const last = revisions.at(-1);
    if (last && isDeepStrictEqual(last.scheda, snapshot)) continue;
    if (last && last.data > date) throw Error("Revisione retrodatata");
    revisions.push({ data: date, scheda: structuredClone(snapshot) });
  }
  for (const [id, revisions] of Object.entries(history)) {
    if (!known.has(id)) throw Error("Fascicolo rimosso senza verifica: " + id);
    let last = "";
    for (const rev of revisions) {
      if (!day(rev.data) || rev.data < last || !rev.scheda?.riferimenti?.length)
        throw Error("Storico non valido");
      last = rev.data;
    }
  }
  return history;
}

export async function checkHistory(date, update = false) {
  const previous = JSON.parse(await readFile(archive, "utf8"));
  const next = appendEditions(previous, cronologie, date);
  if (isDeepStrictEqual(previous, next)) return;
  if (!update) throw Error("Aggiornare lo storico con recordHistory.mjs --update AAAA-MM-GG");
  await writeFile(archive, JSON.stringify(next, null, 2) + "\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const update = process.argv[2] === "--update";
  await checkHistory(update ? process.argv[3] : "9999-12-31", update);
}
