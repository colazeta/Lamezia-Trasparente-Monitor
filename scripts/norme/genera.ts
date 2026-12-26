/**
 * Costruisce i dati pubblici della sezione Regolamenti da
 * data/public/norme/registro.json e dai testi in data/public/norme/testi.
 *
 *   tsx scripts/norme/genera.ts           scrive i file
 *   tsx scripts/norme/genera.ts --check   verifica che siano aggiornati
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  cambiaSostanza,
  confrontaVersioni,
} from "../../artifacts/lamezia-trasparente/src/lib/norme/confronto";
import { leggiArticoli } from "../../artifacts/lamezia-trasparente/src/lib/norme/testo";
import type {
  Atto,
  Norma,
  Nota,
  Versione,
  VoceIndice,
} from "../../artifacts/lamezia-trasparente/src/lib/norme/tipi";

export const CARTELLA = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../data/public/norme",
);

type Registro = {
  norme: Array<
    Omit<Norma, "schema_version" | "versioni" | "note"> & {
      versioni: Array<Omit<Versione, "articoli">>;
      note?: Nota[];
    }
  >;
};

const leggi = (file: string) => readFileSync(path.join(CARTELLA, file), "utf8");

function controlla(norma: Norma) {
  const errore = (testo: string): never => {
    throw new Error(`${norma.id}: ${testo}`);
  };
  const atti = new Map(norma.atti.map((atto) => [atto.id, atto]));
  if (atti.size !== norma.atti.length) errore("atto ripetuto");
  const date = norma.atti.map(({ data }) => data);
  if (date.some((data, i) => i > 0 && data <= date[i - 1]))
    errore("gli atti devono essere in ordine di data");
  let precedente = "";
  for (const versione of norma.versioni) {
    const atto: Atto =
      atti.get(versione.atto) ?? errore(`atto ${versione.atto} assente`);
    if (atto.data <= precedente) errore("versioni fuori ordine");
    precedente = atto.data;
    if (!versione.fonte_url.startsWith("https://"))
      errore(`fonte non valida per ${versione.id}`);
    if (!/^[0-9a-f]{64}$/.test(versione.sha256))
      errore(`impronta del PDF assente per ${versione.id}`);
    // Un articolo saltato è quasi sempre un errore di lettura del PDF.
    const numeri = versione.articoli
      .map(({ id }) => id)
      .filter((id) => /^\d+$/.test(id))
      .map(Number);
    numeri.forEach((numero, i) => {
      if (numero !== i + 1)
        errore(`testo ${versione.id}: atteso l’art. ${i + 1}, letto ${numero}`);
    });
    if (versione.articoli.some(({ blocchi }) => !blocchi.length))
      errore(`testo ${versione.id}: articolo vuoto`);
  }
  for (const { versione, articolo } of norma.note)
    if (
      !norma.versioni.some(
        ({ id, articoli }) =>
          id === versione &&
          (articoli.some((voce) => voce.id === articolo) ||
            articolo.startsWith("allegato-")),
      )
    )
      errore(`nota su un articolo inesistente (${versione}, ${articolo})`);
}

export function genera() {
  const registro = JSON.parse(leggi("registro.json")) as Registro;
  const file = new Map<string, string>();
  const indice: VoceIndice[] = [];
  const norme = registro.norme.map((voce) => {
    const norma: Norma = {
      schema_version: "norme.v1",
      ...voce,
      versioni: voce.versioni.map((versione) => ({
        ...versione,
        articoli: leggiArticoli(leggi(`testi/${voce.id}/${versione.id}.md`)),
      })),
      note: voce.note ?? [],
    };
    controlla(norma);
    for (const atto of norma.atti) {
      const i = norma.versioni.findIndex((versione) => versione.atto === atto.id);
      indice.push({
        norma: norma.id,
        titolo: norma.titolo,
        atto: atto.id,
        organo: atto.organo,
        numero: atto.numero,
        data: atto.data,
        albo_id: atto.albo_id,
        versione: i < 0 ? null : norma.versioni[i].id,
        articoli:
          i < 1
            ? []
            : confrontaVersioni(norma.versioni[i - 1], norma.versioni[i])
                .filter(cambiaSostanza)
                .map(({ id }) => id),
      });
    }
    file.set(`${norma.id}.json`, JSON.stringify(norma) + "\n");
    return norma;
  });
  file.set(
    "indice.json",
    JSON.stringify({ schema_version: "norme-indice.v1", voci: indice }, null, 2) +
      "\n",
  );
  return { file, norme, indice };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { file } = genera();
  const controllo = process.argv.includes("--check");
  for (const [nome, contenuto] of file) {
    if (!controllo) {
      writeFileSync(path.join(CARTELLA, nome), contenuto);
      continue;
    }
    let attuale = "";
    try {
      attuale = leggi(nome);
    } catch {
      /* file assente: segnalato qui sotto */
    }
    if (attuale !== contenuto) {
      console.error(
        `data/public/norme/${nome} non è aggiornato: esegui pnpm norme:genera`,
      );
      process.exitCode = 1;
    }
  }
}
