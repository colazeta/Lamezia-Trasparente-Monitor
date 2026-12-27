import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import {
  confrontaArticolo,
  confrontaParole,
  confrontaVersioni,
  soloForma,
} from "../../artifacts/lamezia-trasparente/src/lib/norme/confronto";
import { leggiArticoli } from "../../artifacts/lamezia-trasparente/src/lib/norme/testo";
import { CARTELLA, genera } from "./genera";

const { file, norme, indice } = genera();
const tari = norme.find(({ id }) => id === "tari")!;
const versione = (id: string) => tari.versioni.find((voce) => voce.id === id)!;
const cambio = (da: string, a: string, articolo: string) =>
  confrontaVersioni(versione(da), versione(a)).find(({ id }) => id === articolo)!;
const ricomponi = (tipo: "tolto" | "aggiunto", prima: string, dopo: string) =>
  confrontaParole(prima, dopo)
    .filter((segmento) => segmento.tipo === "uguale" || segmento.tipo === tipo)
    .map(({ testo }) => testo)
    .join(" ");

test("i dati pubblicati corrispondono ai testi sorgente", () => {
  for (const [nome, contenuto] of file)
    assert.equal(
      readFileSync(path.join(CARTELLA, nome), "utf8"),
      contenuto,
      `${nome}: esegui pnpm norme:genera`,
    );
});

test("legge tutti gli articoli di ogni testo TARI", () => {
  for (const { articoli } of tari.versioni)
    assert.equal(articoli.filter(({ id }) => /^\d+$/.test(id)).length, 35);
});

test("ricuce una riga di tabella spezzata dal salto pagina", () => {
  const [articolo] = leggiArticoli(
    "### ART. 1\n\n### TITOLO\n\n| 30% | reddito (lordo) |\n\n---\n\n|  | non superiore a 15.000,00 euro |\n",
  );
  assert.deepEqual(articolo.blocchi, [
    { segno: null, testo: "30% · reddito (lordo) non superiore a 15.000,00 euro" },
  ]);
});

test("il confronto non perde e non inventa parole", () => {
  for (let i = 1; i < tari.versioni.length; i += 1) {
    const nuovi = new Map(tari.versioni[i].articoli.map((a) => [a.id, a]));
    for (const articolo of tari.versioni[i - 1].articoli) {
      const dopo = nuovi.get(articolo.id);
      if (!dopo) continue;
      const { blocchi } = confrontaArticolo(articolo, dopo);
      const parte = (scarta: "tolto" | "aggiunto") =>
        blocchi
          .flatMap(({ segmenti }) => segmenti)
          .filter(({ tipo }) => tipo !== scarta)
          .map(({ testo }) => testo)
          .join(" ");
      const intero = (testi: { testo: string }[]) =>
        testi.map(({ testo }) => testo).join(" ");
      assert.equal(parte("aggiunto"), intero(articolo.blocchi));
      assert.equal(parte("tolto"), intero(dopo.blocchi));
    }
  }
  assert.equal(ricomponi("tolto", "a b c d", "a x d"), "a b c d");
  assert.equal(ricomponi("aggiunto", "a b c d", "a x d"), "a x d");
});

test("un capoverso andato a capo non è una modifica", () => {
  const articolo = (...testi: [string | null, string][]) => ({
    id: "1",
    rubrica: null,
    blocchi: testi.map(([segno, testo]) => ({ segno, testo })),
  });
  const unito = articolo(["1", "Prima frase del comma. Seconda frase del comma."]);
  const diviso = articolo(
    ["1", "Prima frase del comma."],
    [null, "Seconda frase del comma."],
  );
  assert.equal(confrontaArticolo(unito, diviso).esito, "uguale");
  assert.equal(confrontaArticolo(diviso, unito).esito, "uguale");
});

test("un refuso è forma, una cifra o una parola diversa è sostanza", () => {
  assert.equal(soloForma("fabbricato", "fabricato"), true);
  assert.equal(soloForma("urbana", "urbana."), true);
  assert.equal(soloForma("28/04/2009", "28/04/2009."), true);
  assert.equal(soloForma("100,00", "100,000"), false);
  assert.equal(soloForma("1.000", "1,000"), false);
  assert.equal(soloForma("inferiore", "superiore"), false);
  assert.equal(soloForma("interno", "esterno"), false);
  assert.equal(soloForma("", "non"), false);
});

test("ricostruisce la storia della riduzione per disabilità grave", () => {
  const riga = (id: string) =>
    versione(id)
      .articoli.find((articolo) => articolo.id === "23")!
      .blocchi.filter(({ testo }) => testo.includes("104/92"))
      .map(({ testo }) => testo.split(" · ")[0]);
  assert.deepEqual(riga("2021"), ["30%"]);
  assert.deepEqual(riga("2022"), ["30%"]);
  assert.deepEqual(riga("2024"), ["50%"]);
  assert.deepEqual(riga("2025"), ["100%"]);
  assert.deepEqual(riga("2026"), ["100%", "50%"]);
});

test("collega ogni atto agli articoli cambiati e viceversa", () => {
  const voce = indice.find(({ atto }) => atto === "cc-62-2026")!;
  assert.deepEqual(voce.articoli, ["21", "23", "25", "30", "35"]);
  assert.equal(voce.albo_id, "albo-2026-2503");
  const { articoli_dichiarati: dichiarati } = tari.atti.at(-1)!;
  assert.deepEqual(
    voce.articoli.filter((id) => !dichiarati!.includes(id)),
    ["25"],
  );
  assert.deepEqual(
    cambio("2025", "2026", "25")
      .blocchi.flatMap(({ segmenti }) => segmenti)
      .filter(({ tipo }) => tipo !== "uguale")
      .map(({ testo }) => testo),
    ["30 aprile", "31 gennaio"],
  );
});

test("un atto senza testo pubblicato non riceve modifiche", () => {
  const voce = indice.find(({ atto }) => atto === "cc-17-2023")!;
  assert.equal(voce.versione, null);
  assert.deepEqual(voce.articoli, []);
});
