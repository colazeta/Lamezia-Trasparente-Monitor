import {
  BookOpen, BusFront, CarFront, House, Map as MapIcon, MoonStar, Newspaper, Radar, Vote,
  type LucideIcon,
} from "lucide-react";
import { atlases } from "@/components/atlas/editions";
import type { Carta, Fatti, Fatto, FattiCronaca, Maglia, Metodo } from "./carta";
import { RAPPORTI, comeMaglia, nomiDi, ripartisci, type Nome, type Zona, type Zone } from "./zone";
import { concentrazione, contiene, estensione, spalma, superficie, type Forma, type Griglia } from "./spalma";

/**
 * Le statistiche dell’Atlante. L’unità è la zona del catalogo; la tessera della
 * fonte resta come dettaglio. Una entra solo se cambia da un posto all’altro e
 * se il valore si può confrontare: quote, densità, prezzi. Restano fuori i
 * conteggi per sezione, che dicono soprattutto quanto è grande la sezione, e
 * gli strati che segnalano soltanto l’esistenza di un confine.
 */
type Base = {
  id: string;
  /** Il nome breve, dentro il tema. */
  nome: string;
  titolo: string;
  unita: string;
  fonte: string;
  periodo: string;
  /** Il limite che cambia la lettura. Resta visibile. */
  limite?: string;
  cifre?: number;
  /** Limiti superiori delle classi. Senza, si ricavano dai valori. */
  soglie?: number[];
  /** La tessera della fonte, sul comando che la mostra al posto delle zone. */
  dettaglio?: string;
  /** Letta per zona: il limite che cambia, e come si passa dalla fonte alla zona. */
  zona?: { titolo?: string; unita?: string; limite?: string; come: string };
};
type DiMaglia = Base & {
  tipo: "maglia";
  maglia: "zone" | "sezioni" | "seggi" | "luce";
  campo: string;
  /** Come si chiamano le tessere, nel testo. */
  tessere: string;
  divergente?: boolean;
  /** Valori per km² di cui si conosce il totale. */
  concentrato?: string;
};
type DiFatti = Base & {
  tipo: "fatti";
  soglie: number[];
  /** Singolare e plurale. */
  fatti: [string, string];
  scegli: (dati: Dati) => {
    righe: Fatto[]; nomi: Record<string, string>; perimetri?: Record<string, string>; esaminati?: number;
  } | undefined;
};
type Speciale = Base & { tipo: "termici" | "fermate" | "tratti"; soglie: number[] };
export type Statistica = DiMaglia | DiFatti | Speciale;
export type Tema = {
  id: string;
  nome: string;
  Icon: LucideIcon;
  /** La scheda che approfondisce. */
  schede: { href: string; nome: string }[];
  statistiche: Statistica[];
};
export type Dati = {
  carta: Carta;
  fatti?: Fatti;
  cronaca?: Pick<FattiCronaca, "nomi" | "tutti" | "ipotesi"> & Partial<FattiCronaca>;
  zone?: Zone;
};

const pochi = "Le zone con meno di 300 residenti non hanno un valore.";
const somma = "Ogni zona somma le sue sezioni di censimento, senza stime.";
const omi = {
  limite: "Media delle zone OMI, pesata sulle case. Non è un prezzo di mercato.",
  come: "Ogni zona fa la media delle zone OMI che la toccano. Pesa di più quella con più case.",
};
const istat = "ISTAT, censimento permanente per sezioni";
const piccole = "Le sezioni con meno di 50 residenti non hanno un valore.";
const sezione = (
  campo: string, nome: string, titolo: string, unita: string, altro: Partial<DiMaglia> = {},
): DiMaglia => ({
  id: campo, nome, titolo, unita, campo, tipo: "maglia", maglia: "sezioni", tessere: "sezioni", dettaglio: "Sezioni",
  fonte: istat, periodo: "2023", limite: piccole, zona: { limite: pochi, come: somma }, ...altro,
});
const seggio = (campo: string, nome: string, titolo: string, periodo: string): DiMaglia => ({
  id: campo, nome, titolo, campo,
  unita: ["affluenza", "ballottaggio"].includes(campo) ? "% degli elettori" : "% dei voti validi", tipo: "maglia", maglia: "seggi", tessere: "sezioni",
  fonte: "Comune di Lamezia Terme", periodo, limite: "Confini delle sezioni stimati.",
});
const primo = "25–26 maggio 2025", secondo = "8–9 giugno 2025";
const luoghi = (uno: string) => ({
  come: `Ogni ${uno} vale uno. Se il luogo sta in più zone, si divide fra loro. Se la fonte dice solo Nicastro, Sambiase o Sant’Eufemia, si divide fra le zone comprese, in base ai residenti.`,
});
const atti = (id: string, nome: string, titolo: string, tipi?: string[]): DiFatti => ({
  id, nome, titolo, unita: "atti per km²", tipo: "fatti", fatti: ["atto", "atti"],
  soglie: [0.5, 1, 2, 4, 8], dettaglio: "Luoghi", zona: luoghi("atto"),
  fonte: "Albo Pretorio, sedute, ANAC, OpenCUP e proposte civiche", periodo: "2019–2026",
  limite: "Solo gli atti che nominano un luogo.",
  scegli: ({ fatti }) => fatti && {
    righe: tipi ? fatti.atti.filter((a) => tipi.includes(a.tipo)) : fatti.atti,
    nomi: fatti.nomi, esaminati: tipi ? undefined : fatti.esaminati,
  },
});
const episodi = (id: "ipotesi" | "tutti", nome: string, titolo: string): DiFatti => ({
  id: id === "ipotesi" ? "reati" : "cronaca", nome, titolo, unita: "episodi per km²", tipo: "fatti",
  fatti: ["episodio", "episodi"], soglie: [0.5, 1, 2, 4, 8], dettaglio: "Luoghi", zona: luoghi("episodio"),
  fonte: "Rassegna di Cronache", periodo: "dal 2025",
  limite: "Copertura della stampa. Non misura il rischio.",
  scegli: ({ cronaca }) => cronaca && { righe: cronaca[id], nomi: cronaca.nomi, perimetri: cronaca.perimetri },
});

export const TEMI: Tema[] = [
  {
    id: "territorio", nome: "Territorio", Icon: MapIcon,
    schede: [{ href: atlases.territory.href, nome: "Censimenti e sezioni" }],
    statistiche: [
      sezione("residenti", "Residenti", "Dove si vive più fitti", "residenti per km²", {
        cifre: 0, limite: undefined, concentrato: "dei residenti", zona: { come: somma },
      }),
      sezione("variazione", "Variazione", "Chi cresce e chi si svuota", "% in due anni", {
        periodo: "2021–2023", divergente: true, soglie: [-10, -3, 3, 10],
        limite: "Solo sezioni con almeno 50 residenti in entrambi gli anni.",
      }),
      sezione("anziani", "65 anni e più", "Dove vivono più anziani", "% dei residenti"),
      sezione("giovani", "Fino a 14 anni", "Dove vivono più bambini", "% dei residenti"),
      sezione("stranieri", "Stranieri", "Cittadinanza straniera", "% dei residenti"),
      sezione("laureati", "Studi terziari", "Laurea o altro titolo terziario", "% dai 9 anni in su"),
      sezione("occupati", "Occupati", "Chi lavora, dai 15 ai 64 anni", "ogni 100 residenti"),
      sezione("auto", "Automobili", "Quante auto per abitante", "ogni 100 residenti"),
    ],
  },
  {
    id: "abitare", nome: "Abitare", Icon: House,
    schede: [{ href: atlases.housing.href, nome: "Quotazioni, affitti e strade" }],
    statistiche: [
      {
        id: "vendita", nome: "Vendita", titolo: "Quanto costa comprare", unita: "€ al m²", cifre: 0,
        tipo: "maglia", maglia: "zone", campo: "vendita", tessere: "zone OMI", dettaglio: "Zone OMI", zona: omi,
        fonte: "Agenzia delle Entrate, OMI", periodo: "primo semestre 2026",
        limite: "Valore medio fra minimo e massimo della zona, non un prezzo di mercato.",
      },
      {
        id: "affitto", nome: "Affitto", titolo: "Quanto costa affittare", unita: "€ al m² al mese",
        tipo: "maglia", maglia: "zone", campo: "affitto", tessere: "zone OMI", dettaglio: "Zone OMI", zona: omi,
        fonte: "Agenzia delle Entrate, OMI", periodo: "primo semestre 2026",
        limite: "Valore medio fra minimo e massimo della zona, non un canone reale.",
      },
      sezione("case", "Case per famiglia", "Dove ci sono più case che famiglie", "case ogni 100 famiglie", { cifre: 0 }),
    ],
  },
  {
    id: "ambiente", nome: "Ambiente", Icon: Radar,
    schede: [{ href: atlases.environment.href, nome: "Osservatorio ambientale" }],
    statistiche: [{
      id: "termici", nome: "Segnali termici", titolo: "Dove il satellite ha visto calore",
      unita: "segnali per km²", tipo: "termici", soglie: [5, 10, 20, 40, 80],
      fonte: "NASA FIRMS, VIIRS su Suomi NPP e NOAA-20", periodo: "2012–2025",
      limite: "Un segnale termico non è sempre un incendio.",
      dettaglio: "Pixel", zona: { come: "Ogni segnale conta nella zona in cui cade il centro del pixel." },
    }],
  },
  {
    id: "muoversi", nome: "Muoversi", Icon: BusFront,
    schede: [
      { href: atlases.mobility.href, nome: "Linee e tempi di viaggio" },
      { href: atlases.bike.href, nome: "Lamezia ciclabile" },
    ],
    statistiche: [
      {
        id: "autobus", nome: "Autobus", titolo: "Quanti autobus passano vicino", tipo: "fermate",
        unita: "passaggi al giorno entro 400 m", soglie: [10, 25, 50, 100, 200],
        fonte: "Lamezia Multiservizi e OpenStreetMap", periodo: "feriale invernale",
        limite: "Molte fermate hanno una posizione indicativa. In linea d’aria.",
        dettaglio: "Fermate",
        zona: {
          limite: "Media per chi ci abita. Molte fermate hanno una posizione indicativa.",
          come: "Per ogni sezione si contano i passaggi entro 400 metri. La zona ne fa la media, pesata sui residenti.",
        },
      },
      sezione("bici", "Bicicletta", "Che cosa si raggiunge in 15 minuti", "servizi su 5", {
        cifre: 0, soglie: [0, 1, 2, 3, 4], fonte: "OpenStreetMap e ISTAT", periodo: "dicembre 2026",
        limite: "Stazione, scuola, ospedale, municipio e impianto sportivo. Tempi stimati.",
        zona: {
          limite: "Media per chi ci abita. Stazione, scuola, ospedale, municipio e impianto sportivo. Tempi stimati.",
          come: "La zona fa la media delle sue sezioni, pesata sui residenti.",
        },
      }),
    ],
  },
  {
    id: "incidenti", nome: "Incidenti", Icon: CarFront,
    schede: [{ href: atlases.roads.href, nome: "Sicurezza stradale" }],
    statistiche: [
      {
        id: "strade", nome: "Per chilometro", titolo: "Incidenti con lesioni, chilometro per chilometro",
        unita: "incidenti in tre anni", cifre: 0, tipo: "tratti", soglie: [0, 2, 5, 10, 15],
        fonte: "ACI–ISTAT", periodo: "2023–2025", limite: "Solo A2, SS 18 e SS 280.",
        dettaglio: "Chilometri",
        zona: {
          titolo: "Incidenti con lesioni per chilometro di strada", unita: "incidenti per chilometro in tre anni",
          come: "Incidenti e chilometri si dividono fra le zone che la strada attraversa. Serve almeno mezzo chilometro.",
        },
      },
      {
        id: "notizie", nome: "Dalla stampa", titolo: "Gli incidenti raccontati dai giornali",
        unita: "incidenti per km²", tipo: "fatti", fatti: ["incidente", "incidenti"], soglie: [0.5, 1, 2, 4, 8],
        fonte: "Il Lametino, LameziaTerme.it, City One", periodo: "2023–2026",
        limite: "Copertura parziale: la stampa privilegia i casi gravi.", dettaglio: "Luoghi", zona: luoghi("incidente"),
        scegli: ({ fatti }) => fatti && { righe: fatti.incidenti, nomi: fatti.nomi },
      },
    ],
  },
  {
    id: "illuminazione", nome: "Luce", Icon: MoonStar,
    schede: [{ href: atlases.night.href, nome: "Lamezia di notte" }],
    statistiche: [{
      id: "luce", nome: "Luce notturna", titolo: "Dove la notte è più chiara", unita: "nW/cm²/sr",
      tipo: "maglia", maglia: "luce", campo: "radianza", tessere: "celle",
      fonte: "EOG, VIIRS", periodo: "2023–2025",
      limite: "Il satellite vede anche luci private: non conta i lampioni.",
      dettaglio: "Celle", zona: { come: "La zona fa la media delle celle del satellite, pesata sulla superficie." },
    }],
  },
  {
    id: "atti", nome: "Atti e proposte", Icon: BookOpen,
    schede: [{ href: atlases.themes.href, nome: "Atti luogo per luogo" }],
    statistiche: [
      atti("atti", "Tutti", "Di quali luoghi si occupa il Comune"),
      atti("proposte", "Proposte", "Che cosa chiedono i cittadini", ["proposta", "segnalazione"]),
      atti("spesa", "Lavori e contratti", "Dove si spende", ["contratto", "determina", "progetto", "programma", "intervento"]),
      atti("sedute", "In Consiglio", "I luoghi discussi in aula", ["consiglio", "commissione", "delibera", "atto"]),
    ],
  },
  {
    id: "cronaca", nome: "Cronaca", Icon: Newspaper,
    schede: [{ href: "/cronaca", nome: "Cronache" }],
    statistiche: [
      episodi("ipotesi", "Ipotesi di reato", "Dove la cronaca racconta possibili reati"),
      episodi("tutti", "Tutta la cronaca", "I luoghi della cronaca"),
    ],
  },
  {
    id: "elezioni", nome: "Elezioni", Icon: Vote,
    schede: [{ href: atlases.elections.href, nome: "Voti e liste per sezione" }],
    statistiche: [
      seggio("affluenza", "Affluenza", "Chi è andato a votare", primo),
      seggio("ballottaggio", "Affluenza, ballottaggio", "Chi è tornato a votare", secondo),
      seggio("murone1", "Murone", "Mario Murone, primo turno", primo),
      seggio("lomoro1", "Lo Moro", "Doris Lo Moro, primo turno", primo),
      seggio("bevilacqua1", "Bevilacqua", "Gianpaolo Bevilacqua, primo turno", primo),
      seggio("murone2", "Murone, ballottaggio", "Mario Murone, ballottaggio", secondo),
      seggio("lomoro2", "Lo Moro, ballottaggio", "Doris Lo Moro, ballottaggio", secondo),
    ],
  },
];
export const STATISTICHE = TEMI.flatMap((t) => t.statistiche);
export const temaDi = (id: string) => TEMI.find((t) => t.statistiche.some((s) => s.id === id)) ?? TEMI[0];

// ── Classi e numeri ────────────────────────────────────────────────────────
export function numero(valore: number, cifre = 1) {
  return valore.toLocaleString("it-IT", { maximumFractionDigits: cifre, useGrouping: "always" }).replace("-", "−");
}
/** Sei classi con un numero simile di tessere e limiti facili da leggere. */
export function classi(valori: readonly (number | null)[]): number[] {
  const v = valori.filter((n): n is number => n !== null).sort((a, b) => a - b);
  if (!v.length) return [];
  const campo = v[v.length - 1] - v[0];
  const limiti = [1, 2, 3, 4, 5].map((i) => {
    const n = v[Math.floor((i * (v.length - 1)) / 6)];
    // Due cifre significative, o il centesimo del campo quando i valori sono vicini.
    const passo = 10 ** Math.min(
      Math.floor(Math.log10(Math.max(1e-9, Math.abs(n)))) - 1, Math.floor(Math.log10(campo || 1)) - 1);
    return Number((Math.round(n / passo) * passo).toPrecision(6));
  });
  return [...new Set(limiti)].filter((n) => n >= v[0] && n < v[v.length - 1]);
}
/** La prima classe che contiene il valore: il limite superiore è incluso. */
export function classeDi(valore: number, soglie: readonly number[]) {
  const i = soglie.findIndex((s) => valore <= s);
  return i < 0 ? soglie.length : i;
}

// ── Dal dato alla mappa ────────────────────────────────────────────────────
export type Riga = {
  chiave: string;
  nome: string;
  valore: number;
  testo: string;
  nota?: string;
  /** Di chi è il perimetro, quando va dichiarato. */
  perimetro?: string;
  /** La riga letta per intero, quando non basta valore e unità. */
  detto?: string;
  forma: Forma;
  /** La scheda della zona, quando la riga è una zona. */
  href?: string;
};
export type Disegno =
  | { tipo: "maglia"; maglia: Maglia; valori: (number | null)[] }
  | { tipo: "forme"; base: number; voci: { chiave: string; forma: Forma; valore: number }[] }
  | { tipo: "tratti"; tratti: { forma: Forma; valore: number }[] };
export type Quadro = {
  soglie: number[];
  /** Quante tessere in ogni classe, quando le tessere sono confrontabili. */
  conteggi?: number[];
  disegno: Disegno;
  righe: Riga[];
  frase: string;
  /** `grado` è la tinta, quando il nome non è uno di quelli noti. */
  posizioni?: { nome: string; n: number; grado?: string }[];
  /** I nomi delle zone, al posto di quelli del fondo. */
  nomi?: Nome[];
  /** I confini delle zone sopra una tessera diversa: l’unità resta riconoscibile. */
  confini?: Forma[];
  /** Una tinta per classe al posto della scala. Vuota, resta il fondo. */
  tinte?: string[];
};

/** Il quadrato del comune in celle di 100 m: basta per dire dove sta la metà. */
const GRIGLIA: Griglia = { x: 0, y: 0, passo: 100, colonne: 260, righe: 260 };
const percento = (q: number) => numero(q * 100, q < 0.1 ? 1 : 0) + "%";
const conta = (n: number, [uno, molti]: [string, string]) => `${numero(n, 0)} ${n === 1 ? uno : molti}`;
const area = (km2: number) => numero(km2, km2 < 1 ? 2 : km2 < 20 ? 1 : 0) + " km²";

function diMaglia(s: DiMaglia, carta: Carta): Quadro {
  const maglia = carta[s.maglia];
  const valori = maglia.valori[s.campo];
  const soglie = s.soglie ?? classi(valori);
  const conteggi = Array.from({ length: soglie.length + 1 }, () => 0);
  const righe = valori.flatMap((v, i): Riga[] => {
    if (v === null) return [];
    conteggi[classeDi(v, soglie)]++;
    return [{
      chiave: s.maglia + ":" + i, nome: maglia.nomi[i], valore: v,
      testo: numero(v, s.cifre), forma: maglia.forme[i],
    }];
  }).sort((a, b) => b.valore - a.valore || a.nome.localeCompare(b.nome, "it", { numeric: true }));
  let frase = "";
  if (s.concentrato) {
    const { residenti } = carta.sezioni;
    const q = concentrazione(maglia.forme.map((forma, i) => ({ quantita: residenti[i] ?? 0, km2: superficie(forma) })));
    if (q !== null) frase = `Metà ${s.concentrato} vive nel ${percento(q)} del territorio.`;
  } else if (righe.length > 3) {
    const a = righe[Math.floor(righe.length * 0.75)].valore, b = righe[Math.floor(righe.length * 0.25)].valore;
    const u = s.unita.startsWith("%") ? "%" : s.unita.startsWith("€") ? " €" : "";
    frase = a === b
      ? `Metà delle ${s.tessere} vale ${numero(a, s.cifre)}${u}.`
      : `Metà delle ${s.tessere} sta fra ${numero(a, s.cifre)} e ${numero(b, s.cifre)}${u}.`;
  }
  return { soglie, conteggi, disegno: { tipo: "maglia", maglia, valori }, righe, frase };
}

const GRADI: [string, Metodo[]][] = [
  ["Punto", ["punto"]], ["Via", ["via"]], ["Zona", ["confine", "isolati"]], ["Solo il comune", ["comune"]],
];
function diFatti(s: DiFatti, dati: Dati): Quadro | null {
  const scelti = s.scegli(dati);
  if (!scelti) return null;
  const { carta } = dati;
  const perLuogo = new Map<string, { n: number; peso: number }>();
  const metodi = new Map<Metodo, number>();
  let senza = 0;
  for (const { luoghi } of scelti.righe) {
    const noti = luoghi.filter((id) => carta.luogo(id));
    if (!noti.length) { senza++; continue; }
    // Un fatto con più luoghi si divide fra loro e continua a valere uno.
    for (const id of noti) {
      const v = perLuogo.get(id) ?? { n: 0, peso: 0 };
      v.n++;
      v.peso += 1 / noti.length;
      perLuogo.set(id, v);
      const { metodo } = carta.luogo(id)!;
      metodi.set(metodo, (metodi.get(metodo) ?? 0) + 1 / noti.length);
    }
  }
  let base = 0;
  const voci: { chiave: string; forma: Forma; valore: number }[] = [];
  const righe = [...perLuogo].map(([id, { n, peso }]): Riga => {
    const { forma, metodo } = carta.luogo(id)!;
    const km2 = superficie(forma);
    const valore = peso / km2;
    if (metodo === "comune") base += valore;
    else voci.push({ chiave: id, forma, valore });
    return {
      chiave: id, nome: metodo === "comune" ? "Tutto il comune" : (scelti.nomi[id] ?? id), valore: n, forma,
      testo: conta(n, s.fatti), nota: `su ${area(km2)}`, perimetro: scelti.perimetri?.[id],
    };
  }).sort((a, b) =>
    Number(a.chiave === "comune") - Number(b.chiave === "comune") ||
    b.valore - a.valore || a.nome.localeCompare(b.nome, "it", { numeric: true }));
  const totale = [...perLuogo.values()].reduce((t, v) => t + v.peso, 0);
  const pesi = [...perLuogo].map(([id, { peso }]) => ({ forma: carta.luogo(id)!.forma, peso }));
  const celle = spalma(pesi, GRIGLIA);
  const q = quotaDiTerritorio(celle, carta);
  const posizioni = [
    ...GRADI.map(([nome, m]) => ({ nome, n: Math.round(m.reduce((t, k) => t + (metodi.get(k) ?? 0), 0)) })),
    { nome: "Senza perimetro", n: senza },
  ].filter((p) => p.n > 0);
  const frase = (q === null ? "" : `Metà degli ${s.fatti[1]} sta nel ${percento(q)} del territorio.`)
    + (scelti.esaminati ? ` ${numero(totale + senza, 0)} su ${numero(scelti.esaminati, 0)} nominano un luogo.` : "");
  return {
    soglie: s.soglie, disegno: { tipo: "forme", base, voci }, righe, frase: frase.trim(), posizioni,
  };
}

let dentro: { carta: Carta; celle: Float32Array } | undefined;
function quotaDiTerritorio(densita: Float32Array, carta: Carta) {
  if (dentro?.carta !== carta) dentro = { carta, celle: spalma([{ forma: carta.comune, peso: 1 }], GRIGLIA) };
  const km2 = (GRIGLIA.passo / 1000) ** 2;
  const tessere: { quantita: number; km2: number }[] = [];
  densita.forEach((d, i) => {
    if (dentro!.celle[i] || d) tessere.push({ quantita: d * km2, km2 });
  });
  return concentrazione(tessere);
}

function speciale(s: Speciale, dati: Dati): Quadro {
  const { carta } = dati;
  if (s.tipo === "tratti") {
    const righe = carta.tratti.map((t): Riga => ({
      chiave: t.nome, nome: t.nome, valore: t.incidenti, testo: conta(t.incidenti, ["incidente", "incidenti"]), forma: t.forma,
    })).sort((a, b) => b.valore - a.valore);
    const totale = righe.reduce((n, r) => n + r.valore, 0);
    let n = 0, somma = 0;
    while (somma < totale / 2) somma += righe[n++].valore;
    return {
      soglie: s.soglie, disegno: { tipo: "tratti", tratti: carta.tratti.map((t) => ({ forma: t.forma, valore: t.incidenti })) },
      righe, frase: `Metà dei ${numero(totale, 0)} incidenti sta in ${n} chilometri su ${righe.length}.`,
    };
  }
  if (s.tipo === "fermate") {
    // Qui non si divide per la superficie: chi sta entro 400 m conta tutti i passaggi.
    const voci = carta.fermate.map(([nome, x, y, n]) => ({
      chiave: nome, forma: { punti: [x, y], raggio: 400 } satisfies Forma, valore: n,
    }));
    const vicine = voci.map((v) => v.forma.punti);
    const coperta = superficie({ punti: vicine.flat(), raggio: 400 }) / superficie(carta.comune);
    return {
      soglie: s.soglie, disegno: { tipo: "forme", base: 0, voci },
      righe: carta.fermate.map(([nome, x, y, n, certa], i): Riga => ({
        chiave: nome, nome, valore: n, testo: conta(n, ["passaggio", "passaggi"]),
        nota: certa ? undefined : "posizione indicativa", forma: voci[i].forma ?? { punti: [x, y], raggio: 400 },
      })).sort((a, b) => b.valore - a.valore),
      frase: `Il ${percento(coperta)} del territorio ha una fermata entro 400 metri.`,
    };
  }
  // Ogni rilevazione occupa il pixel del satellite, non il suo centro.
  const voci = carta.termici.map(([x, y, lato], i) => {
    const m = lato / 2;
    const forma: Forma = { poligoni: [[[x - m, y - m, x + m, y - m, x + m, y + m, x - m, y + m]]] };
    return { chiave: "t" + i, forma, valore: 1e6 / (lato * lato) };
  });
  const celle = spalma(voci.map(({ forma }) => ({ forma, peso: 1 })), GRIGLIA);
  const q = quotaDiTerritorio(celle, carta);
  const anni = new Map<number, number>();
  for (const [, , , anno] of carta.termici) anni.set(anno, (anni.get(anno) ?? 0) + 1);
  const zone = (dati.zone?.zone ?? []).map(({ id, nome, forma }) => {
    const [x0, y0, x1, y1] = estensione(forma);
    const candidati = carta.termici.filter(([x, y]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
    return { id, forma, nome, n: candidati.filter(([x, y]) => punto(forma, x, y)).length };
  });
  return {
    soglie: s.soglie, disegno: { tipo: "forme", base: 0, voci },
    righe: zone.filter((z) => z.n).map((z): Riga => ({
      chiave: "aree:" + z.id, nome: z.nome, valore: z.n, testo: conta(z.n, ["segnale", "segnali"]),
      nota: "su " + area(superficie(z.forma)), forma: z.forma, href: "/zone/" + z.id,
    })).sort((a, b) => b.valore - a.valore),
    frase: q === null ? "" : `Metà dei ${carta.termici.length} segnali sta nel ${percento(q)} del territorio.`,
  };
}
/** Punto dentro un poligono, regola pari-dispari. */
export function punto(forma: Forma, x: number, y: number) {
  return (forma.poligoni ?? []).some((anelli) => {
    let in_ = false;
    for (const a of anelli)
      for (let i = 0, j = a.length - 2; i < a.length; j = i, i += 2)
        if (a[i + 1] > y !== a[j + 1] > y && x < ((a[j] - a[i]) * (y - a[i + 1])) / (a[j + 1] - a[i + 1]) + a[i]) in_ = !in_;
    return in_;
  });
}

/** Solo il voto resta nelle sue sezioni: si conta lì, e i loro confini sono stimati. */
export const perZona = (s: Statistica) => !(s.tipo === "maglia" && s.maglia === "seggi");

const uno = (n: number, [sing, plur]: [string, string]) => (n === 1 ? sing : plur);
/** Metà delle tessere sta fra questi due valori. */
function meta(valori: readonly (number | null)[], scrivi: (n: number) => string, tessere: string) {
  const v = valori.filter((n) => n !== null).sort((a, b) => a - b);
  if (v.length < 4) return "";
  const a = scrivi(v[Math.floor(v.length * 0.25)]), b = scrivi(v[Math.floor(v.length * 0.75)]);
  return a === b ? `Metà delle ${tessere} vale ${a}.` : `Metà delle ${tessere} sta fra ${a} e ${b}.`;
}

type Lettura = { valore: number | null; testo: string; nota?: string; detto?: string; ordine?: number };
function diZona(s: Statistica, dati: Dati): Quadro | null {
  const { zone, carta } = dati;
  if (!zone) return null;
  const segno = s.unita.startsWith("%") ? "%" : "";
  const intera = (nome: string, testo: string) => `${nome}: ${testo}${segno ? "" : " "}${s.unita}`;
  let frase = "", posizioni: Quadro["posizioni"];
  let lettura: (z: Zona, i: number) => Lettura;
  if (s.tipo === "fatti") {
    const scelti = s.scegli(dati);
    if (!scelti) return null;
    const pesi = zone.zone.map(() => ({ peso: 0, n: 0, altrove: 0, larghi: 0, parte: 0 }));
    const fuori = { comune: 0, senza: 0 };
    let divisi = 0;
    const citati = new Set<string>();
    for (const { luoghi: ids } of scelti.righe) {
      const { parti, comune } = ripartisci(ids, zone);
      for (const [i, q] of parti) {
        const p = pesi[i];
        p.peso += q;
        if (comune) { p.larghi++; p.parte += q; continue; }
        p.n++;
        if (parti.size > 1) p.altrove++;
      }
      for (const lettera of comune) citati.add(lettera);
      if (comune) divisi++;
      if (parti.size) continue;
      if (ids.some((id) => carta.luogo(id)?.metodo === "comune")) fuori.comune++;
      else fuori.senza++;
    }
    const resto = fuori.comune + fuori.senza, precisi = scelti.righe.length - divisi - resto;
    const comuni = [...citati].sort().map((c) => zone.comuni[c as Zona["comune"]]);
    const divise = `${uno(divisi, ["iviso", "ivisi"])} fra le zone di ${new Intl.ListFormat("it", { type: "disjunction" }).format(comuni)}`;
    frase = [
      `${conta(precisi, s.fatti)} in una zona o più.`,
      divisi && `${numero(divisi, 0)} d${divise}.`,
      resto && `${numero(resto, 0)} senza una zona.`,
    ].filter(Boolean).join(" ");
    posizioni = [
      { nome: "In una zona o più", n: precisi, grado: "Punto" },
      { nome: "D" + divise, n: divisi, grado: "Zona" },
      { nome: "Solo il comune", n: fuori.comune },
      { nome: "Senza perimetro", n: fuori.senza },
    ].filter((p) => p.n > 0);
    lettura = (z, i) => {
      const { peso, n, altrove, larghi, parte } = pesi[i];
      const quota = larghi ? `una parte di ${numero(larghi, 0)} ${uno(larghi, ["noto", "noti"])} solo «a ${zone.comuni[z.comune]}»` : "";
      const nota = `su ${area(z.km2)}${altrove ? `, ${altrove === n ? (n === 1 ? "anche" : "tutti anche") : numero(altrove, 0) + " anche"} in altre zone` : ""}${quota && (n ? ", più " : ", ") + quota}`;
      return {
        valore: peso / z.km2, ordine: n + parte, testo: n ? conta(n, s.fatti) : quota && "una parte", nota,
        detto: `${z.nome}: ${n ? `${conta(n, s.fatti)} ${nota}` : quota || `nessun ${s.fatti[0]}`}`,
      };
    };
  } else if (s.tipo === "termici") {
    const n = zone.zone.map(() => 0);
    for (const [x, y] of carta.termici) {
      const i = zone.zone.findIndex((z) => punto(z.forma, x, y));
      if (i >= 0) n[i]++;
    }
    const alti = [...n].sort((a, b) => b - a), totale = alti.reduce((a, b) => a + b, 0);
    let quante = 0;
    for (let t = 0; t < totale / 2; quante++) t += alti[quante];
    frase = `Metà dei ${numero(totale, 0)} segnali sta in ${quante} zone su ${zone.zone.length}.`;
    lettura = (z, i) => {
      const testo = conta(n[i], ["segnale", "segnali"]), nota = "su " + area(z.km2);
      return { valore: n[i] / z.km2, ordine: n[i], testo: n[i] ? testo : "", nota, detto: `${z.nome}: ${n[i] ? testo + " " + nota : "nessun segnale"}` };
    };
  } else if (s.tipo === "tratti") {
    const osservate = zone.zone.filter((z) => z.letture.strade).length;
    frase = `A2, SS 18 e SS 280 attraversano ${osservate} zone su ${zone.zone.length}.`;
    lettura = ({ nome, letture: { strade } }) => {
      if (!strade) return { valore: null, testo: "" };
      const [n, km] = strade, testo = numero(n / km), nota = `${numero(n, 0)} ${uno(Math.round(n), ["incidente", "incidenti"])} su ${numero(km)} km`;
      return { valore: n / km, testo, nota, detto: `${nome}: ${testo} incidenti per chilometro, ${nota}` };
    };
  } else if (s.tipo === "maglia" && s.maglia === "sezioni" && Object.hasOwn(RAPPORTI, s.campo)) {
    const citta = RAPPORTI[s.campo](zone.citta, superficie(carta.comune));
    if (citta !== null) frase = `In tutta la città: ${numero(citta, s.cifre)}${segno}.`;
    lettura = (z) => {
      const v = RAPPORTI[s.campo](z.dati, z.km2);
      return { valore: v, testo: v === null ? "" : numero(v, s.cifre) };
    };
  } else {
    // Una media della zona: il suo campo è fra le letture del catalogo.
    const campo = (s.tipo === "fermate" ? "autobus" : s.tipo === "maglia" ? (s.maglia === "luce" ? "luce" : s.campo) : "") as "vendita" | "affitto" | "luce" | "bici" | "autobus";
    const cifre = campo === "bici" ? 1 : campo === "autobus" ? 0 : s.cifre;
    const euro = s.unita.startsWith("€");
    const uso = zone.zone.map(({ letture }) => letture[campo]);
    frase = meta(uso.map((v) => (Array.isArray(v) ? v[0] : v)), (n) => numero(n, cifre) + (euro ? " €" : ""), "zone");
    lettura = (z, i) => {
      const v = uso[i];
      if (v === null) return { valore: null, testo: "" };
      if (!Array.isArray(v)) return { valore: v, testo: numero(v, cifre) };
      const [medio, basso, alto] = v, testo = numero(medio, cifre);
      const nota = basso === alto ? undefined : `fra ${numero(basso, cifre)} e ${numero(alto, cifre)}`;
      return { valore: medio, testo, nota, detto: intera(z.nome, testo) + (nota ? ", " + nota : "") };
    };
  }
  const letture = zone.zone.map(lettura);
  const valori = letture.map(({ valore }) => valore);
  const divergente = s.tipo === "maglia" && s.divergente;
  const soglie = divergente || s.tipo === "tratti" ? s.soglie! : classi(valori);
  const conteggi = Array.from({ length: soglie.length + 1 }, () => 0);
  const righe = letture.flatMap((l, i): Riga[] => {
    if (l.valore === null) return [];
    conteggi[classeDi(l.valore, soglie)]++;
    if (!l.testo) return [];
    const { id, nome, forma } = zone.zone[i];
    return [{
      chiave: "aree:" + id, nome, valore: l.ordine ?? l.valore, testo: l.testo, nota: l.nota, forma, href: "/zone/" + id,
      detto: l.detto ?? intera(nome, l.testo),
    }];
  }).sort((a, b) => b.valore - a.valore || a.nome.localeCompare(b.nome, "it"));
  const maglia = comeMaglia(zone, {});
  return { soglie, conteggi, disegno: { tipo: "maglia", maglia, valori }, righe, frase, posizioni, nomi: nomiDi(zone) };
}
/** La statistica con le parole della sua unità: la zona, o la tessera della fonte. */
export function letta<T extends Statistica>(s: T, zone: boolean): T {
  if (!zone || !s.zona) return s;
  const { titolo = s.titolo, unita = s.unita, limite = s.limite } = s.zona;
  return { ...s, titolo, unita, limite };
}

/** Per zona, salvo che si chieda il dettaglio della fonte. */
export function prepara(s: Statistica, dati: Dati, zone = true): Quadro | null {
  if (zone && perZona(s)) return diZona(s, dati);
  const quadro = s.tipo === "maglia" ? diMaglia(s, dati.carta) : s.tipo === "fatti" ? diFatti(s, dati) : speciale(s, dati);
  // Anche sul dettaglio i confini e i nomi sono quelli delle zone.
  return quadro && dati.zone ? { ...quadro, nomi: nomiDi(dati.zone), confini: dati.zone.zone.map((z) => z.forma) } : quadro;
}

/** Che cosa c’è in un punto toccato. */
export function leggi(q: Quadro, s: Statistica, x: number, y: number): { riga?: Riga; testo: string } | null {
  const u = " " + s.unita;
  if (q.disegno.tipo === "maglia") {
    const { maglia, valori } = q.disegno;
    const i = maglia.riquadri.findIndex(([x0, y0, x1, y1], k) =>
      x >= x0 && x <= x1 && y >= y0 && y <= y1 && punto(maglia.forme[k], x, y));
    if (i < 0) return null;
    const v = valori[i];
    const riga = q.righe.find((r) => r.forma === maglia.forme[i]);
    if (riga?.detto) return { riga, testo: riga.detto };
    if (s.tipo === "fatti") return { riga, testo: `${maglia.nomi[i]}: nessun ${s.fatti[0]}` };
    if (s.tipo === "termici") return { riga, testo: `${maglia.nomi[i]}: nessun segnale` };
    return {
      riga,
      testo: `${maglia.nomi[i]}: ${v === null ? "non disponibile" : numero(v, s.cifre) + (s.unita.startsWith("%") ? "" : " ") + s.unita}`,
    };
  }
  const vicino = (f: Forma, extra: number) => {
    const [x0, y0, x1, y1] = estensione(f);
    return x >= x0 - extra && x <= x1 + extra && y >= y0 - extra && y <= y1 + extra &&
      contiene({ ...f, raggio: (f.raggio ?? 0) + extra }, x, y);
  };
  if (q.disegno.tipo === "tratti") {
    const riga = q.righe.find((r) => vicino(r.forma, 120));
    return riga ? { riga, testo: `${riga.nome}: ${riga.testo}` } : null;
  }
  const qui = q.disegno.voci.filter((v) => vicino(v.forma, 0));
  const totale = q.disegno.base + qui.reduce((n, v) => n + v.valore, 0);
  if (!totale) return null;
  const righe = qui.flatMap((v) => q.righe.filter((r) => r.chiave === v.chiave))
    .sort((a, b) => superficie(a.forma) - superficie(b.forma));
  // Prima che cosa c’è, poi quanto è fitto.
  const nomi = righe.slice(0, 2).map((r) => `${r.nome}, ${r.testo}`).join(". ");
  return { riga: righe[0], testo: (nomi ? nomi + ". Qui " : "") + numero(totale, totale < 10 ? 1 : 0) + u };
}
