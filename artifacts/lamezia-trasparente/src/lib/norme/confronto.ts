import type { Articolo, Blocco, Versione } from "./tipi";

export type Segmento = {
  tipo: "uguale" | "tolto" | "aggiunto";
  testo: string;
  /** Refusi, maiuscole, punteggiatura: la regola non cambia. */
  formale?: boolean;
};

export type BloccoConfrontato = {
  esito: "uguale" | "modificato" | "aggiunto" | "tolto";
  formale: boolean;
  segno: string | null;
  segmenti: Segmento[];
};

export type ArticoloConfrontato = {
  id: string;
  rubrica: string | null;
  esito: "uguale" | "forma" | "modificato" | "aggiunto" | "tolto";
  blocchi: BloccoConfrontato[];
};

const parole = (testo: string) => testo.split(" ").filter(Boolean);
const nuda = (testo: string) =>
  testo.toLowerCase().replace(/[^\p{L}\p{N}%€]/gu, "");

function distanzaEntro(a: string, b: string, massimo: number): boolean {
  if (Math.abs(a.length - b.length) > massimo) return false;
  let prima = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const riga = [i];
    for (let j = 1; j <= b.length; j += 1) {
      riga[j] = Math.min(
        prima[j] + 1,
        riga[j - 1] + 1,
        prima[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    prima = riga;
  }
  return prima[b.length] <= massimo;
}

/**
 * Prudente per costruzione: tutto ciò che contiene cifre, parole brevi o
 * parole diverse resta una modifica di sostanza.
 */
export function soloForma(tolto: string, aggiunto: string): boolean {
  if (nuda(tolto) === nuda(aggiunto)) {
    // "100,00" e "100,000" hanno cifre diverse, "100.00" e "100,00" no:
    // con i numeri la punteggiatura conta.
    return !/\d/.test(tolto + aggiunto) || soloBordi(tolto, aggiunto);
  }
  const a = nuda(tolto);
  const b = nuda(aggiunto);
  if (/\d/.test(a + b)) return false;
  if (Math.min(a.length, b.length) < 4) return false;
  const piuParole = /\s/.test(tolto.trim() + aggiunto.trim());
  if (distanzaEntro(a, b, 1)) return !piuParole || a.length > 7;
  if (piuParole) return false;
  return a.slice(0, 6) === b.slice(0, 6) && distanzaEntro(a, b, 2);
}

const soloBordi = (a: string, b: string) => {
  const bordi = (s: string) =>
    s.toLowerCase().replace(/\s+/g, "").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
  return bordi(a) === bordi(b);
};

/** Sottosequenza comune più lunga: coppie di indici uguali nelle due liste. */
function comuni<T>(a: T[], b: T[], uguali: (x: T, y: T) => boolean) {
  const larghezza = b.length + 1;
  const tabella = new Uint32Array((a.length + 1) * larghezza);
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      tabella[i * larghezza + j] = uguali(a[i], b[j])
        ? tabella[(i + 1) * larghezza + j + 1] + 1
        : Math.max(
            tabella[(i + 1) * larghezza + j],
            tabella[i * larghezza + j + 1],
          );
    }
  }
  const coppie: Array<[number, number]> = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (uguali(a[i], b[j])) coppie.push([i++, j++]);
    else if (
      tabella[(i + 1) * larghezza + j] >= tabella[i * larghezza + j + 1]
    )
      i += 1;
    else j += 1;
  }
  return coppie;
}

export function confrontaParole(prima: string, dopo: string): Segmento[] {
  const a = parole(prima);
  const b = parole(dopo);
  const coppie = comuni(a, b, (x, y) => x === y);
  const segmenti: Segmento[] = [];
  let i = 0;
  let j = 0;

  const uguale = (parola: string) => {
    const ultimo = segmenti.at(-1);
    if (ultimo?.tipo === "uguale") ultimo.testo += " " + parola;
    else segmenti.push({ tipo: "uguale", testo: parola });
  };
  const cambio = (tolte: string[], aggiunte: string[]) => {
    if (!tolte.length && !aggiunte.length) return;
    // Parola contro parola, così un refuso non trascina con sé il resto.
    if (tolte.length === aggiunte.length && tolte.length > 1) {
      const forme = tolte.map((parola, k) => soloForma(parola, aggiunte[k]));
      if (forme.some(Boolean) && tolte.length <= 6) {
        tolte.forEach((parola, k) => cambio([parola], [aggiunte[k]]));
        return;
      }
    }
    // "dell'evento" e "dell'evento. In attuazione…": la parola resta, si
    // aggiunge solo quello che segue.
    if (
      tolte.length &&
      aggiunte.length &&
      tolte.length + aggiunte.length > 2 &&
      nuda(tolte[0]) === nuda(aggiunte[0]) &&
      soloForma(tolte[0], aggiunte[0])
    ) {
      cambio([tolte[0]], [aggiunte[0]]);
      cambio(tolte.slice(1), aggiunte.slice(1));
      return;
    }
    const tolto = tolte.join(" ");
    const aggiunto = aggiunte.join(" ");
    const formale = soloForma(tolto, aggiunto);
    if (tolto) segmenti.push({ tipo: "tolto", testo: tolto, formale });
    if (aggiunto) segmenti.push({ tipo: "aggiunto", testo: aggiunto, formale });
  };

  // Un'isola di una o due parole comuni fra due modifiche rende il testo
  // illeggibile: meglio mostrare la frase tolta e quella nuova per intero.
  const tratti: Array<{ da: [number, number]; lunghezza: number }> = [];
  for (const [x, y] of coppie) {
    const ultimo = tratti.at(-1);
    if (
      ultimo &&
      ultimo.da[0] + ultimo.lunghezza === x &&
      ultimo.da[1] + ultimo.lunghezza === y
    )
      ultimo.lunghezza += 1;
    else tratti.push({ da: [x, y], lunghezza: 1 });
  }
  const validi = tratti.filter(({ da: [x, y], lunghezza }, k) => {
    if (lunghezza > 2) return true;
    const precedente = tratti[k - 1];
    const seguente = tratti[k + 1];
    const primaX = precedente ? precedente.da[0] + precedente.lunghezza : 0;
    const primaY = precedente ? precedente.da[1] + precedente.lunghezza : 0;
    const dopoX = seguente ? seguente.da[0] : a.length;
    const dopoY = seguente ? seguente.da[1] : b.length;
    const vicino =
      Math.max(x - primaX, y - primaY) +
      Math.max(dopoX - x - lunghezza, dopoY - y - lunghezza);
    return vicino <= 6;
  });
  for (const { da, lunghezza } of validi) {
    cambio(a.slice(i, da[0]), b.slice(j, da[1]));
    for (let k = 0; k < lunghezza; k += 1) uguale(b[da[1] + k]);
    i = da[0] + lunghezza;
    j = da[1] + lunghezza;
  }
  cambio(a.slice(i), b.slice(j));
  return segmenti;
}

function somiglianza(a: Blocco, b: Blocco): number {
  if (a.testo === b.testo) return 1;
  const x = parole(a.testo).map(nuda).filter(Boolean);
  const y = parole(b.testo).map(nuda).filter(Boolean);
  if (!x.length || !y.length) return 0;
  const conteggio = new Map<string, number>();
  for (const parola of x) conteggio.set(parola, (conteggio.get(parola) ?? 0) + 1);
  let condivise = 0;
  for (const parola of y) {
    const restano = conteggio.get(parola) ?? 0;
    if (restano) {
      condivise += 1;
      conteggio.set(parola, restano - 1);
    }
  }
  // Un comma ampliato resta lo stesso comma, anche se il testo triplica.
  const minimo = Math.min(x.length, y.length);
  if (minimo >= 8 && condivise / minimo >= 0.9)
    return Math.max(0.6, (2 * condivise) / (x.length + y.length));
  return (2 * condivise) / (x.length + y.length);
}

/** Abbina i blocchi conservando l'ordine e massimizzando la somiglianza. */
function abbina(a: Blocco[], b: Blocco[]): Array<[number, number]> {
  const SOGLIA = 0.5;
  const punti = a.map((x) =>
    b.map((y) => {
      const valore = somiglianza(x, y);
      return valore >= SOGLIA ? valore : 0;
    }),
  );
  const totale = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i -= 1)
    for (let j = b.length - 1; j >= 0; j -= 1)
      totale[i][j] = Math.max(
        totale[i + 1][j],
        totale[i][j + 1],
        punti[i][j] ? punti[i][j] + totale[i + 1][j + 1] : 0,
      );
  const coppie: Array<[number, number]> = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (punti[i][j] && totale[i][j] === punti[i][j] + totale[i + 1][j + 1])
      coppie.push([i++, j++]);
    else if (totale[i][j] === totale[i + 1][j]) i += 1;
    else j += 1;
  }
  return coppie;
}

/**
 * Lo stesso capoverso può stare in coda a un comma in un PDF e a capo in un
 * altro: si divide dove l'altro testo va a capo, così non sembra una modifica.
 */
function dividiCome(blocchi: Blocco[], modello: Blocco[]): Blocco[] {
  const code = modello.filter(
    ({ segno, testo }) => !segno && testo.split(" ").length > 3,
  );
  return blocchi.flatMap((blocco) => {
    const coda = code.find(({ testo }) => blocco.testo.endsWith(" " + testo));
    return coda
      ? [
          { ...blocco, testo: blocco.testo.slice(0, -coda.testo.length - 1) },
          { segno: null, testo: coda.testo },
        ]
      : [blocco];
  });
}

const intero = (
  blocco: Blocco,
  tipo: "aggiunto" | "tolto",
): BloccoConfrontato => ({
  esito: tipo,
  formale: false,
  segno: blocco.segno,
  segmenti: [{ tipo, testo: blocco.testo }],
});

export function confrontaArticolo(
  prima: Articolo | undefined,
  dopo: Articolo | undefined,
): ArticoloConfrontato {
  const riferimento = (dopo ?? prima)!;
  const base = {
    id: riferimento.id,
    // La rubrica può mancare nell'estrazione del PDF: vale quella nota.
    rubrica: dopo?.rubrica ?? prima?.rubrica ?? null,
  };
  if (!prima || !dopo) {
    const tipo = dopo ? "aggiunto" : "tolto";
    return {
      ...base,
      esito: tipo,
      blocchi: riferimento.blocchi.map((blocco) => intero(blocco, tipo)),
    };
  }
  const vecchi = dividiCome(prima.blocchi, dopo.blocchi);
  const nuovi = dividiCome(dopo.blocchi, prima.blocchi);
  const blocchi: BloccoConfrontato[] = [];
  let i = 0;
  let j = 0;
  const salta = (finoA: number, finoB: number) => {
    while (i < finoA) blocchi.push(intero(vecchi[i++], "tolto"));
    while (j < finoB) blocchi.push(intero(nuovi[j++], "aggiunto"));
  };
  for (const [x, y] of abbina(vecchi, nuovi)) {
    salta(x, y);
    const segmenti = confrontaParole(vecchi[x].testo, nuovi[y].testo);
    const cambi = segmenti.filter(({ tipo }) => tipo !== "uguale");
    blocchi.push({
      esito: cambi.length ? "modificato" : "uguale",
      formale: cambi.length > 0 && cambi.every(({ formale }) => formale),
      segno: nuovi[y].segno,
      segmenti,
    });
    i = x + 1;
    j = y + 1;
  }
  salta(vecchi.length, nuovi.length);
  const cambiati = blocchi.filter(({ esito }) => esito !== "uguale");
  return {
    ...base,
    esito: !cambiati.length
      ? "uguale"
      : cambiati.every(({ formale }) => formale)
        ? "forma"
        : "modificato",
    blocchi,
  };
}

export function confrontaVersioni(
  prima: Versione,
  dopo: Versione,
): ArticoloConfrontato[] {
  const vecchi = new Map(prima.articoli.map((voce) => [voce.id, voce]));
  const nuovi = new Set(dopo.articoli.map(({ id }) => id));
  return [
    ...dopo.articoli.map((voce) => confrontaArticolo(vecchi.get(voce.id), voce)),
    ...prima.articoli
      .filter(({ id }) => !nuovi.has(id))
      .map((voce) => confrontaArticolo(voce, undefined)),
  ];
}

export const cambiaSostanza = ({ esito }: ArticoloConfrontato) =>
  esito !== "uguale" && esito !== "forma";
