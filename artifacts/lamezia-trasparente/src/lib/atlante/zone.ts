import { withPublicBasePath } from "@/lib/publicBasePath";
import { apri, type Fatto, type Maglia } from "./carta";
import { inMetri } from "./proiezione";
import { contiene, estensione, type Forma } from "./spalma";

/**
 * Il catalogo delle zone. Ogni zona è fatta di sezioni di censimento intere,
 * quindi i dati ISTAT si sommano senza stime. Atti e notizie si dividono fra
 * le zone in proporzione a quanto il loro luogo ci sta dentro.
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
type Quota = number | [zona: number, quota: number][];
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

/** Quanto di un luogo sta in ogni zona. La somma fa uno. */
export function quoteDi(luogo: string, z: Zone): readonly (readonly [zona: number, quota: number])[] {
  const q = Object.hasOwn(z.luoghi, luogo) ? z.luoghi[luogo] : undefined;
  return q === undefined ? [] : typeof q === "number" ? [[q, 1]] : q;
}
/** «A Nicastro» non dice in quale zona: dividerlo ne farebbe un fatto di tutte. */
const AMPIO = /^(catasto:[ABC]|quartiere:(nicastro|sambiase))$/;
/** Un fatto vale uno: si divide fra i suoi luoghi, e ogni luogo fra le sue zone. */
export function ripartisci(luoghi: readonly string[], z: Zone): Map<number, number> {
  const noti = luoghi.filter((id) => !AMPIO.test(id)).map((id) => quoteDi(id, z)).filter((q) => q.length);
  const parti = new Map<number, number>();
  for (const q of noti) for (const [i, n] of q) parti.set(i, (parti.get(i) ?? 0) + n / noti.length);
  return parti;
}
/** `luogo` è quello per cui il fatto riguarda la zona, non sempre il primo citato. */
export type FattoDiZona = Fatto & { luogo: string };
export type FattiDiZona = { propri: FattoDiZona[]; larghi: FattoDiZona[] };
/**
 * Una via che sfiora il confine non basta. Un atto su «Nicastro» vale per tutte
 * le sue zone, un episodio di cronaca noto solo «a Nicastro» per nessuna.
 */
const minima = (luogo: string) => (/^(anncsu|strada):/.test(luogo) ? 0.05 : luogo.startsWith("catasto:") ? 2 : 0);
/**
 * Che cosa riguarda una zona. Propri: il luogo ci sta almeno per metà.
 * Larghi: una via o un quartiere che attraversa più zone.
 */
export function fattiDi(id: string, fatti: readonly Fatto[], z: Zone): FattiDiZona {
  const i = z.zone.findIndex((zona) => zona.id === id);
  const esito: FattiDiZona = { propri: [], larghi: [] };
  for (const f of fatti) {
    let luogo = "", massima = 0;
    for (const l of f.luoghi) {
      const q = quoteDi(l, z).find(([k]) => k === i)?.[1] ?? 0;
      if (q > massima && q >= minima(l)) [luogo, massima] = [l, q];
    }
    if (luogo) (massima >= 0.5 ? esito.propri : esito.larghi).push({ ...f, luogo });
  }
  for (const elenco of [esito.propri, esito.larghi]) elenco.sort((a, b) => b.data.localeCompare(a.data));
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
