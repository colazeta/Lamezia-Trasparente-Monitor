import { withPublicBasePath } from "@/lib/publicBasePath";
import { estensione, type Forma, type Tracciato } from "./spalma";

/** Come è stata riconosciuta la posizione, dalla più precisa alla più larga. */
export type Metodo = "punto" | "via" | "confine" | "isolati" | "comune";
export type Luogo = { forma: Forma; metodo: Metodo };

export type Maglia = {
  nomi: string[];
  forme: Forma[];
  riquadri: [number, number, number, number][];
  valori: Record<string, (number | null)[]>;
};
export type Carta = {
  comune: Forma;
  zone: Maglia;
  sezioni: Maglia & { residenti: (number | null)[] };
  seggi: Maglia;
  luce: Maglia;
  tratti: { nome: string; incidenti: number; forma: Forma }[];
  piste: Tracciato[];
  /** x, y, lato del pixel in metri, anno. */
  termici: [number, number, number, number][];
  /** nome, x, y, passaggi in un giorno, fermata identificata. */
  fermate: [string, number, number, number, number][];
  luogo: (id: string) => Luogo | null;
};

type Poligoni = number[][][];
type Grezza = { nomi: string[]; forme: Poligoni[]; valori: Maglia["valori"] };
type FileCarta = Omit<Carta, "comune" | "zone" | "sezioni" | "seggi" | "luce" | "tratti" | "luogo"> & {
  comune: Poligoni;
  zone: Grezza;
  sezioni: Grezza & { id: string[]; localita: string[]; residenti: (number | null)[] };
  seggi: Grezza;
  luce: Grezza;
  tratti: { nome: string; incidenti: number; linee: number[][] }[];
};
type Voce = {
  m: Metodo;
  /** Sezioni ISTAT, fogli catastali, zona OMI. */
  s?: number[];
  f?: number[];
  z?: number;
  /** Punti o linee, con il raggio in metri. */
  p?: number[];
  l?: number[][];
  r?: number;
  /** Il luogo che lo contiene e di cui usa la forma. */
  e?: string;
};
type FileLuoghi = { fogli: Poligoni[]; luoghi: Record<string, Voce> };

/** Dagli scarti alle coordinate in metri. */
export function apri(scarti: readonly number[]): number[] {
  let x = 0, y = 0;
  return scarti.map((n, i) => (i % 2 ? (y += n) : (x += n)));
}
const poligoni = (g: Poligoni): Forma => ({ poligoni: g.map((anelli) => anelli.map(apri)) });
const unisci = (forme: Forma[]): Forma => ({ poligoni: forme.flatMap((f) => f.poligoni ?? []) });
function maglia({ nomi, forme, valori }: Grezza): Maglia {
  const lette = forme.map(poligoni);
  return { nomi, valori, forme: lette, riquadri: lette.map(estensione) };
}

export function componi(c: FileCarta, r: FileLuoghi): Carta {
  const comune = poligoni(c.comune);
  const sezioni = maglia(c.sezioni);
  const zone = maglia(c.zone);
  const indice = new Map(c.sezioni.id.map((id, i) => [id, i]));
  const fogli = new Map<number, Forma>();
  const foglio = (i: number) => {
    if (!fogli.has(i)) fogli.set(i, poligoni(r.fogli[i]));
    return fogli.get(i)!;
  };
  const noti = new Map<string, Luogo | null>();
  function risolvi(id: string): Luogo | null {
    if (id.startsWith("sez:")) {
      const i = indice.get(id.slice(4));
      return i === undefined ? null : { forma: sezioni.forme[i], metodo: "confine" };
    }
    const v = r.luoghi[id];
    if (!v) return null;
    if (v.e) {
      const sopra = luogo(v.e);
      return sopra && { ...sopra };
    }
    if (v.m === "comune") return { forma: comune, metodo: "comune" };
    if (v.p) return { forma: { punti: apri(v.p), raggio: v.r }, metodo: v.m };
    if (v.l) return { forma: { linee: v.l.map(apri), raggio: v.r }, metodo: v.m };
    const forme = [
      ...(v.s ?? []).map((i) => sezioni.forme[i]),
      ...(v.f ?? []).map(foglio),
      ...(v.z === undefined ? [] : [zone.forme[v.z]]),
    ];
    return { forma: forme.length === 1 ? forme[0] : unisci(forme), metodo: v.m };
  }
  function luogo(id: string): Luogo | null {
    if (!noti.has(id)) noti.set(id, risolvi(id));
    return noti.get(id)!;
  }
  return {
    comune, zone, luogo,
    sezioni: { ...sezioni, residenti: c.sezioni.residenti },
    seggi: maglia(c.seggi),
    luce: maglia(c.luce),
    tratti: c.tratti.map(({ nome, incidenti, linee }) => ({
      nome, incidenti, forma: { linee: linee.map(apri), raggio: 140 },
    })),
    piste: c.piste.map(apri),
    termici: c.termici,
    fermate: c.fermate,
  };
}

async function leggi<T>(file: string): Promise<T> {
  const risposta = await fetch(withPublicBasePath(`/data/${file}`));
  if (!risposta.ok) throw new Error(file);
  return (await risposta.json()) as T;
}

let attesa: Promise<Carta> | undefined;
/** Una lettura per visita. Se fallisce, la prossima richiesta riprova. */
export function leggiCarta(): Promise<Carta> {
  attesa ??= Promise.all([
    leggi<FileCarta>("atlante/carta.json"),
    leggi<FileLuoghi>("atlante/luoghi.json"),
  ]).then(([c, r]) => componi(c, r));
  attesa.catch(() => { attesa = undefined; });
  return attesa;
}

export type Fatto = { luoghi: string[]; tipo: string; titolo: string; data: string; href: string };
type Riga = [luoghi: string[], tipo: string, titolo: string, data: string, href: string];
export type Fatti = {
  esaminati: number;
  nomi: Record<string, string>;
  atti: Fatto[];
  incidenti: Fatto[];
};
const fatto = ([luoghi, tipo, titolo, data, href]: Riga): Fatto => ({ luoghi, tipo, titolo, data, href });
let attesaFatti: Promise<Fatti> | undefined;
export function leggiFatti(): Promise<Fatti> {
  attesaFatti ??= leggi<Omit<Fatti, "atti" | "incidenti"> & { atti: Riga[]; incidenti: Riga[] }>(
    "atlante-civico.fatti.json",
  ).then((f) => ({ ...f, atti: f.atti.map(fatto), incidenti: f.incidenti.map(fatto) }));
  attesaFatti.catch(() => { attesaFatti = undefined; });
  return attesaFatti;
}
let attesaCronaca: Promise<{ nomi: Record<string, string>; tutti: Fatto[]; ipotesi: Fatto[] }> | undefined;
/** Le schede restano quelle di Cronache: qui si leggono e basta. */
export function leggiCronaca() {
  attesaCronaca ??= Promise.all([
    import("@/lib/cronaca"),
    import("@/data/cronacaIpotesi.json"),
  ]).then(([{ archivio }, { default: ipotesi }]) => {
    if (!archivio) throw new Error("cronaca");
    const tutti = archivio.map((e) => ({
      id: e.event_id,
      fatto: {
        luoghi: [e.luogo.livello === "Comune" ? "comune" : e.luogo.id],
        tipo: "cronaca",
        titolo: e.title,
        data: e.temporal.start,
        href: "/cronaca/#fatto-" + e.event_id,
      },
    }));
    return {
      nomi: Object.fromEntries(archivio.map((e) => [e.luogo.livello === "Comune" ? "comune" : e.luogo.id, e.luogo.nome])),
      tutti: tutti.map((t) => t.fatto),
      ipotesi: tutti.filter((t) => Object.hasOwn(ipotesi, t.id)).map((t) => t.fatto),
    };
  });
  attesaCronaca.catch(() => { attesaCronaca = undefined; });
  return attesaCronaca;
}
