import { withPublicBasePath } from "@/lib/publicBasePath";
import { apri, type Fatto, type Maglia } from "./carta";
import { inMetri } from "./proiezione";
import { telling } from "../../../../../lib/civic-atlas/src/old-towns";
import { minima } from "./regole";
import { contiene, estensione, type Forma } from "./spalma";

/**
 * Il catalogo delle zone. Ogni zona è fatta di sezioni di censimento intere,
 * quindi i dati ISTAT si sommano senza stime. Atti e notizie si dividono fra
 * le zone in proporzione a quanto il loro luogo ci sta dentro. Se la fonte dice
 * solo il vecchio comune, fra le sue zone in proporzione ai residenti.
 *
 * Fonte: data/processed/territorio/zone_analisi_lamezia.json
 * Metodo: docs/geo/zone-di-analisi.md
 */
export type Comune = "A" | "B" | "C";
export type DatiZona = {
  residenti: number;
  residenti2021: number;
  giovani: number;
  anziani: number;
  stranieri: number;
  famiglie: number;
  case: number;
  auto: number;
  /** Chi ha almeno nove anni: il denominatore dei titoli di studio. */
  dai9: number;
  laureati: number;
  occupati: number;
};
/**
 * Ciò che la fonte misura con tessere sue, riportato sulla zona. I prezzi
 * pesano sulle case, autobus e bici sui residenti, la luce sulla superficie.
 */
export type Letture = {
  /** Media, minimo e massimo fra le zone OMI che contano almeno il 10% delle case. */
  vendita: [number, number, number] | null;
  affitto: [number, number, number] | null;
  luce: number;
  bici: number | null;
  autobus: number | null;
  /** Incidenti con lesioni in tre anni e chilometri osservati. */
  strade: [incidenti: number, km: number] | null;
};
export type Zona = {
  id: string;
  nome: string;
  comune: Comune;
  tipo: "citta" | "frazioni" | "servizi";
  dove: string;
  /** Da dove viene il nome. «riferimento» vuol dire che non ce n’è uno attestato. */
  nomeDa: string;
  fonti: string[];
  /** Quota nel comune storico indicato, solo quando la zona sta a cavallo. */
  parte?: number;
  sezioni: number;
  km2: number;
  vicine: string[];
  /** Il punto più interno, in metri: lì sta il nome sulla mappa. */
  centro: [x: number, y: number];
  dati: DatiZona;
  letture: Letture;
  forma: Forma;
};
/** Una zona, più zone con la quota, o le lettere del vecchio comune quando non si sa altro. */
type Quota = number | string | [zona: number, quota: number][];
export type Zone = {
  edizione: string;
  data: string;
  comuni: Record<Comune, string>;
  origini: Record<string, string>;
  fonti: Record<string, { titolo: string; url: string }>;
  citta: DatiZona;
  zone: Zona[];
  /** Chi non compare riguarda tutto il comune, o non ha un perimetro. */
  luoghi: Record<string, Quota>;
};
type FileZone = Omit<Zone, "zone"> & { zone: (Omit<Zona, "forma"> & { forma: number[][][] })[] };

export function componiZone(f: FileZone): Zone {
  return { ...f, zone: f.zone.map((z) => ({ ...z, forma: { poligoni: z.forma.map((anelli) => anelli.map(apri)) } })) };
}
let attesa: Promise<Zone> | undefined;
export function leggiZone(): Promise<Zone> {
  attesa ??= fetch(withPublicBasePath("/data/atlante/zone.json")).then(async (r) => {
    if (!r.ok) throw new Error("zone");
    return componiZone((await r.json()) as FileZone);
  });
  attesa.catch(() => { attesa = undefined; });
  return attesa;
}

/** Sotto questa soglia poche famiglie spostano una percentuale. */
export const MINIMO = 300;
const quota = (n: number, su: number, z: DatiZona) => (z.residenti >= MINIMO && su > 0 ? (100 * n) / su : null);
/** Gli stessi rapporti dell’Atlante per sezione, calcolati sulle somme. */
export const RAPPORTI: Record<string, (d: DatiZona, km2: number) => number | null> = {
  residenti: (d, km2) => d.residenti / km2,
  variazione: (d) => quota(d.residenti - d.residenti2021, d.residenti2021, d),
  anziani: (d) => quota(d.anziani, d.residenti, d),
  giovani: (d) => quota(d.giovani, d.residenti, d),
  stranieri: (d) => quota(d.stranieri, d.residenti, d),
  laureati: (d) => quota(d.laureati, d.dai9, d),
  occupati: (d) => quota(d.occupati, d.residenti, d),
  auto: (d) => quota(d.auto, d.residenti, d),
  case: (d) => quota(d.case, d.famiglie, d),
};

type Media = "vendita" | "affitto" | "autobus" | "bici";
/** Il valore di una zona e quello della città: i prezzi pesano sulle case, il resto su chi ci abita. */
export const valoreDi = ({ letture }: Zona, campo: Media) => {
  const v = letture[campo];
  return Array.isArray(v) ? v[0] : v;
};
export function mediaCitta({ zone }: Zone, campo: Media): number | null {
  const peso = (z: Zona) => (campo === "vendita" || campo === "affitto" ? z.dati.case : z.dati.residenti);
  const note = zone.flatMap((z) => { const v = valoreDi(z, campo); return v === null ? [] : [[v, peso(z)]]; });
  const totale = note.reduce((n, [, p]) => n + p, 0);
  return totale ? note.reduce((n, [v, p]) => n + v * p, 0) / totale : null;
}

/** Quanto di un luogo sta in ogni zona. La somma fa uno. */
type Quote = readonly (readonly [zona: number, quota: number])[];
const trova = (luogo: string, z: Zone) => (Object.hasOwn(z.luoghi, luogo) ? z.luoghi[luogo] : undefined);
/** Il vecchio comune, se del luogo non si sa altro. */
export function soloComune(luogo: string, z: Zone): string | undefined {
  const q = trova(luogo, z);
  return typeof q === "string" ? q : undefined;
}
export function quoteDi(luogo: string, z: Zone): Quote {
  const q = trova(luogo, z);
  if (typeof q !== "string") return q === undefined ? [] : typeof q === "number" ? [[q, 1]] : q;
  const comprese = z.zone.flatMap((zona, i) => (q.includes(zona.comune) ? [[i, zona.dati.residenti] as const] : []));
  const residenti = comprese.reduce((n, [, r]) => n + r, 0);
  return comprese.map(([i, r]) => [i, r / residenti] as const);
}
/** Le zone di un luogo, senza quelle che sfiora. «A Nicastro» le ha tutte. */
export function zoneDelLuogo(luogo: string, z: Zone): Quote {
  if (soloComune(luogo, z)) return quoteDi(luogo, z);
  const q = quoteDi(luogo, z).filter(([, n]) => n >= minima(luogo));
  const totale = q.reduce((t, [, n]) => t + n, 0);
  return q.map(([i, n]) => [i, n / totale] as const);
}
/** I luoghi di un fatto che dicono dove. «Via Piave, Nicastro» è via Piave. */
const significativi = (luoghi: readonly string[], z: Zone) =>
  telling(luoghi.map((id) => {
    const quote = zoneDelLuogo(id, z);
    return { id, quote, zones: quote.map(([i]) => i), town: soloComune(id, z) };
  }));
/** Un fatto vale uno: si divide fra i suoi luoghi, e ogni luogo fra le sue zone. `comune` se la fonte non dice altro. */
export function ripartisci(luoghi: readonly string[], z: Zone): { parti: Map<number, number>; comune: string } {
  const noti = significativi(luoghi, z), parti = new Map<number, number>();
  for (const { quote } of noti) for (const [i, n] of quote) parti.set(i, (parti.get(i) ?? 0) + n / noti.length);
  return { parti, comune: noti.every((l) => l.town) ? noti.map((l) => l.town).join("") : "" };
}
/** `luogo` è quello per cui il fatto riguarda la zona, non sempre il primo citato. */
export type FattoDiZona = Fatto & { luogo: string };
export type FattiDiZona = { propri: FattoDiZona[]; larghi: FattoDiZona[]; delComune: FattoDiZona[] };
/**
 * Che cosa riguarda una zona. Propri: il luogo ci sta almeno per metà.
 * Larghi: una via o un quartiere che attraversa più zone. Del comune: la fonte
 * dice solo il vecchio comune, e questa è una delle sue zone.
 */
export function fattiDi(id: string, fatti: readonly Fatto[], z: Zone): FattiDiZona {
  const i = z.zone.findIndex((zona) => zona.id === id);
  const esito: FattiDiZona = { propri: [], larghi: [], delComune: [] };
  for (const f of fatti) {
    let luogo = "", massima = 0;
    const noti = significativi(f.luoghi, z), del = noti.find((l) => l.town && l.zones.includes(i));
    for (const { id: l, town } of noti) {
      const q = town ? 0 : quoteDi(l, z).find(([k]) => k === i)?.[1] ?? 0;
      if (q > massima && q >= minima(l)) [luogo, massima] = [l, q];
    }
    if (luogo) (massima >= 0.5 ? esito.propri : esito.larghi).push({ ...f, luogo });
    else if (del) esito.delComune.push({ ...f, luogo: del.id });
  }
  for (const elenco of Object.values(esito)) elenco.sort((a, b) => b.data.localeCompare(a.data));
  return esito;
}
export function zonaIn(punto: readonly [lat: number, lon: number], z: Zone): Zona | undefined {
  const [x, y] = inMetri(punto[0], punto[1]);
  return z.zone.find((q) => contiene(q.forma, x, y));
}
export type Nome = { nome: string; punto: readonly [number, number]; largo: number };
/** I nomi delle zone, dalle più popolate: se due si coprono resta la prima. */
export const nomiDi = (z: Zone): Nome[] => [...z.zone].sort((a, b) => b.dati.residenti - a.dati.residenti)
  .map(({ nome, centro, forma }) => {
    const [x0, , x1] = estensione(forma);
    return { nome, punto: centro, largo: x1 - x0 };
  });
export function comeMaglia(z: Zone, valori: Maglia["valori"]): Maglia {
  return { nomi: z.zone.map((q) => q.nome), forme: z.zone.map((q) => q.forma), riquadri: z.zone.map((q) => estensione(q.forma)), valori };
}
