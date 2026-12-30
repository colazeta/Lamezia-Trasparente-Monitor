// Costruisce le carte dell’Atlante unico dai dati già pubblicati nel progetto.
// Non aggiunge fonti e non interroga servizi. Uso: node scripts/build-atlante.mjs [--check]
//
// carta.json   confini, zone e valori delle statistiche
// luoghi.json  la forma di ogni luogo del repertorio territoriale
// zone.json    il catalogo delle zone, con i dati sommati e la quota di ogni luogo
// zone-di-analisi.geojson, zone-sezioni.csv  il catalogo da scaricare
// src/data/zoneLuoghi.json  la zona di eventi, proposte e luoghi di Cronache
//
// Metodo, fonti e limiti: docs/geo/atlante-unico.md e docs/geo/zone-di-analisi.md
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
import { inMetri } from "../artifacts/lamezia-trasparente/src/lib/atlante/proiezione.ts";
import { minima } from "../artifacts/lamezia-trasparente/src/lib/atlante/regole.ts";
import { oldTown, telling } from "../lib/civic-atlas/src/old-towns.ts";
import { copri } from "../artifacts/lamezia-trasparente/src/lib/atlante/spalma.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const app = join(root, "artifacts/lamezia-trasparente");
const testo = (path) => readFileSync(join(root, path), "utf8");
const read = (path) => JSON.parse(testo(path));
const web = (path) => JSON.parse(readFileSync(join(app, path), "utf8"));
const SEMESTRE = "20261";

// ── Geometrie ──────────────────────────────────────────────────────────────
const metri = ([lon, lat]) => inMetri(lat, lon);
function semplifica(punti, tolleranza) {
  if (punti.length < 4) return punti;
  const fine = punti.length - 1;
  const tieni = new Set([0, fine]);
  let pila = [[0, fine]];
  const [x0, y0] = punti[0];
  if (Math.hypot(punti[fine][0] - x0, punti[fine][1] - y0) < 1e-6) {
    let lontano = 0, d = -1;
    punti.forEach(([x, y], i) => {
      const e = (x - x0) ** 2 + (y - y0) ** 2;
      if (e > d) [lontano, d] = [i, e];
    });
    tieni.add(lontano);
    pila = [[0, lontano], [lontano, fine]];
  }
  while (pila.length) {
    const [i, j] = pila.pop();
    const [ax, ay] = punti[i];
    const dx = punti[j][0] - ax, dy = punti[j][1] - ay, lungo = Math.hypot(dx, dy);
    let massimo = tolleranza, dove = -1;
    for (let k = i + 1; k < j; k++) {
      const px = punti[k][0] - ax, py = punti[k][1] - ay;
      const d = lungo ? Math.abs(dx * py - dy * px) / lungo : Math.hypot(px, py);
      if (d > massimo) [massimo, dove] = [d, k];
    }
    if (dove < 0) continue;
    tieni.add(dove);
    pila.push([i, dove], [dove, j]);
  }
  return punti.filter((_, i) => tieni.has(i));
}
/** Metri interi: il primo punto, poi gli scarti. */
function codifica(punti) {
  let prima = [0, 0];
  return punti.flatMap((p) => {
    const q = p.map(Math.round);
    const passo = [q[0] - prima[0], q[1] - prima[1]];
    prima = q;
    return passo;
  });
}
const area = (anello) =>
  Math.abs(anello.reduce((s, [x, y], i) => {
    const [u, v] = anello[(i + 1) % anello.length];
    return s + x * v - u * y;
  }, 0)) / 2;
/** Poligoni in metri. Gli anelli sotto la soglia non si vedono e si tolgono. */
function poligoni({ type, coordinates }, tolleranza, soglia = 0) {
  return (type === "MultiPolygon" ? coordinates : [coordinates])
    .map((anelli) => anelli
      .map((a) => a.map(metri))
      .filter((a, i) => area(a) >= soglia || (i === 0 && soglia === 0))
      .map((a) => semplifica(a, tolleranza).slice(0, -1))
      .filter((a) => a.length > 2)
      .map(codifica))
    .filter((anelli) => anelli.length);
}
function dentro([x, y], { type, coordinates }) {
  return (type === "MultiPolygon" ? coordinates : [coordinates]).some((anelli) => {
    let in_ = false;
    for (const a of anelli)
      for (let i = 0, j = a.length - 1; i < a.length; j = i++) {
        const [xi, yi] = a[i], [xj, yj] = a[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) in_ = !in_;
      }
    return in_;
  });
}
// Polilinea codificata di Google con cinque decimali, longitudine prima.
function decodifica(s) {
  const punti = [];
  const at = [0, 0];
  for (let i = 0; i < s.length;) {
    for (const asse of [0, 1]) {
      let scarto = 0, valore = 0, byte;
      do {
        byte = s.charCodeAt(i++) - 63;
        valore |= (byte & 31) << scarto;
        scarto += 5;
      } while (byte >= 32);
      at[asse] += valore & 1 ? ~(valore >> 1) : valore >> 1;
    }
    punti.push([at[0] / 1e5, at[1] / 1e5]);
  }
  return punti;
}
const tondo = (n, cifre = 1) => (n == null || !Number.isFinite(+n) ? null : +(+n).toFixed(cifre));

// ── Zone OMI ───────────────────────────────────────────────────────────────
// Nomi brevi delle descrizioni ufficiali del semestre.
const ZONE = {
  B5: "Nicastro, centro storico", B6: "Nicastro centro", C4: "Nicastro alta",
  C5: "Bella e Madonna della Spina", C6: "Nicastro ovest, stadio e ospedale",
  C7: "Via dei Bizantini e via Scarpino", D18: "Via del Progresso est",
  D19: "Via del Progresso e via Perugini", D20: "Via Perugini e Savutano",
  D21: "Via Marconi", D22: "Via delle Terme", D23: "Sambiase centro",
  E7: "Zangarona", E8: "Fronti", E9: "Magolà", E12: "Vetere", E13: "Acquafredda",
  E18: "Gabella", E19: "Acquadauzano", E21: "Sant’Eufemia", E22: "Piano Luppino",
  E23: "Area industriale", E24: "San Pietro Lametino", E26: "Lungomare",
  E27: "Caronte e Bagni", E28: "Via del Progresso sud", E29: "Via dei Bizantini sud",
  R2: "Zona rurale",
};
const casa = web("src/data/casa/geo.json");
const mercato = web("src/data/casa/market.json");
const zone = Object.entries(casa.shapes[SEMESTRE]).map(([codice, forma]) => {
  const geometria = {
    type: "MultiPolygon",
    coordinates: casa.geometries[forma].map((anelli) => anelli.map(decodifica)),
  };
  // Una zona può avere un perimetro e nessuna quotazione nel semestre.
  return { codice, geometria, nome: ZONE[codice] ?? mercato.names[SEMESTRE][codice] ?? "Zona OMI " + codice };
}).sort((a, b) => a.codice.localeCompare(b.codice, "it", { numeric: true }));
const civili = mercato.raw[SEMESTRE]["Abitazioni civili|NORMALE"];
const economiche = mercato.raw[SEMESTRE]["Abitazioni di tipo economico|NORMALE"] ?? {};
const medio = (a, b) => (a && b ? tondo((a + b) / 2, 2) : null);

// ── Sezioni ISTAT ──────────────────────────────────────────────────────────
const censimento = read("data/processed/territorio/istat_sezioni_censimento_lamezia.geojson").features;
const accesso = new Map(web("public/ciclabilita/accesso.json").sections.map((s) => [s.id, s]));
// ── Zone di analisi ────────────────────────────────────────────────────────
// Il catalogo è scritto a mano. Qui si controlla che sia una partizione: ogni
// sezione di censimento in una zona sola, nessuna fuori.
const catalogo = read("data/processed/territorio/zone_analisi_lamezia.json");
const numeroDi = (id) => Number(id.slice(6));
const zonaDellaSezione = new Map(catalogo.zone.flatMap((z, i) => z.sezioni.map((n) => [n, i])));
assert.equal(zonaDellaSezione.size, catalogo.zone.reduce((n, z) => n + z.sezioni.length, 0), "Una sezione sta in due zone");
assert.deepEqual(
  [...zonaDellaSezione.keys()].sort((a, b) => a - b),
  censimento.map((f) => numeroDi(f.properties.sezione_censimento_id)).sort((a, b) => a - b),
  "Le zone non coprono tutte le sezioni",
);
// Nessun nome senza una fonte: chi non ce l’ha lo dichiara.
for (const { id, nomeDa, fonti } of catalogo.zone) {
  assert(nomeDa in catalogo.origineDelNome && fonti.every((f) => f in catalogo.fonti), "Origine del nome sconosciuta: " + id);
  assert(fonti.length || ["riferimento", "uso"].includes(nomeDa), "Nome senza una fonte: " + id);
}
/** La zona di analisi in cui cade un punto, in gradi. */
const inZona = (punto) => {
  const f = censimento.find((c) => dentro(punto, c.geometry));
  return f ? catalogo.zone[zonaDellaSezione.get(numeroDi(f.properties.sezione_censimento_id))].nome : "Fuori comune";
};
// Sotto questa soglia una famiglia in più o in meno sposta la percentuale.
const MINIMO = 50;
// Una densità su un solo edificio non descrive un luogo: mezzo ettaro almeno.
const ETTARO = 0.005;
const sezioni = censimento.map(({ properties: p, geometry }) => {
  const id = p.sezione_censimento_id;
  const { point: [lat, lon], times } = accesso.get(id);
  const a = p.indicators_istat_2023 ?? {}, b = p.indicators_istat_2021 ?? {};
  const residenti = a.popolazione_totale ?? null;
  const quota = (valore, cifre = 1) => (residenti >= MINIMO ? tondo(valore, cifre) : null);
  return {
    id, geometry, punto: [lon, lat], loc: p.istat_location_2021.loc21_id,
    nome: catalogo.zone[zonaDellaSezione.get(numeroDi(id))].nome + ", sez. " + numeroDi(id),
    residenti,
    km2: a.superficie_kmq ?? null,
    valori: {
      residenti: residenti == null || a.superficie_kmq < ETTARO ? null : tondo(a.residenti_per_kmq, 0),
      variazione: residenti >= MINIMO && b.pop21 >= MINIMO
        ? tondo((100 * (residenti - b.pop21)) / b.pop21) : null,
      giovani: quota(a.quota_0_14), anziani: quota(a.quota_65_piu),
      stranieri: quota(a.quota_stranieri), laureati: quota(a.quota_titoli_terziari),
      occupati: quota(a.occupati_15_64_per_100_residenti),
      famiglia: quota(a.residenti_per_famiglia, 2), auto: quota(a.auto_per_100_residenti),
      case: quota(a.abitazioni_per_100_famiglie),
      bici: residenti == null || residenti === 0 ? null
        : Object.values(times).filter((s) => s != null && s <= 900).length,
    },
  };
});
const misure = Object.keys(sezioni[0].valori);

// ── Fogli catastali ────────────────────────────────────────────────────────
const catasto = Object.entries(web("src/data/casa/fogli.json").sheets)
  .map(([id, { geometry }]) => ({ id, geometry }));
/** A Nicastro, B Sambiase, C Sant’Eufemia: i comuni uniti nel 1968. */
const comuneStorico = (punto) => catasto.find((f) => dentro(punto, f.geometry))?.id[0];

// ── Sezioni elettorali stimate ─────────────────────────────────────────────
const seggi = web("public/data/elezioni/2025/v01/sezioni_2025.geojson").features;
const voto = {
  affluenza: "aff1", ballottaggio: "aff2", murone1: "p_murone1", lomoro1: "p_lomoro1",
  bevilacqua1: "p_bevila1", murone2: "p_murone2", lomoro2: "p_lomoro2",
};

// ── Luce, incidenti, segnali termici, autobus ──────────────────────────────
const notte = web("public/notte/carta.json");
// La carta notturna è in EPSG:32633 meno (610000, 4310000).
function daUtm([x, y]) {
  // Inversa della proiezione di Krüger, terzo ordine.
  const f = 1 / 298.257223563, n = f / (2 - f);
  const A = (6378137 / (1 + n)) * (1 + n ** 2 / 4 + n ** 4 / 64);
  const beta = [n / 2 - (2 * n ** 2) / 3 + (37 * n ** 3) / 96, n ** 2 / 48 + n ** 3 / 15, (17 * n ** 3) / 480];
  const delta = [2 * n - (2 * n ** 2) / 3 - 2 * n ** 3, (7 * n ** 2) / 3 - (8 * n ** 3) / 5, (56 * n ** 3) / 15];
  const xi = (y + 4310000) / (0.9996 * A), eta = (x + 610000 - 500000) / (0.9996 * A);
  let u = xi, v = eta;
  beta.forEach((b, i) => {
    const k = 2 * (i + 1);
    u -= b * Math.sin(k * xi) * Math.cosh(k * eta);
    v -= b * Math.cos(k * xi) * Math.sinh(k * eta);
  });
  const chi = Math.asin(Math.sin(u) / Math.cosh(v));
  const lat = chi + delta.reduce((s, d, i) => s + d * Math.sin(2 * (i + 1) * chi), 0);
  const lon = 15 + (Math.atan2(Math.sinh(v), Math.cos(u)) * 180) / Math.PI;
  return [lon, (lat * 180) / Math.PI];
}
const coppie = (piatto) => Array.from({ length: piatto.length / 2 }, (_, i) => [piatto[2 * i], piatto[2 * i + 1]]);
const chiudi = (a) => (a[0][0] === a.at(-1)[0] && a[0][1] === a.at(-1)[1] ? a : [...a, a[0]]);
const luce = notte.grid.map(([parti, radianza]) => {
  const geometry = { type: "MultiPolygon", coordinates: parti.map((anelli) => anelli.map((a) => chiudi(coppie(a).map(daUtm)))) };
  const contorno = geometry.coordinates[0][0];
  const centro = [0, 1].map((k) => (Math.min(...contorno.map((p) => p[k])) + Math.max(...contorno.map((p) => p[k]))) / 2);
  return { geometry, radianza: tondo(radianza), nome: inZona(centro) };
});
const tratti = web("public/ciclabilita/confronto.json").segments.map(({ road, km, counts, lines }) => ({
  nome: `${road}, km ${km}–${km + 1}`,
  incidenti: counts.reduce((s, [n]) => s + n, 0),
  linee: lines.map((l) => codifica(semplifica(l.map(([lat, lon]) => inMetri(lat, lon)), 6))),
}));
const piste = web("public/ciclabilita/rete.geojson").features
  .filter((f) => f.properties.conteggio_piste === true)
  .map((f) => codifica(semplifica(f.geometry.coordinates.map(metri), 3)));
// Impronta di ogni rilevazione: il lato del pixel, non un punto.
const termici = web("src/components/atlas/environment/history.json").points
  .map((p) => [...metri([p.x, p.y]).map(Math.round), Math.round(p.size), Number(p.t.slice(0, 4))]);
const rete = JSON.parse(gunzipSync(readFileSync(join(app, "public/data/mobilita/rete.json.gz"))));
const passaggi = new Map();
for (const [, giorni, fermate] of web("public/data/mobilita/orari.json"))
  if (giorni === "I") for (const [chiave] of fermate) passaggi.set(chiave, (passaggi.get(chiave) ?? 0) + 1);
const fermate = [...passaggi].flatMap(([chiave, n]) => {
  const { name, node, quality } = rete.stops[chiave];
  if (node === null) return [];
  const punto = metri([16 + rete.points[2 * node] / 1e5, 38 + rete.points[2 * node + 1] / 1e5]);
  return [[name, ...punto.map(Math.round), n, quality === "fermata" ? 1 : 0]];
});

const confine = read("data/processed/territorio/lamezia_confine_comunale.geojson").features[0].geometry;
const carta = {
  // Il bordo delle sezioni: combacia con le zone. Il confine del progetto è più grossolano.
  comune: poligoni(inPoligoni(fondi(censimento.map((f) => f.geometry))), 10),
  zone: {
    nomi: zone.map((z) => z.nome),
    forme: zone.map((z) => poligoni(z.geometria, 10, 400)),
    valori: {
      vendita: zone.map(({ codice }) => medio(...(civili[codice] ?? economiche[codice] ?? []).slice(0, 2))),
      affitto: zone.map(({ codice }) => medio(...(civili[codice] ?? economiche[codice] ?? []).slice(3, 5))),
    },
  },
  sezioni: {
    id: sezioni.map((s) => s.id),
    nomi: sezioni.map((s) => s.nome),
    localita: sezioni.map((s) => s.loc),
    residenti: sezioni.map((s) => s.residenti),
    forme: sezioni.map((s) => poligoni(s.geometry, 7)),
    valori: Object.fromEntries(misure.map((m) => [m, sezioni.map((s) => s.valori[m])])),
  },
  seggi: {
    nomi: seggi.map(({ properties: p, geometry }) => {
      const anello = (geometry.type === "MultiPolygon" ? geometry.coordinates : [geometry.coordinates])
        .map((g) => g[0]).sort((a, b) => b.length - a.length)[0];
      const centro = [0, 1].map((k) => anello.reduce((s, q) => s + q[k], 0) / anello.length);
      return `Sezione ${p.sezione}, ${inZona(centro)}`;
    }),
    forme: seggi.map((s) => poligoni(s.geometry, 9, 300)),
    valori: Object.fromEntries(Object.entries(voto).map(([m, campo]) => [m, seggi.map((s) => tondo(s.properties[campo]))])),
  },
  luce: {
    nomi: luce.map((c) => c.nome),
    forme: luce.map((c) => poligoni(c.geometry, 18)),
    valori: { radianza: luce.map((c) => c.radianza) },
  },
  tratti, piste, termici, fermate,
};

// ── Forme dei luoghi ───────────────────────────────────────────────────────
// Dal confine ufficiale all’intorno di un punto. Nessun perimetro nasce da un
// nome: quando manca, il luogo eredita quello che lo contiene o resta senza.
const sospetti = new Set(testo("data/interim/qa/anncsu_coordinate_suspect_points_2025.csv")
  .split("\n").slice(1).map((r) => r.split(",")[0]));
const CELLA = 60;
const civici = new Map();
for (const riga of testo("data/raw/geo/anncsu_lamezia_indirizzario_20260602.csv").split("\n").slice(1)) {
  const c = riga.split(";");
  if (!c[15] || !c[16] || sospetti.has(c[8])) continue;
  const punto = [c[15], c[16]].map((n) => Number(n.replace(",", ".")));
  if (!dentro(punto, confine)) continue;
  const [x, y] = metri(punto).map((n) => (Math.floor(n / CELLA) + 0.5) * CELLA);
  const via = civici.get(c[2]) ?? { celle: new Map(), accessi: 0 };
  via.celle.set(x + "," + y, [x, y]);
  via.accessi++;
  civici.set(c[2], via);
}
// ── Vie: il tracciato vero, non i civici ───────────────────────────────────
// Le coordinate dei civici nell’ANNCSU sono spesso sbagliate: nel giugno 2026 solo
// il 45% cadeva entro 150 m dalla via omonima di OpenStreetMap. Dove la via è
// disegnata vale il disegno. I civici restano solo se stanno insieme.
const modello = JSON.parse(gunzipSync(readFileSync(join(app, "public/plastico/city.json.gz")))).features;
/** Il plastico è in EPSG:32633 meno (614038.72, 4314616.43), con il nord in basso. */
const dalPlastico = ([x, y]) => metri(daUtm([x + 4038.72, 4616.43 - y]));
const parole = (nome) => {
  const p = nome.replaceAll("’", "'").normalize("NFD").replace(/\p{M}/gu, "").toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim()
    .replace("VENTITREESIMO", "XXIII").replace("VENTI SETTEMBRE", "XX SETTEMBRE").replace(/SANTISSIM[OA]/, "SS")
    .replace("MONSIGNORE ", "MONSIGNOR ").replace(/ 1848$| GIA ANZARO$/, "").split(" ");
  // Viale e via, piazza e largo si scambiano fra una fonte e l’altra.
  if (p[0] === "VIALE") p[0] = "VIA";
  if (["PIAZZALE", "PIAZZETTA", "LARGO"].includes(p[0])) p[0] = "PIAZZA";
  return p;
};
const VUOTE = new Set(["DI", "DEI", "DEGLI", "DELLA", "DELLE", "DEL", "DELLO", "E", "LA", "IL", "IN"]);
/** Stesso cognome, ma un altro nome: controllati a mano. */
const DIVERSE = new Set(["VIA ZANOTTI BIANCO", "VIA NICOTERA"]);
const UGUALI = { "VIA EDOARDO E DOMENICO NICOTERA": "Via E. D. Nicotera" };
const disegnate = new Map(), slarghi = new Map();
for (const [tipo, , punti, nome] of modello) {
  if (!nome) continue;
  if (tipo === "r") disegnate.set(nome, [...(disegnate.get(nome) ?? []), punti.map(dalPlastico)]);
  if (tipo === "s" || (tipo === "g" && /^(Piazza|Largo)/.test(nome))) slarghi.set(parole(nome).join(" "), punti.map(dalPlastico));
}
const ufficiali = new Map();
for (const riga of testo("data/raw/geo/anncsu_lamezia_indirizzario_20260602.csv").split("\n").slice(1)) {
  const c = riga.split(";");
  if (c[4]) ufficiali.set(c[2], c[4]);
}
const { geoEntity, registeredPlaces, resolveGeography } = await repertorio();
// Lo stradario ha anche vie senza civici: il nome basta per trovarne il disegno.
for (const { id } of registeredPlaces()) {
  const [tipo, codice] = id.split(":"), p = tipo === "anncsu" && geoEntity(id);
  if (p && !ufficiali.has(codice)) ufficiali.set(codice, (p.sourceLabel ?? p.label).normalize("NFD").replace(/\p{M}/gu, "").toUpperCase());
}
const tracciati = new Map();
{
  const chiave = (nome) => parole(nome).sort().join(" ");
  const perChiave = Map.groupBy([...ufficiali], ([, nome]) => chiave(nome));
  const usate = new Set();
  const lega = (codice, nome) => { tracciati.set(codice, disegnate.get(nome)); usate.add(nome); };
  for (const nome of disegnate.keys()) {
    const pari = perChiave.get(chiave(nome)) ?? [];
    const alias = Object.keys(UGUALI).find((k) => UGUALI[k] === nome);
    if (alias) lega([...ufficiali].find(([, n]) => n === alias)[0], nome);
    else if (pari.length === 1) lega(pari[0][0], nome);
    else for (const [codice, n] of pari) if (n === nome.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase()) lega(codice, nome);
  }
  // «Via Settembrini» è «Via Luigi Settembrini» solo se non ce n’è un’altra.
  const senzaTipo = (p) => p.slice(1).filter((q) => !VUOTE.has(q));
  const coppie = [...disegnate.keys()].filter((n) => !usate.has(n)).flatMap((nome) => {
    const a = parole(nome), A = senzaTipo(a);
    return [...ufficiali].filter(([codice, u]) => {
      const b = parole(u), B = senzaTipo(b);
      if (tracciati.has(codice) || DIVERSE.has(u) || a[0] !== b[0] || a.at(-1) !== b.at(-1)) return false;
      const [corto, lungo] = A.length < B.length ? [A, B] : [B, A];
      return corto.length && corto.every((q) => lungo.includes(q)) && !lungo.some((q) => !corto.includes(q) && /^(SAN|SANT|SANTA|MONTE|VALLE)$/.test(q));
    }).map(([codice]) => [codice, nome]);
  });
  for (const [codice, nome] of coppie)
    if (coppie.filter((q) => q[0] === codice).length === 1 && coppie.filter((q) => q[1] === nome).length === 1) lega(codice, nome);
}
/** Il gruppo più grande di celle vicine fra loro. */
function gruppo(celle, passo) {
  let meglio = [];
  const resto = new Set(celle);
  while (resto.size > meglio.length) {
    const insieme = [resto.values().next().value];
    resto.delete(insieme[0]);
    for (const [x, y] of insieme)
      for (const q of resto) if (Math.hypot(q[0] - x, q[1] - y) <= passo) { insieme.push(q); resto.delete(q); }
    if (insieme.length > meglio.length) meglio = insieme;
  }
  return meglio;
}
const incerte = [];
// Strade e incroci già tracciati per gli incidenti riferiti dalla stampa.
const strade = new Map(web("src/components/atlas/roads/streets.json").map((s) => [s.place, s]));
const lungo = (s) => ({ l: s.lines.map((l) => codifica(semplifica(l.map(([lat, lon]) => inMetri(lat, lon)), 4))), r: CELLA });
const indice = new Map(sezioni.map((s, i) => [s.id, i]));
const perLocalita = (loc) => sezioni.flatMap((s, i) => (s.loc === loc ? [i] : []));
const abitato = perLocalita("07916010008");
const zona = (codice) => zone.findIndex((z) => z.codice === codice);
const diZona = (id) => {
  const i = catalogo.zone.findIndex((z) => z.id === id);
  return sezioni.flatMap((s, k) => (zonaDellaSezione.get(numeroDi(s.id)) === i ? [k] : []));
};
const regole = {
  "quartiere:nicastro": ["isolati", { s: abitato.filter((i) => comuneStorico(sezioni[i].punto) === "A") }],
  "quartiere:sambiase": ["isolati", { s: abitato.filter((i) => comuneStorico(sezioni[i].punto) === "B") }],
  // Un nome, un perimetro: questi quartieri sono anche zone del catalogo.
  ...Object.fromEntries(["bella", "savutano", "capizzaglie"].map((q) => ["quartiere:" + q, ["confine", { s: diZona(q) }]])),
  "area:calvario": ["confine", { s: diZona("calvario") }],
  // Rione del centro storico di Sambiase, senza un perimetro proprio.
  "quartiere:cafaldo": ["isolati", { s: diZona("sambiase-centro-storico") }],
  "area:litorale-lametino": ["confine", { z: zona("E26") }],
  "area:lungomare-falcone-borsellino": ["confine", { z: zona("E26") }],
  // La statale non ha civici: vale il tracciato dei chilometri ACI nel comune.
  "anncsu:1246082": ["via", { l: tratti.filter((t) => t.nome.startsWith("SS 18")).flatMap((t) => t.linee), r: CELLA }],
  "area:industriale-papa": ["confine", { s: ["07916030001", "07916030002"].flatMap(perLocalita) }],
  // Contrada senza civici nel registro: la località produttiva omonima di ISTAT.
  "anncsu:1245815": ["isolati", { s: perLocalita("07916030009") }],
};
const luoghi = {};
const lati = ([[s, o], [n, e]]) => {
  const [x0, y1] = metri([o, s]), [x1, y0] = metri([e, n]);
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, l: x1 - x0, h: y1 - y0 };
};
function forma(id, visti = new Set()) {
  if (luoghi[id] || visti.has(id)) return luoghi[id] ?? null;
  visti.add(id);
  const [tipo, codice] = id.split(":");
  const p = geoEntity(id);
  const salva = (metodo, corpo) => (luoghi[id] = { m: metodo, ...corpo });
  const eredita = (altro) => {
    const f = altro && forma(altro, visti);
    if (!f) return null;
    return salva(f.m, { e: f.e ?? altro });
  };
  if (regole[id]) return salva(...regole[id]);
  if (tipo === "comune" || tipo === "istat") return salva("comune", {});
  if (tipo === "sez") return indice.has(codice) ? salva("confine", { s: [indice.get(codice)] }) : null;
  if (tipo === "foglio") {
    const f = catasto.findIndex((c) => c.id === codice);
    return f < 0 ? null : salva("confine", { f: [f] });
  }
  if (tipo === "catasto") return salva("confine", { f: catasto.flatMap((c, i) => (c.id[0] === codice ? [i] : [])) });
  if (tipo === "loc") {
    const s = perLocalita(codice);
    return s.length ? salva("confine", { s }) : null;
  }
  if (tipo === "anncsu") {
    const quadro = p?.bounds && lati(p.bounds);
    const linee = tracciati.get(codice);
    if (linee) return salva("via", { l: linee.map((l) => codifica(semplifica(l, 5))), r: CELLA });
    const slargo = slarghi.get(parole(ufficiali.get(codice) ?? "").join(" "));
    if (slargo) {
      const xs = slargo.map((q) => q[0]), ys = slargo.map((q) => q[1]);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      return salva("punto", { p: [Math.round((x0 + x1) / 2), Math.round((y0 + y1) / 2)], r: Math.max(100, Math.round(Math.max(x1 - x0, y1 - y0) / 2)) });
    }
    // Senza un disegno valgono i civici, ma solo dentro l’inquadratura verificata
    // della via o, quando manca, se quasi tutti stanno vicini fra loro.
    const via = civici.get(codice);
    const tutte = [...(via?.celle.values() ?? [])];
    const contrada = /^(CONTRADA|LOCALITA)/.test(p?.sourceLabel ?? "");
    const vicine = quadro
      ? tutte.filter(([x, y]) => Math.abs(x - quadro.x) <= quadro.l / 2 + 150 && Math.abs(y - quadro.y) <= quadro.h / 2 + 150)
      : gruppo(tutte, contrada ? 600 : 180);
    const sicure = quadro ? vicine.length > 0 : via && via.accessi >= 8 && vicine.length >= 0.9 * tutte.length;
    if (sicure)
      return salva("via", {
        p: codifica(vicine.sort((a, b) => a[0] - b[0] || a[1] - b[1])),
        // Una via corta occupa almeno il suo isolato.
        r: vicine.length > 3 ? CELLA : 100,
      });
    if (!quadro || Math.max(quadro.l, quadro.h) > 1300) {
      if (via) incerte.push(p?.label ?? codice);
      return null;
    }
    return salva("punto", { p: [Math.round(quadro.x), Math.round(quadro.y)], r: Math.max(150, Math.round(Math.min(quadro.l, quadro.h) / 2)) });
  }
  if (!p) return null;
  if (p.lat != null) return salva("punto", { p: metri([p.lon, p.lat]).map(Math.round), r: 150 });
  if (p.bounds) {
    const { x, y, l, h } = lati(p.bounds);
    if (tipo === "quartiere") {
      const s = sezioni.flatMap(({ punto }, i) => {
        const [px, py] = metri(punto);
        return Math.abs(px - x) <= l / 2 && Math.abs(py - y) <= h / 2 ? [i] : [];
      });
      if (s.length) return salva("isolati", { s });
    }
    if (Math.max(l, h) <= 1300)
      return salva("punto", { p: [Math.round(x), Math.round(y)], r: Math.max(150, Math.round(Math.min(l, h) / 2)) });
  }
  return eredita(p.street?.id) ?? eredita(p.sheetId && "foglio:" + p.sheetId) ?? eredita(p.parentId);
}
for (const { id } of registeredPlaces()) forma(id);
for (const c of catasto) forma("foglio:" + c.id);
for (const s of sezioni) forma("sez:" + s.id);
for (const c of ["A", "B", "C"]) forma("catasto:" + c);
for (const [nome, s] of strade)
  if (s.lines.length) luoghi["strada:" + nome] = { m: "via", ...lungo(s) };
  else if (s.point.length) luoghi["strada:" + nome] = { m: "punto", p: inMetri(...s.point).map(Math.round), r: 100 };
luoghi.comune = { m: "comune" };
// Cronache usa solo perimetri di una fonte, vie disegnate e punti: niente quartieri ricostruiti.
const diCronaca = [...testo("artifacts/lamezia-trasparente/src/lib/cronacaLuoghi.ts")
  .matchAll(/\{ id: "([^"]+)"(?:[^\n]*area: "([^"]+)")?/g)].map(([, id, area]) => [id, area ?? id]);
for (const [, usata] of diCronaca) {
  if (usata.startsWith("omi:")) {
    assert(zona(usata.slice(4)) >= 0, "Zona OMI sconosciuta: " + usata);
    luoghi[usata] = { m: "confine", z: zona(usata.slice(4)) };
  }
  if (usata.startsWith("strada:") && !luoghi[usata]) {
    // Una via è una linea, una piazza il suo contorno chiuso.
    const linee = modello.filter(([tipo, , , nome]) => "rs".includes(tipo) && nome === usata.slice(7))
      .map(([tipo, , punti]) => (tipo === "s" ? chiudi(punti) : punti).map(dalPlastico));
    if (linee.length) luoghi[usata] = { m: "via", l: linee.map((l) => codifica(semplifica(l, 4))), r: CELLA };
  }
  const l = luoghi[usata];
  assert(l, "Luogo di Cronache senza forma: " + usata);
  assert(l.m !== "isolati", "Cronache non usa perimetri ricostruiti: " + usata);
}

const registro = {
  fogli: catasto.map((c) => poligoni(c.geometry, 14)),
  // Sezioni e fogli hanno già il loro indice: qui solo ciò che lo richiede.
  luoghi: Object.fromEntries(Object.entries(luoghi).filter(([id]) => !/^(sez|foglio):/.test(id))),
};

// ── Le zone: contorno, dati sommati, quota di ogni luogo ───────────────────
/** Unisce poligoni confinanti: un lato che compare due volte è interno e sparisce. */
function fondi(geometrie) {
  const lati = new Map();
  const nodo = ([x, y]) => x.toFixed(7) + "," + y.toFixed(7);
  for (const { type, coordinates } of geometrie)
    for (const anelli of type === "MultiPolygon" ? coordinates : [coordinates])
      for (const a of anelli)
        for (let i = 0; i + 1 < a.length; i++) {
          const capi = [nodo(a[i]), nodo(a[i + 1])].sort();
          if (capi[0] === capi[1]) continue;
          const chiave = capi.join(" ");
          if (!lati.delete(chiave)) lati.set(chiave, capi);
        }
  const vicini = new Map();
  for (const [a, b] of lati.values()) {
    vicini.set(a, (vicini.get(a) ?? new Set()).add(b));
    vicini.set(b, (vicini.get(b) ?? new Set()).add(a));
  }
  const anelli = [];
  for (const [inizio, uscite] of vicini)
    while (uscite.size) {
      const anello = [inizio];
      let qui = inizio;
      do {
        const [poi] = vicini.get(qui);
        assert(poi, "Contorno aperto");
        vicini.get(qui).delete(poi);
        vicini.get(poi).delete(qui);
        anello.push(qui = poi);
      } while (qui !== inizio);
      anelli.push(anello.map((p) => p.split(",").map(Number)));
    }
  return anelli;
}
function inGradi2(a) {
  return Math.abs(a.reduce((s, [x, y], i) => {
    const [u, v] = a[(i + 1) % a.length];
    return s + x * v - u * y;
  }, 0));
}
/** Un anello dentro un altro è un vuoto. */
function inPoligoni(anelli) {
  const pieni = [];
  for (const a of [...anelli].sort((x, y) => inGradi2(y) - inGradi2(x))) {
    const centro = [0, 1].map((k) => (a[0][k] + a[1][k]) / 2);
    const fuori = pieni.find(([f]) => dentro(centro, { type: "Polygon", coordinates: [f] }));
    if (fuori) fuori.push(a); else pieni.push([a]);
  }
  return { type: "MultiPolygon", coordinates: pieni };
}
const contorni = catalogo.zone.map(({ sezioni: ns }) =>
  inPoligoni(fondi(ns.map((n) => censimento.find((f) => numeroDi(f.properties.sezione_censimento_id) === n).geometry))));

// Una griglia di 20 m dice di quale zona è ogni punto del comune.
const MAGLIA = { x: 0, y: 0, passo: 20, colonne: 1300, righe: 1300 };
const cellaDi = (x, y) => Math.floor(y / MAGLIA.passo) * MAGLIA.colonne + Math.floor(x / MAGLIA.passo);
const suolo = new Int8Array(MAGLIA.colonne * MAGLIA.righe).fill(-1);
const inForma = ({ type, coordinates }) => ({
  poligoni: (type === "MultiPolygon" ? coordinates : [coordinates]).map((anelli) => anelli.map((a) => a.flatMap(metri))),
});
contorni.forEach((c, i) => { for (const k of copri(inForma(c), MAGLIA)) suolo[k] = i; });
const kmDiZona = contorni.map((c) => superficieKm2(inForma(c)));
function superficieKm2({ poligoni: p }) {
  const a = (t) => { let s = 0; for (let i = 0; i < t.length; i += 2) { const j = (i + 2) % t.length; s += t[i] * t[j + 1] - t[j] * t[i + 1]; } return Math.abs(s) / 2; };
  return p.reduce((n, [fuori, ...vuoti]) => n + a(fuori) - vuoti.reduce((m, v) => m + a(v), 0), 0) / 1e6;
}
const apri = (scarti) => { let x = 0, y = 0; return scarti.map((n, i) => (i % 2 ? (y += n) : (x += n))); };
/**
 * Quota di un luogo in ogni zona. Un punto sta in una zona sola, una via si divide fra i suoi civici, un’area per superficie.
 * Di un nome come «Nicastro», o di un teatro «a Nicastro», resta la lettera del vecchio comune: le quote le fa la pagina, sui residenti.
 */
function quote(l, id = "") {
  // Chi eredita la località ISTAT di Sant’Eufemia sta nel centro abitato: lì una zona c’è.
  const largo = oldTown(id) ?? (l.m === "isolati" && l.e ? oldTown(l.e) : undefined);
  if (largo) return largo;
  const { m, s, f, z, p, l: linee } = l.e ? luoghi[l.e] : l;
  if (m === "comune") return null;
  const n = new Map();
  const conta = (i, peso) => { if (i >= 0) n.set(i, (n.get(i) ?? 0) + peso); };
  if (p) {
    const t = apri(p);
    for (let i = 0; i < t.length; i += 2) conta(suolo[cellaDi(t[i], t[i + 1])], 1);
  }
  for (const linea of linee ?? []) {
    const t = apri(linea);
    for (let i = 0; i + 3 < t.length; i += 2) {
      const lungo = Math.hypot(t[i + 2] - t[i], t[i + 3] - t[i + 1]), passi = Math.max(1, Math.ceil(lungo / 20));
      for (let k = 0; k < passi; k++) {
        const q = (k + 0.5) / passi;
        conta(suolo[cellaDi(t[i] + q * (t[i + 2] - t[i]), t[i + 1] + q * (t[i + 3] - t[i + 1]))], lungo / passi);
      }
    }
  }
  for (const i of s ?? []) conta(zonaDellaSezione.get(numeroDi(sezioni[i].id)), superficieKm2(inForma(sezioni[i].geometry)));
  const aree = [...(f ?? []).map((i) => catasto[i].geometry), ...(z == null ? [] : [zone[z].geometria])];
  for (const a of aree) for (const k of copri(inForma(a), MAGLIA)) conta(suolo[k], 1);
  const totale = [...n.values()].reduce((a, b) => a + b, 0);
  if (!totale) return null;
  const parti = [...n].map(([i, q]) => [i, tondo(q / totale, 3)]).filter(([, q]) => q >= 0.01).sort((a, b) => b[1] - a[1]);
  return parti.length === 1 ? parti[0][0] : parti;
}
const SOMME = {
  residenti: "popolazione_totale", giovani: "popolazione_0_14", anziani: "popolazione_65_piu", stranieri: "stranieri_totale",
  famiglie: "famiglie_totale", case: "abitazioni_totali", auto: "automobili_totale", dai9: "popolazione_9_piu",
  laureati: "titoli_terziari", occupati: "occupati_15_64",
};
const datiDi = (features) => ({
  ...Object.fromEntries(Object.entries(SOMME).map(([k, campo]) =>
    [k, features.reduce((n, f) => n + (f.properties.indicators_istat_2023?.[campo] ?? 0), 0)])),
  residenti2021: features.reduce((n, f) => n + (f.properties.indicators_istat_2021?.pop21 ?? 0), 0),
});
/** Due zone sono vicine se si toccano per almeno 60 m. */
const contatti = catalogo.zone.map(() => new Map());
for (let r = 0; r + 1 < MAGLIA.righe; r++)
  for (let c = 0; c + 1 < MAGLIA.colonne; c++) {
    const k = r * MAGLIA.colonne + c;
    for (const altra of [suolo[k + 1], suolo[k + MAGLIA.colonne]])
      if (suolo[k] >= 0 && altra >= 0 && altra !== suolo[k]) {
        contatti[suolo[k]].set(altra, (contatti[suolo[k]].get(altra) ?? 0) + 1);
        contatti[altra].set(suolo[k], (contatti[altra].get(suolo[k]) ?? 0) + 1);
      }
  }
/** Quanta parte della zona sta nel vecchio comune a cui è attribuita. */
const storico = new Array(260 * 260);
for (const f of catasto) for (const k of copri(inForma(f.geometry), { x: 0, y: 0, passo: 100, colonne: 260, righe: 260 })) storico[k] = f.id[0];
const antico = contorni.map((c, i) => {
  const celle = copri(inForma(c), { ...MAGLIA, passo: 100, colonne: 260, righe: 260 });
  const foglio = celle.map((k) => {
    const x = (k % 260 + 0.5) * 100, y = (Math.floor(k / 260) + 0.5) * 100;
    return storico[Math.floor(y / 100) * 260 + Math.floor(x / 100)];
  }).filter(Boolean);
  return foglio.length ? foglio.filter((q) => q === catalogo.zone[i].comune).length / foglio.length : 1;
});
const perZona = catalogo.zone.map((z) => censimento.filter((f) => z.sezioni.includes(numeroDi(f.properties.sezione_censimento_id))));
/** Il punto più interno di una zona: lì sta il suo nome sulla mappa. */
function interno({ coordinates }) {
  const lati = [];
  for (const anelli of coordinates) for (const a of anelli)
    for (let i = 1; i < a.length; i++) lati.push([...metri(a[i - 1]), ...metri(a[i])]);
  const xs = lati.map((l) => l[0]), ys = lati.map((l) => l[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), passo = Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0) / 60;
  let meglio = [0, 0, -1];
  for (let i = 0.5; i < 60; i++) for (let j = 0.5; j < 60; j++) {
    const x = x0 + i * passo, y = y0 + j * passo;
    let dentro = false, d = Infinity;
    for (const [ax, ay, bx, by] of lati) {
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) dentro = !dentro;
      const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)));
      d = Math.min(d, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)));
    }
    if (dentro && d > meglio[2]) meglio = [x, y, d];
  }
  assert(meglio[2] > 0, "Zona senza un punto interno");
  return meglio.slice(0, 2).map(Math.round);
}

// ── Dalle tessere delle fonti alle zone ────────────────────────────────────
// Prezzi, luce, autobus, bici e incidenti hanno tessere proprie. Qui diventano
// una lettura della zona, con un peso dichiarato: docs/geo/zone-di-analisi.md
const vuota = (valore = -1) => new Float32Array(suolo.length).fill(valore);
const omi = vuota(), radianza = vuota(), passano = vuota(0);
zone.forEach((z, i) => { for (const k of copri(inForma(z.geometria), MAGLIA)) omi[k] = i; });
for (const c of luce) for (const k of copri(inForma(c.geometry), MAGLIA)) radianza[k] = c.radianza;
for (const [, x, y, n] of fermate) for (const k of copri({ punti: [x, y], raggio: 400 }, MAGLIA)) passano[k] += n;
/** Chi abita una sezione sta ovunque dentro la sezione: non sappiamo di più. */
const celleDellaSezione = sezioni.map((s) => {
  const celle = copri(inForma(s.geometry), MAGLIA);
  return celle.length ? celle : [cellaDi(...metri(s.punto))];
});
function media(coppie) {
  const peso = coppie.reduce((n, [, p]) => n + p, 0);
  return peso > 0 ? coppie.reduce((n, [v, p]) => n + v * p, 0) / peso : null;
}
const ABITATA = 300;
const letture = catalogo.zone.map((z, i) => {
  const mie = sezioni.flatMap((_, k) => (zonaDellaSezione.get(numeroDi(sezioni[k].id)) === i ? [k] : []));
  const residenti = mie.reduce((n, k) => n + (sezioni[k].residenti ?? 0), 0);
  const case_ = new Map();
  for (const k of mie) {
    const n = censimento[k].properties.indicators_istat_2023?.abitazioni_totali ?? 0;
    for (const q of celleDellaSezione[k]) case_.set(omi[q], (case_.get(omi[q]) ?? 0) + n / celleDellaSezione[k].length);
  }
  const tutte = [...case_.values()].reduce((a, b) => a + b, 0);
  const prezzo = (campo, cifre) => {
    const note = [...case_].filter(([q]) => q >= 0 && carta.zone.valori[campo][q] !== null).map(([q, n]) => [carta.zone.valori[campo][q], n]);
    const coperte = note.reduce((n, [, p]) => n + p, 0);
    // Senza una quotazione per metà delle case il valore parlerebbe d’altro.
    if (!tutte || coperte < tutte / 2) return null;
    const grandi = note.filter(([, n]) => n >= coperte / 10).map(([v]) => v);
    return [media(note), Math.min(...grandi), Math.max(...grandi)].map((n) => tondo(n, cifre));
  };
  const diChiAbita = (valore, cifre) => (residenti < ABITATA ? null
    : tondo(media(mie.flatMap((k) => { const v = valore(k); return v === null ? [] : [[v, sezioni[k].residenti ?? 0]]; })), cifre));
  const buio = [];
  suolo.forEach((q, k) => { if (q === i && radianza[k] >= 0) buio.push([radianza[k], 1]); });
  return {
    vendita: prezzo("vendita", 0), affitto: prezzo("affitto", 2), luce: tondo(media(buio), 1),
    bici: diChiAbita((k) => sezioni[k].valori.bici, 1),
    autobus: diChiAbita((k) => media(celleDellaSezione[k].map((q) => [passano[q], 1])), 0),
    strade: null,
  };
});
{
  // Ogni tratto è un chilometro: incidenti e strada si dividono fra le zone che attraversa.
  const somme = letture.map(() => [0, 0]);
  for (const t of tratti) {
    const q = quote({ m: "via", l: t.linee });
    for (const [i, parte] of typeof q === "number" ? [[q, 1]] : q ?? []) { somme[i][0] += t.incidenti * parte; somme[i][1] += parte; }
  }
  // Un incrocio non è una strada osservata: almeno mezzo chilometro.
  somme.forEach(([n, km], i) => { if (km >= 0.5) letture[i].strade = [tondo(n, 1), tondo(km, 1)]; });
}
const analisi = {
  edizione: catalogo.edizione, data: catalogo.data, comuni: catalogo.comuni, tipi: catalogo.tipi,
  origini: catalogo.origineDelNome, fonti: catalogo.fonti,
  citta: datiDi(censimento),
  zone: catalogo.zone.map((z, i) => ({
    id: z.id, nome: z.nome, comune: z.comune, tipo: z.tipo, dove: z.dove, nomeDa: z.nomeDa, fonti: z.fonti,
    ...(antico[i] < 0.95 ? { parte: tondo(antico[i], 2) } : {}),
    sezioni: z.sezioni.length, km2: tondo(kmDiZona[i], 2),
    vicine: [...contatti[i]].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).map(([k]) => catalogo.zone[k].id),
    centro: interno(contorni[i]), dati: datiDi(perZona[i]), letture: letture[i], forma: poligoni(contorni[i], 8, 400),
  })),
  // Un numero è la zona, una lista è zona e quota, una lettera il vecchio comune. Chi manca riguarda tutta la città.
  luoghi: Object.fromEntries([
    ...Object.entries(registro.luoghi).filter(([id]) => !catalogo.luoghiSenzaPerimetro[id]).map(([id, l]) => [id, quote(l, id)]),
    // Senza un perimetro proprio, ma con una zona documentata.
    ...Object.entries(catalogo.luoghiSenzaPerimetro).map(([id, { zona }]) => {
      assert(!registro.luoghi[id] || oldTown(registro.luoghi[id].e), "Il luogo ha già un perimetro: " + id);
      return [id, catalogo.zone.findIndex((z) => z.id === zona)];
    }),
    ...sezioni.map((s) => ["sez:" + s.id, zonaDellaSezione.get(numeroDi(s.id))]),
    ...catasto.map((c, i) => ["foglio:" + c.id, quote({ m: "confine", f: [i] })]),
  ].filter(([, q]) => q !== null)),
};
const sito = "https://lamezia-trasparente.pages.dev/zone/";
const scaricabile = {
  type: "FeatureCollection", name: catalogo.nome, edizione: catalogo.edizione, data: catalogo.data, stato: catalogo.stato,
  fonte: "Elaborazione ’a Lumera su ISTAT, basi territoriali 2021 e censimento permanente 2023", licenza: "CC BY 4.0",
  avvertenza: "Zone di analisi del progetto. Non sono confini amministrativi del Comune.",
  features: catalogo.zone.map((z, i) => ({
    type: "Feature", id: sito + z.id,
    properties: {
      id: z.id, nome: z.nome, comune_storico: catalogo.comuni[z.comune], tipo: z.tipo, nome_da: z.nomeDa, fonti_nome: z.fonti.map((f) => catalogo.fonti[f].url).join(" "), dove: z.dove, km2: tondo(kmDiZona[i], 3),
      sezioni: z.sezioni, ...datiDi(perZona[i]),
    },
    geometry: { type: "MultiPolygon", coordinates: contorni[i].coordinates.map((p) => p.map((a) => a.map((q) => q.map((n) => +n.toFixed(6))))) },
  })),
};
const tabella = "sezione_istat_2021,zona_id,zona,comune_storico,edizione\n" + sezioni.map((s) => {
  const z = catalogo.zone[zonaDellaSezione.get(numeroDi(s.id))];
  return [s.id, z.id, `"${z.nome}"`, `"${catalogo.comuni[z.comune]}"`, catalogo.edizione].join(",");
}).join("\n") + "\n";

// ── La zona di eventi, proposte e luoghi di Cronache ───────────────────────
const idDi = (i) => catalogo.zone[i]?.id;
const inPunto = (lat, lon) => idDi(suolo[cellaDi(...metri([lon, lat]))]);
const senzaVuoti = (voci) => Object.fromEntries(voci.filter(([, v]) => (Array.isArray(v) ? v.length : v && Object.keys(v).length)));
const { PROPOSAL_GEOGRAPHY } = await import("../artifacts/lamezia-trasparente/src/data/proposalGeography.ts");
/** Le zone di un luogo, o la lettera del vecchio comune se non si sa altro. */
const zoneDi = (id) => {
  const q = analisi.luoghi[id];
  return q == null ? [] : typeof q === "string" ? [q] : typeof q === "number" ? [idDi(q)] : q.filter(([, n]) => n >= minima(id)).map(([i]) => idDi(i));
};
const comprese = (voci) => voci.flatMap((v) => (/^[ABC]+$/.test(v) ? catalogo.zone.filter((z) => v.includes(z.comune)).map((z) => z.id) : [v]));
function nelTesto(testo) {
  const nominati = telling(resolveGeography(testo).map(({ id }) => {
    const voci = zoneDi(id), town = typeof analisi.luoghi[id] === "string" ? analisi.luoghi[id] : undefined;
    return { id, voci, zones: comprese(voci), town };
  }));
  // In un’etichetta il comune fa da indirizzo: «contrada Rotoli, ambito di Nicastro» è Rotoli.
  const trovati = nominati.some((l) => !l.town) ? nominati.filter((l) => !l.town) : nominati;
  // Una via nota solo dai civici può essere altrove: vale se non c’è di meglio.
  const sicuri = trovati.filter(({ id }) => !(luoghi[id]?.m === "via" && luoghi[id].p));
  const usati = sicuri.length ? sicuri : trovati;
  // Un luogo preciso dice in quale tratto della via.
  return [...new Set(usati.filter(({ zones }) => zones.length === 1 || !usati.some((u) => u.zones.length === 1 && zones.includes(u.zones[0]))).flatMap(({ voci }) => voci))];
}
/** Un punto rappresentativo serve a mettere un segno: l’area della proposta è quella che la fonte nomina. */
function zoneDellaProposta(label, points) {
  const zone = (scelti) => [...new Set(scelti.flatMap((p) => inPunto(p.latitude, p.longitude) ?? []))];
  const precisi = points.filter((p) => p.precision !== "area_centroid");
  if (points.length && precisi.length === points.length) return zone(points);
  const nominate = nelTesto(label), dentro = zone(precisi);
  // Un punto dentro Nicastro dice più di «Nicastro».
  const altre = nominate.filter((v) => !(/^[ABC]+$/.test(v) && comprese([v]).some((z) => dentro.includes(z))));
  return nominate.length ? [...new Set([...dentro, ...altre])] : zone(points);
}
/** Il vecchio comune con il nome che scrivono le fonti. */
const comuneNominato = (testo) => resolveGeography(testo).map(({ id }) => oldTown(id)).find(Boolean);
const leggera = {
  nomi: Object.fromEntries(catalogo.zone.map((z) => [z.id, z.nome])),
  comuni: Object.fromEntries(Object.entries(catalogo.comuni).map(([c, nome]) => [c, { nome, zone: comprese([c]) }])),
  // Una via può stare in più zone, dalla più grande. «A Nicastro» è la lettera del vecchio comune.
  cronaca: senzaVuoti(diCronaca.map(([luogo, id]) => [luogo, zoneDi(id)])),
  eventi: Object.fromEntries(Object.entries(web("src/data/vivere.json").places).flatMap(([id, { point, precision, area: dove }]) => {
    // Un punto indicativo non corregge la zona scritta dalla fonte.
    const scritta = ["strada", "zona"].includes(precision) && catalogo.zone.find((z) => z.nome === dove)?.id;
    const z = scritta || (point ? inPunto(...point) : comuneNominato(dove));
    return z ? [[id, z]] : [];
  })),
  punti: Object.fromEntries(Object.entries(PROPOSAL_GEOGRAPHY).flatMap(([id, { points }]) =>
    points.flatMap((p) => { const z = inPunto(p.latitude, p.longitude); return z ? [[id + "/" + p.id, z]] : []; }))),
  // Prima i punti verificati. Senza, o se il punto rappresenta un’area, i luoghi che la fonte nomina e che il repertorio conosce.
  proposte: senzaVuoti(Object.entries(PROPOSAL_GEOGRAPHY).map(([id, { scope, label, points }]) => [id,
    scope === "citywide" ? [] : zoneDellaProposta(label, points)])),
};

/** Il repertorio dei luoghi è TypeScript con import senza estensione. */
async function repertorio() {
  const { registerHooks } = await import("node:module");
  // Con tsx l’estensione è già risolta. Con il solo Node la si aggiunge qui.
  registerHooks?.({
    resolve(specifier, context, next) {
      if (/^\.{1,2}\//.test(specifier) && !/\.[cm]?[jt]s$|\.json$/.test(specifier))
        specifier += ".ts";
      return next(specifier, context);
    },
  });
  const base = "../lib/civic-atlas/src/";
  const { geoEntity, registeredPlaces, resolveGeography } = await import(base + "geography.ts");
  const { withGeoFrame } = await import(base + "geo-frames.ts");
  return {
    registeredPlaces, resolveGeography,
    geoEntity: (id) => {
      const p = geoEntity(id);
      return p && withGeoFrame(p);
    },
  };
}

const uscite = {
  [join(app, "public/data/atlante/carta.json")]: carta,
  [join(app, "public/data/atlante/luoghi.json")]: registro,
  [join(app, "public/data/atlante/zone.json")]: analisi,
  [join(app, "public/data/atlante/zone-di-analisi.geojson")]: scaricabile,
  [join(app, "public/data/atlante/zone-sezioni.csv")]: tabella,
  [join(app, "src/data/zoneLuoghi.json")]: JSON.stringify(leggera, null, 1) + "\n",
};
let diversi = 0;
for (const [file, dati] of Object.entries(uscite)) {
  const corpo = typeof dati === "string" ? dati : JSON.stringify(dati) + "\n";
  const nome = file.slice(root.length + 1);
  if (process.argv.includes("--check")) {
    let prima = "";
    try { prima = readFileSync(file, "utf8"); } catch { /* ancora da creare */ }
    if (prima !== corpo) {
      console.error(nome + " non corrisponde ai dati. Esegui: node scripts/build-atlante.mjs");
      diversi++;
    }
  } else {
    writeFileSync(file, corpo);
    console.log(nome + ": " + Math.round(corpo.length / 1024) + " KB");
  }
}
const conta = {};
for (const { m, e } of Object.values(luoghi)) conta[m + (e ? " (dal contenitore)" : "")] = (conta[m + (e ? " (dal contenitore)" : "")] ?? 0) + 1;
console.log("Luoghi con una forma", conta);
console.log(`Vie: ${tracciati.size} con il tracciato, ${incerte.length} senza una posizione affidabile`);
if (diversi) process.exitCode = 1;
