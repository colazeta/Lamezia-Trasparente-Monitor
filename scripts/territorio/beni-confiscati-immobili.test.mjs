import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { immobile, registro } from "./beni-confiscati-immobili.mjs";

const destinato = {
  mbene: "I-CZ-1",
  comune: "Lamezia Terme",
  sotto_categoria: "Appartamento in condominio",
  iter_amministrativo: "Destinato",
  superficie: "81.0",
  procedura: "28/1991 Tribunale",
  disponibilita: "Occupato sine titulo",
  dest_destinatario: "Comune di Lamezia Terme",
  dest_tipologia_destinazione: "Trasferimento al patrimonio degli enti territoriali",
  dest_finalita: "Finalità sociali",
  dest_numero_provvedimento: "250",
  dest_data_provvedimento: "2002-11-18 00:00:00",
};
const amministrato = {
  cbene: "I-CZ-2-C",
  comune: "Lamezia Terme",
  sotto_categoria: "Terreno agricolo",
  iter_amministrativo: "In Amministrazione",
  are: "27.0",
  centiare: "94.0",
};

test("tiene solo i campi che servono alla scheda", () => {
  assert.deepEqual(immobile(destinato), {
    codice: "I-CZ-1",
    tipo: "appartamento",
    mq: 81,
    destinazione: "territorio",
    ente: "comune",
    scopo: "sociale",
    decreto: { giorno: "2002-11-18", numero: "250" },
  });
  assert.deepEqual(immobile(amministrato), {
    codice: "I-CZ-2-C",
    tipo: "terreno",
    mq: 2794,
    destinazione: "attesa",
  });
});

test("si ferma davanti a valori nuovi, codici ripetuti e altri comuni", () => {
  assert.throws(() => immobile({ ...destinato, sotto_categoria: "Castello" }), /Tipo sconosciuto/);
  assert.throws(() => immobile({ ...destinato, dest_tipologia_destinazione: "Dono" }), /Destinazione sconosciut/);
  assert.throws(() => immobile({ ...destinato, comune: "Altrove" }), /Comune inatteso/);
  assert.throws(
    () => registro({ destinati: [destinato, destinato], in_amministrazione: [] }, "2026-12-29"),
    /ripetuti/,
  );
});

test("il file pubblicato non porta procedimenti, occupazione o stime", () => {
  const dati = JSON.parse(
    readFileSync(
      new URL("../../data/processed/territorio/beni_confiscati_immobili.json", import.meta.url),
      "utf8",
    ),
  );
  assert.equal(new Set(dati.immobili.map((i) => i.codice)).size, dati.immobili.length);
  const campi = new Set(dati.immobili.flatMap(Object.keys));
  assert.deepEqual(
    [...campi].sort(),
    ["codice", "decreto", "destinazione", "ente", "mq", "scopo", "tipo"],
  );
});
