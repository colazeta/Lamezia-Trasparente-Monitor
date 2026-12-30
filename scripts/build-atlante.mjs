// Costruisce le carte dell’Atlante unico dai dati già pubblicati nel progetto.
// Non aggiunge fonti e non interroga servizi. Uso: node scripts/build-atlante.mjs [--check]
//
// carta.json   confini, zone e valori delle statistiche
// luoghi.json  la forma di ogni luogo del repertorio territoriale
//
// Metodo, fonti e limiti: docs/geo/atlante-unico.md
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gunzipSync } from "node:zlib";
import { inMetri } from "../artifacts/lamezia-trasparente/src/lib/atlante/proiezione.ts";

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
// La zona rurale contiene le altre: si prova per ultima.
const inZona = (punto) =>
  zone.find((z) => z.codice !== "R2" && dentro(punto, z.geometria))?.nome ?? ZONE.R2;
const civili = mercato.raw[SEMESTRE]["Abitazioni civili|NORMALE"];
const economiche = mercato.raw[SEMESTRE]["Abitazioni di tipo economico|NORMALE"] ?? {};
const medio = (a, b) => (a && b ? tondo((a + b) / 2, 2) : null);

// ── Sezioni ISTAT ──────────────────────────────────────────────────────────
const censimento = read("data/processed/territorio/istat_sezioni_censimento_lamezia.geojson").features;
const accesso = new Map(web("public/ciclabilita/accesso.json").sections.map((s) => [s.id, s]));
const localita = web("src/data/atlas-places.json").places;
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
    nome: inZona([lon, lat]) + ", sez. " + Number(id.slice(6)),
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
  comune: poligoni(confine, 10),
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
const scartati = [];
// Strade e incroci già tracciati per gli incidenti riferiti dalla stampa.
const strade = new Map(web("src/components/atlas/roads/streets.json").map((s) => [s.place, s]));
const lungo = (s) => ({ l: s.lines.map((l) => codifica(semplifica(l.map(([lat, lon]) => inMetri(lat, lon)), 4))), r: CELLA });
const { geoEntity, registeredPlaces } = await repertorio();
const indice = new Map(sezioni.map((s, i) => [s.id, i]));
const perLocalita = (loc) => sezioni.flatMap((s, i) => (s.loc === loc ? [i] : []));
const abitato = perLocalita("07916010008");
const zona = (codice) => zone.findIndex((z) => z.codice === codice);
const regole = {
  "quartiere:nicastro": ["isolati", { s: abitato.filter((i) => comuneStorico(sezioni[i].punto) === "A") }],
  "quartiere:sambiase": ["isolati", { s: abitato.filter((i) => comuneStorico(sezioni[i].punto) === "B") }],
  "quartiere:bella": ["confine", { z: zona("C5") }],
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
    const via = civici.get(codice);
    const quadro = p?.bounds && lati(p.bounds);
    const tutte = [...(via?.celle.values() ?? [])];
    // Se nessun civico cade nell’inquadratura verificata della via, le coordinate
    // sono sbagliate. Un civico solo, a oltre un chilometro dagli altri, anche.
    const inVista = !quadro || tutte.some(([x, y]) =>
      Math.abs(x - quadro.x) <= quadro.l / 2 + 300 && Math.abs(y - quadro.y) <= quadro.h / 2 + 300);
    const celle = !inVista ? [] : tutte.length < 4 || /^(CONTRADA|LOCALITA)/.test(p.sourceLabel ?? "") ? tutte
      : tutte.filter((c) => tutte.some((d) => d !== c && Math.hypot(c[0] - d[0], c[1] - d[1]) <= 1000));
    if (celle.length < tutte.length) scartati.push(p.label);
    if (celle.length && (quadro || via.accessi > 1))
      return salva("via", {
        p: codifica(celle.sort((a, b) => a[0] - b[0] || a[1] - b[1])),
        // Una via corta occupa almeno il suo isolato.
        r: celle.length > 3 ? CELLA : 100,
      });
    if (!quadro || Math.max(quadro.l, quadro.h) > 1300) return null;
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
// Per le vie vale il tracciato OpenStreetMap: molti civici ANNCSU cadono altrove.
const plastico = JSON.parse(gunzipSync(readFileSync(join(app, "public/plastico/city.json.gz")))).features;
/** Il plastico è in EPSG:32633 meno (614038.72, 4314616.43), con il nord in basso. */
const dalPlastico = ([x, y]) => metri(daUtm([x + 4038.72, 4616.43 - y]));
for (const [, id, area] of testo("artifacts/lamezia-trasparente/src/lib/cronacaLuoghi.ts")
  .matchAll(/\{ id: "([^"]+)"(?:[^\n]*area: "([^"]+)")?/g)) {
  const usata = area ?? id;
  if (usata.startsWith("omi:")) {
    assert(zona(usata.slice(4)) >= 0, "Zona OMI sconosciuta: " + usata);
    luoghi[usata] = { m: "confine", z: zona(usata.slice(4)) };
  }
  if (usata.startsWith("strada:") && !luoghi[usata]) {
    // Una via è una linea, una piazza il suo contorno chiuso.
    const linee = plastico.filter(([tipo, , , nome]) => "rs".includes(tipo) && nome === usata.slice(7))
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
};
let diversi = 0;
for (const [file, dati] of Object.entries(uscite)) {
  const corpo = JSON.stringify(dati) + "\n";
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
console.log("Vie con civici scartati", scartati.length, scartati.slice(0, 8).join(", "));
if (diversi) process.exitCode = 1;
