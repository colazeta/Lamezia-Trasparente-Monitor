import { withPublicBasePath } from "@/lib/publicBasePath";
import { apri, type Fatto, type Maglia } from "./carta";
import { telling } from "../../../../../lib/civic-atlas/src/old-towns";
import { inMetri } from "./proiezione";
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
  /** Le statistiche che non si sommano, già portate alle zone: nello stesso ordine di `zone`. */
  valori: Record<string, {
    citta: number | null; zone: (number | null)[];
    /** Da quanti fatti, e su quanti chilometri, viene un valore. */
    basi?: { citta: [number, number]; zone: ([number, number] | null)[] };
  }>;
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

type Quote = readonly (readonly [zona: number, quota: number])[];
const trova = (luogo: string, z: Zone) => (Object.hasOwn(z.luoghi, luogo) ? z.luoghi[luogo] : undefined);
/** Il vecchio comune, se del luogo non si sa altro. */
const soloComune = (luogo: string, z: Zone): string | undefined => {
  const q = trova(luogo, z);
  return typeof q === "string" ? q : undefined;
};
/** Quanto di un luogo sta in ogni zona. La somma fa uno. «A Nicastro» le ha tutte, in base ai residenti. */
export function quoteDi(luogo: string, z: Zone): Quote {
  const q = trova(luogo, z);
  if (typeof q !== "string") return q === undefined ? [] : typeof q === "number" ? [[q, 1]] : q;
  const comprese = z.zone.flatMap((zona, i) => (q.includes(zona.comune) ? [[i, zona.dati.residenti] as const] : []));
  const residenti = comprese.reduce((n, [, r]) => n + r, 0);
  return comprese.map(([i, r]) => [i, r / residenti] as const);
}
/** I luoghi di un fatto che dicono dove. «Via Piave, Nicastro» è via Piave. */
const significativi = (luoghi: readonly string[], z: Zone) =>
  telling(luoghi.map((id) => {
    const quote = quoteDi(id, z);
    return { id, quote, zones: quote.map(([i]) => i), town: soloComune(id, z) };
  }));
/** Le zone di cui un luogo si può dire: almeno un quarto ciascuna e metà insieme, come nei filtri del sito. */
const inTesta = (quote: Quote) => {
  const q = quote.filter(([, n]) => n >= 0.25);
  return q.reduce((n, [, k]) => n + k, 0) >= 0.5 ? q.map(([i]) => i) : [];
};
/**
 * Un fatto vale uno: si divide fra i suoi luoghi, e ogni luogo fra le sue zone.
 * `sicure` sono le zone di un luogo preciso, `presunte` quelle che lo hanno solo
 * perché la fonte nomina il vecchio comune, `comune` le sue lettere quando la
 * fonte non nomina nient’altro.
 */
export function ripartisci(luoghi: readonly string[], z: Zone) {
  const noti = significativi(luoghi, z);
  const parti = new Map<number, number>(), sicure = new Set<number>(), presunte = new Set<number>();
  for (const { quote, town, zones } of noti) {
    for (const [i, n] of quote) parti.set(i, (parti.get(i) ?? 0) + n / noti.length);
    for (const i of town ? zones : inTesta(quote)) (town ? presunte : sicure).add(i);
  }
  return { parti, sicure, presunte, comune: noti.every((l) => l.town) ? noti.map((l) => l.town).join("") : "" };
}
/** `luogo` è quello per cui il fatto riguarda la zona, non sempre il primo citato. */
export type FattoDiZona = Fatto & { luogo: string };
export type FattiDiZona = { propri: FattoDiZona[]; larghi: FattoDiZona[]; delComune: FattoDiZona[] };
/** Una via che sfiora il confine non basta. */
const minima = (luogo: string) => (/^(anncsu|strada):/.test(luogo) ? 0.05 : 0);
/**
 * Che cosa riguarda una zona. Propri: il luogo ci sta almeno per metà.
 * Larghi: una via o un quartiere che attraversa più zone. Del comune: la fonte
 * dice solo il vecchio comune, e questa è una delle sue zone.
 */
export function fattiDi(id: string, fatti: readonly Fatto[], z: Zone): FattiDiZona {
  const i = z.zone.findIndex((zona) => zona.id === id);
  const esito: FattiDiZona = { propri: [], larghi: [], delComune: [] };
  for (const f of fatti) {
    const noti = significativi(f.luoghi, z), comune = noti.find((l) => l.town && l.zones.includes(i));
    let luogo = "", massima = 0;
    for (const { id: l, quote, town } of noti) {
      const q = town ? 0 : quote.find(([k]) => k === i)?.[1] ?? 0;
      if (q > massima && q >= minima(l)) [luogo, massima] = [l, q];
    }
    if (luogo) (massima >= 0.5 ? esito.propri : esito.larghi).push({ ...f, luogo });
    else if (comune) esito.delComune.push({ ...f, luogo: comune.id });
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
