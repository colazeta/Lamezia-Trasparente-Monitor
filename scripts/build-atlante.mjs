// Costruisce le carte dell’Atlante unico dai dati già pubblicati nel progetto.
// Non aggiunge fonti e non interroga servizi. Uso: node scripts/build-atlante.mjs [--check]
//
// carta.json   confini, zone e valori delle statistiche
// luoghi.json  la forma di ogni luogo del repertorio territoriale
// zone.json    il catalogo delle zone, con i dati sommati e la quota di ogni luogo
// zone-di-analisi.geojson, zone-sezioni.csv  il catalogo da scaricare
// src/data/zone{,-forme,-luoghi}.json  nomi, sezioni e contorni per le altre pagine
//
// Metodo, fonti e limiti: docs/geo/atlante-unico.md e docs/geo/zone-di-analisi.md
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
import { inGradi, inMetri } from "../artifacts/lamezia-trasparente/src/lib/atlante/proiezione.ts";
import { copri } from "../artifacts/lamezia-trasparente/src/lib/atlante/spalma.ts";
import { oldTown } from "../lib/civic-atlas/src/old-towns.ts";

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
const casa = web("src/data/casa/geo.json");
const mercato = web("src/data/casa/market.json");
const zone = Object.entries(casa.shapes[SEMESTRE]).map(([codice, forma]) => {
  const geometria = {
    type: "MultiPolygon",
    coordinates: casa.geometries[forma].map((anelli) => anelli.map(decodifica)),
  };
  // Una zona può avere un perimetro e nessuna quotazione nel semestre.
  return { codice, geometria };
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
    // Il nome viene dalle zone del catalogo, più sotto.
    nomi: zone.map((z) => z.codice),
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
const { geoEntity, registeredPlaces } = await repertorio();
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
for (const [, id, area] of testo("artifacts/lamezia-trasparente/src/lib/cronacaLuoghi.ts")
  .matchAll(/\{ id: "([^"]+)"(?:[^\n]*area: "([^"]+)")?/g)) {
  const usata = area ?? id;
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
/** Quota di un luogo in ogni zona. Un punto sta in una zona sola, una via si divide fra i suoi civici, un’area per superficie. */
function quote(l) {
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
// ── Le statistiche che non si sommano, portate alle zone ───────────────────
// Ogni cella di 20 m prende il valore della sua tessera e pesa quanto chi ci
// vive o le case che ci stanno. Senza almeno metà del peso la zona resta vuota.
const cellePer = censimento.map((f) => copri(inForma(f.geometry), MAGLIA));
const peso = { residenti: new Float32Array(suolo.length), case: new Float32Array(suolo.length), area: new Float32Array(suolo.length).fill(1) };
censimento.forEach(({ properties: { indicators_istat_2023: d } }, i) => {
  for (const k of cellePer[i]) {
    peso.residenti[k] = (d?.popolazione_totale ?? 0) / cellePer[i].length;
    peso.case[k] = (d?.abitazioni_totali ?? 0) / cellePer[i].length;
  }
});
/** Media pesata per zona e per la città. Le ultime tessere vincono sulle celle di confine. */
function media(forme, valori, chi, cifre = 1) {
  const valore = new Float32Array(suolo.length).fill(NaN);
  forme.forEach((g, i) => { if (valori[i] != null) for (const k of copri(inForma(g), MAGLIA)) valore[k] = valori[i]; });
  const somma = catalogo.zone.map(() => 0), noto = catalogo.zone.map(() => 0), tutto = catalogo.zone.map(() => 0);
  suolo.forEach((z, k) => {
    if (z < 0) return;
    const p = peso[chi][k];
    tutto[z] += p;
    if (!Number.isNaN(valore[k])) { somma[z] += p * valore[k]; noto[z] += p; }
  });
  const totale = noto.reduce((a, b) => a + b, 0);
  return {
    citta: tondo(somma.reduce((a, b) => a + b, 0) / totale, cifre),
    zone: somma.map((s, z) => (noto[z] > 0 && noto[z] >= tutto[z] / 2 ? tondo(s / noto[z], cifre) : null)),
  };
}
/** Quanta parte dei residenti di ogni seggio sta in ogni zona. */
const quoteSeggi = seggi.map(({ geometry }) => {
  const n = catalogo.zone.map(() => 0);
  for (const k of copri(inForma(geometry), MAGLIA)) if (suolo[k] >= 0) n[suolo[k]] += peso.residenti[k];
  const totale = n.reduce((a, b) => a + b, 0);
  return n.map((q) => (totale ? q / totale : 0));
});
const residentiDi = catalogo.zone.map((z) => perZona[catalogo.zone.indexOf(z)].reduce((n, f) => n + (f.properties.indicators_istat_2023?.popolazione_totale ?? 0), 0));
const quoteOmi = zone.map(({ geometria }) => {
  const n = catalogo.zone.map(() => 0);
  for (const k of copri(inForma(geometria), MAGLIA)) if (suolo[k] >= 0) n[suolo[k]] += peso.case[k];
  const totale = n.reduce((a, b) => a + b, 0);
  return n.map((q) => (totale ? q / totale : 0));
});
const principali = (quote) => {
  const ordine = quote.map((q, z) => [z, q]).filter(([, q]) => q > 0).sort((a, b) => b[1] - a[1]);
  const forti = ordine.filter(([, q]) => q >= 0.25);
  return (forti.length ? forti : ordine.slice(0, 1)).map(([z]) => z);
};
carta.zone.nomi = zone.map(({ codice }, i) =>
  codice === "R2" ? "Zona rurale (R2)" : principali(quoteOmi[i]).map((z) => catalogo.zone[z].nome).join(", ") + ` (${codice})`);
const parti = (q) => (q == null || typeof q === "string" ? [] : typeof q === "number" ? [[q, 1]] : q);
/** Almeno un quarto del luogo, e insieme la metà. Nicastro intera sta in troppe zone: non ne prende nessuna. */
const inTesta = (q) => {
  const z = parti(q).filter(([, n]) => n >= 0.25).sort((a, b) => b[1] - a[1]);
  return z.reduce((s, [, n]) => s + n, 0) >= 0.5 ? z.map(([k]) => k) : [];
};
/** Un foglio sta sempre da qualche parte: se nessuna arriva a un quarto vale la prima. */
const delFoglio = (q) => { const z = inTesta(q); return z.length ? z : parti(q).sort((a, b) => b[1] - a[1]).slice(0, 1).map(([k]) => k); };
const caseOmi = zone.map(({ geometria }) => copri(inForma(geometria), MAGLIA).reduce((n, k) => n + (suolo[k] >= 0 ? peso.case[k] : 0), 0));
/** I voti si dividono come i residenti, poi si rifà la percentuale. */
function quotaVoto(sopra, sotto) {
  const somme = (campo) => catalogo.zone.map((_, z) => seggi.reduce((n, s, i) => n + quoteSeggi[i][z] * s.properties[campo], 0));
  const a = somme(sopra), b = somme(sotto), t = (v) => v.reduce((x, y) => x + y, 0);
  return { citta: tondo((100 * t(a)) / t(b)), zone: a.map((n, z) => (residentiDi[z] >= 300 && b[z] ? tondo((100 * n) / b[z]) : null)) };
}
/** I passaggi delle fermate entro 400 m, visti da chi abita. */
function vicinoACasa() {
  const n = new Float32Array(suolo.length), raggio = Math.ceil(400 / MAGLIA.passo);
  for (const [, x, y, quanti] of fermate) {
    const c = Math.floor(x / MAGLIA.passo), r = Math.floor(y / MAGLIA.passo);
    for (let i = -raggio; i <= raggio; i++) for (let j = -raggio; j <= raggio; j++)
      if (Math.hypot(i, j) * MAGLIA.passo <= 400) n[(r + i) * MAGLIA.colonne + c + j] += quanti;
  }
  const somma = catalogo.zone.map(() => 0), chi = catalogo.zone.map(() => 0);
  suolo.forEach((z, k) => { if (z >= 0) { somma[z] += n[k] * peso.residenti[k]; chi[z] += peso.residenti[k]; } });
  const t = (v) => v.reduce((a, b) => a + b, 0);
  return { citta: tondo(t(somma) / t(chi)), zone: somma.map((s, z) => (chi[z] ? tondo(s / chi[z]) : null)) };
}
/** Gli incidenti di un chilometro si dividono per la lunghezza che sta in ogni zona. */
function lungoLeStrade() {
  const n = catalogo.zone.map(() => 0), passa = catalogo.zone.map(() => 0);
  for (const { incidenti, linee } of tratti) {
    const q = quote({ m: "via", l: linee });
    for (const [z, parte] of typeof q === "number" ? [[q, 1]] : q ?? []) { n[z] += parte * incidenti; passa[z] += parte; }
  }
  return { citta: tratti.reduce((s, t) => s + t.incidenti, 0), zone: n.map((v, z) => (passa[z] >= 0.2 ? tondo(v, 0) : null)) };
}
const segnali = catalogo.zone.map(() => 0);
for (const [x, y] of termici) { const z = suolo[cellaDi(x, y)]; if (z >= 0) segnali[z]++; }
const valoriDiZona = {
  vendita: media(zone.map((z) => z.geometria), carta.zone.valori.vendita, "case", 0),
  affitto: media(zone.map((z) => z.geometria), carta.zone.valori.affitto, "case", 2),
  luce: media(luce.map((c) => c.geometry), luce.map((c) => c.radianza), "area"),
  bici: media(censimento.map((f) => f.geometry), sezioni.map((s) => s.valori.bici), "residenti"),
  autobus: vicinoACasa(), strade: lungoLeStrade(),
  termici: { citta: tondo(termici.length / kmDiZona.reduce((a, b) => a + b, 0)), zone: segnali.map((n, z) => tondo(n / kmDiZona[z])) },
  affluenza: quotaVoto("votanti1", "elettori"), ballottaggio: quotaVoto("votanti2", "elettori"),
  murone1: quotaVoto("murone1", "validi1"), lomoro1: quotaVoto("lomoro1", "validi1"), bevilacqua1: quotaVoto("bevila1", "validi1"),
  murone2: quotaVoto("murone2", "validi2"), lomoro2: quotaVoto("lomoro2", "validi2"),
};

/**
 * «A Nicastro» vale per tutte le zone di Nicastro: resta la lettera del vecchio
 * comune, le quote le fa la pagina sui residenti. Lo stesso per un teatro «a
 * Sambiase». Chi eredita la località ISTAT di Sant’Eufemia sta nel centro
 * abitato, e lì una zona c’è.
 */
const soloComune = (id, l) => oldTown(id) ?? (l.m === "isolati" && l.e ? oldTown(l.e) : undefined);
const analisi = {
  edizione: catalogo.edizione, data: catalogo.data, comuni: catalogo.comuni, tipi: catalogo.tipi,
  origini: catalogo.origineDelNome, fonti: catalogo.fonti,
  citta: datiDi(censimento), valori: valoriDiZona,
  zone: catalogo.zone.map((z, i) => ({
    id: z.id, nome: z.nome, comune: z.comune, tipo: z.tipo, dove: z.dove, nomeDa: z.nomeDa, fonti: z.fonti,
    ...(antico[i] < 0.95 ? { parte: tondo(antico[i], 2) } : {}),
    sezioni: z.sezioni.length, km2: tondo(kmDiZona[i], 2),
    vicine: [...contatti[i]].filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).map(([k]) => catalogo.zone[k].id),
    centro: interno(contorni[i]), dati: datiDi(perZona[i]), forma: poligoni(contorni[i], 8, 400),
  })),
  // Un numero è la zona, una lista è zona e quota, una lettera il vecchio comune. Chi manca riguarda tutta la città.
  luoghi: Object.fromEntries([
    ...Object.entries(registro.luoghi).filter(([id]) => !catalogo.luoghiSenzaPerimetro[id]).map(([id, l]) => [id, soloComune(id, l) ?? quote(l)]),
    // Senza un perimetro proprio, ma con una zona documentata.
    ...Object.entries(catalogo.luoghiSenzaPerimetro).map(([id, { zona }]) => {
      assert(!registro.luoghi[id] || oldTown(registro.luoghi[id].e), "Il luogo ha già un perimetro: " + id);
      return [id, catalogo.zone.findIndex((z) => z.id === zona)];
    }),
    ...sezioni.map((s) => ["sez:" + s.id, zonaDellaSezione.get(numeroDi(s.id))]),
    ...catasto.map((c, i) => ["foglio:" + c.id, quote({ m: "confine", f: [i] })]),
  ].filter(([, q]) => q !== null)),
};
/** Le zone di ogni luogo del repertorio, dalla prima. Sezioni e fogli stanno già in `zone.json`. */
const zoneDeiLuoghi = Object.fromEntries(Object.entries(analisi.luoghi)
  .filter(([id]) => !/^(sez|foglio):/.test(id))
  // Come luogo sulla mappa, la località di Sant’Eufemia sta tutta in una zona.
  .map(([id, q]) => [id, inTesta(typeof q === "string" && id.startsWith("loc:") ? quote(registro.luoghi[id]) : q)]).filter(([, z]) => z.length));
/** Il minimo che serve alle altre pagine: nomi, un punto interno, le sezioni e i contorni. */
const nomiDelleZone = {
  zone: catalogo.zone.map((z, i) => {
    const [x, y] = analisi.zone[i].centro, [lat, lon] = inGradi(x, y);
    // La zona OMI con più case di questa zona.
    const omi = zone[quoteOmi.map((q, k) => [q[i] * caseOmi[k], k]).sort((a, b) => b[0] - a[0])[0][1]].codice;
    return { id: z.id, nome: z.nome, tipo: z.tipo, residenti: residentiDi[i], km2: tondo(kmDiZona[i], 2), lat: tondo(lat, 5), lon: tondo(lon, 5), omi };
  }),
  // I tre comuni uniti nel 1968, con le loro zone, e i luoghi di cui si sa solo quello.
  comuni: Object.fromEntries(Object.entries(catalogo.comuni).map(([c, nome]) => [c, { nome, zone: catalogo.zone.flatMap((z, i) => (z.comune === c ? [i] : [])) }])),
  soloComune: Object.fromEntries(Object.entries(analisi.luoghi).filter(([, q]) => typeof q === "string")),
  sezioni: Object.fromEntries(sezioni.map((s) => [numeroDi(s.id), zonaDellaSezione.get(numeroDi(s.id))])),
  // Di un’area più grande o diversa: le zone con almeno un quarto di chi ci vive, dalla prima.
  seggi: Object.fromEntries(seggi.map((s, i) => [s.properties.sezione, principali(quoteSeggi[i])])),
  omi: Object.fromEntries(zone.map((z, i) => [z.codice, principali(quoteOmi[i])])),
  // Fogli e località ISTAT non contano chi ci vive: qui vale la superficie.
  fogli: Object.fromEntries(catasto.map((c, i) => [c.id, delFoglio(quote({ m: "confine", f: [i] }))])),
  localita: Object.fromEntries([...new Set(sezioni.map((s) => s.loc))].flatMap((loc) => {
    const l = registro.luoghi["loc:" + loc], q = l && quote(l);
    // Nicastro e Sambiase, per ISTAT, sono una località sola: sta in troppe zone.
    const z = inTesta(q);
    return z.length ? [[loc, z]] : [];
  })),
};
const formeDelleZone = analisi.zone.map((z) => z.forma);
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
  const { geoEntity, registeredPlaces } = await import(base + "geography.ts");
  const { withGeoFrame } = await import(base + "geo-frames.ts");
  return {
    registeredPlaces,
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
  [join(app, "src/data/zone.json")]: nomiDelleZone,
  [join(app, "src/data/zone-forme.json")]: formeDelleZone,
  [join(app, "src/data/zone-luoghi.json")]: zoneDeiLuoghi,
  [join(app, "public/data/atlante/zone-di-analisi.geojson")]: scaricabile,
  [join(app, "public/data/atlante/zone-sezioni.csv")]: tabella,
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
