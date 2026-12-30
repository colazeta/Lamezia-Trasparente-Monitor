#!/usr/bin/env node
/**
 * Gli immobili confiscati a Lamezia Terme, uno per riga, dal catalogo aperto ANBSC.
 *
 *   node scripts/territorio/beni-confiscati-immobili.mjs
 *   node scripts/territorio/beni-confiscati-immobili.mjs --da file.json --al 2026-12-29
 *
 * Restano solo codice, tipo, misura, destinazione, scopo e decreto. Procedimento,
 * tribunale, occupazione, stima e stato di conservazione non si pubblicano.
 * Un valore mai visto ferma lo script: va letto da una persona.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const BASE = "https://benidestinati.anbsc.it/api/data/beni/immobili";
export const FONTI = {
  destinati: `${BASE}/destinato?comune=Lamezia%20Terme`,
  in_amministrazione: `${BASE}/in_amministrazione?comune=Lamezia%20Terme`,
};
const USCITA = "../../data/processed/territorio/beni_confiscati_immobili.json";

const TIPI = {
  "Appartamento in condominio": "appartamento",
  "Abitazione indipendente": "casa",
  Villa: "villa",
  "Box, garage, autorimessa, posto auto": "garage",
  "Terreno agricolo": "terreno",
  "Terreno edificabile": "terreno-edificabile",
  "Terreno con fabbricato rurale": "terreno-con-casa",
  "Fabbricato rurale": "casa-rurale",
  "Magazzino, Locale di deposito": "magazzino",
  "Negozio, Bottega": "negozio",
  "Ufficio o studi privati": "ufficio",
  "Fabbricato in corso di costruzione": "cantiere",
  "Tettoia chiusa o aperta": "altro",
  Altro: "altro",
};
const DESTINAZIONI = {
  "": "attesa",
  "Trasferimento al patrimonio degli enti territoriali": "territorio",
  "Mantenimento al patrimonio dello stato": "stato",
  Vendita: "vendita",
  "Vendita una tantum per ammissione al passivo - Allegato B": "vendita",
  "Estinti effetti per altro atto ablativo": "uscito",
};
const SCOPI = {
  "": undefined,
  "Nessuna finalità": undefined,
  Vendita: undefined,
  "Finalità sociali": "sociale",
  "Finalità istituzionali": "istituzionale",
  "Fini istituzionali": "istituzionale",
  "art.48 c.5 d.lgs. 159/2011 per mancata manifestazione d'interesse": "senza-richieste",
};

const testo = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
function voce(mappa, valore, campo) {
  const chiave = testo(valore);
  if (!Object.hasOwn(mappa, chiave)) throw Error(`${campo} sconosciuto: «${chiave}»`);
  return mappa[chiave];
}
const n = (v) => Number(testo(v)) || 0;

export function immobile(r) {
  if (testo(r.comune) !== "Lamezia Terme") throw Error("Comune inatteso");
  const amministrato = testo(r.iter_amministrativo) === "In Amministrazione";
  if (!amministrato && testo(r.iter_amministrativo) !== "Destinato")
    throw Error("Iter sconosciuto: " + r.iter_amministrativo);
  const vendita = testo(r.dest_tipologia_destinazione);
  const destinazione = amministrato
    ? "attesa"
    : voce(DESTINAZIONI, vendita, "Destinazione");
  const scopo = vendita.startsWith("Vendita una tantum")
    ? "creditori"
    : amministrato
      ? undefined
      : voce(SCOPI, r.dest_finalita, "Finalità");
  const mq =
    n(r.metri_quadri) ||
    n(r.superficie) ||
    n(r.ettari) * 10_000 + n(r.are) * 100 + n(r.centiare);
  const giorno = testo(r.dest_data_provvedimento).slice(0, 10);
  const numero = testo(r.dest_numero_provvedimento);
  return {
    codice: testo(r.mbene) || testo(r.cbene) || testo(r.sbene),
    tipo: voce(TIPI, r.sotto_categoria, "Tipo"),
    ...(mq > 0 && { mq: Math.round(mq) }),
    destinazione,
    ...(destinazione === "territorio" &&
      /^Comun[ei]/.test(testo(r.dest_destinatario)) && { ente: "comune" }),
    ...(scopo && { scopo }),
    ...(giorno && {
      decreto: { giorno, ...(numero && numero !== "0" && { numero }) },
    }),
  };
}

export function registro({ destinati, in_amministrazione }, al) {
  const immobili = [...destinati, ...in_amministrazione]
    .map(immobile)
    .sort((a, b) => a.codice.localeCompare(b.codice, "it", { numeric: true }));
  const codici = new Set(immobili.map((i) => i.codice));
  if (codici.has("") || codici.size !== immobili.length)
    throw Error("Codici mancanti o ripetuti");
  return {
    titolo: "Immobili confiscati a Lamezia Terme",
    ente: "ANBSC, Agenzia nazionale per i beni sequestrati e confiscati",
    licenza: "IODL 2.0",
    fonti: Object.values(FONTI),
    al,
    immobili,
  };
}

async function scarica(url) {
  const risposta = await fetch(url, { headers: { accept: "application/json" } });
  if (!risposta.ok) throw Error(`${risposta.status} da ${url}`);
  const corpo = await risposta.json();
  const righe = corpo["@graph"];
  if (!Array.isArray(righe) || !righe.length) throw Error("Risposta senza immobili");
  return righe;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const opzione = (nome) => {
    const i = process.argv.indexOf(nome);
    return i < 0 ? undefined : process.argv[i + 1];
  };
  const file = opzione("--da");
  const dati = file
    ? JSON.parse(readFileSync(file, "utf8"))
    : {
        destinati: await scarica(FONTI.destinati),
        in_amministrazione: await scarica(FONTI.in_amministrazione),
      };
  const al = opzione("--al") ?? new Date().toISOString().slice(0, 10);
  const { immobili, ...testa } = registro(dati, al);
  const righe = immobili.map((i) => "    " + JSON.stringify(i)).join(",\n");
  const corpo = JSON.stringify(testa, null, 2).replace(/\n}$/, `,\n  "immobili": [\n${righe}\n  ]\n}\n`);
  writeFileSync(new URL(USCITA, import.meta.url), corpo);
  console.log(`${immobili.length} immobili al ${al}`);
}
