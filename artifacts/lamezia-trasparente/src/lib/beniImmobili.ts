import registro from "../../../../data/processed/territorio/beni_confiscati_immobili.json";

export const IMMOBILI_PATH =
  "/data/processed/territorio/beni_confiscati_immobili.json";

export type Destinazione =
  | "territorio"
  | "stato"
  | "vendita"
  | "attesa"
  | "uscito";
export type Immobile = {
  codice: string;
  tipo: string;
  mq?: number;
  destinazione: Destinazione;
  ente?: string;
  scopo?: string;
  decreto?: { giorno: string; numero?: string };
};
export const immobili = registro.immobili as Immobile[];
export const fotografia = registro.al;

/** [singolare, plurale] */
export const NOMI: Record<string, readonly [string, string]> = {
  appartamento: ["appartamento", "appartamenti"],
  casa: ["casa", "case"],
  villa: ["villa", "ville"],
  garage: ["garage", "garage"],
  terreno: ["terreno agricolo", "terreni agricoli"],
  "terreno-edificabile": ["terreno edificabile", "terreni edificabili"],
  "terreno-con-casa": ["terreno con casa rurale", "terreni con casa rurale"],
  "casa-rurale": ["casa rurale", "case rurali"],
  magazzino: ["magazzino", "magazzini"],
  negozio: ["negozio", "negozi"],
  ufficio: ["ufficio", "uffici"],
  cantiere: ["edificio in costruzione", "edifici in costruzione"],
  altro: ["altro immobile", "altri immobili"],
};
export const quanti = (n: number, tipo: string) =>
  `${n} ${NOMI[tipo][n === 1 ? 0 : 1]}`;

export const DESTINAZIONI: readonly { id: Destinazione; nome: string }[] = [
  { id: "territorio", nome: "Al territorio" },
  { id: "stato", nome: "Allo Stato" },
  { id: "vendita", nome: "Alla vendita" },
  { id: "attesa", nome: "In attesa" },
  { id: "uscito", nome: "Altro esito" },
];

/** Una scheda: gli immobili consegnati con lo stesso decreto o, se ancora in attesa, dello stesso tipo. */
export type Lotto = {
  id: string;
  destinazione: Destinazione;
  dove: string;
  scopo?: string;
  decreto?: Immobile["decreto"];
  tipi: [string, number][];
  immobili: Immobile[];
};

const SCOPI: Record<string, string> = {
  sociale: "uso sociale",
  istituzionale: "uso istituzionale",
  creditori: "per i creditori",
  "senza-richieste": "nessun ente li ha chiesti",
};
const dove = (i: Immobile) =>
  i.destinazione === "territorio"
    ? i.ente === "comune"
      ? "Al Comune"
      : "A un ente locale"
    : i.destinazione === "stato"
      ? "Allo Stato"
      : i.destinazione === "vendita"
        ? "Alla vendita"
        : i.destinazione === "uscito"
          ? "Fuori dalla gestione"
          : "Senza destinazione";

export function lotti(elenco: readonly Immobile[] = immobili): Lotto[] {
  const gruppi = new Map<string, Immobile[]>();
  for (const i of elenco) {
    const id =
      i.destinazione === "attesa"
        ? `attesa-${i.tipo}`
        : [i.destinazione, i.decreto?.giorno, i.decreto?.numero, i.scopo]
            .filter(Boolean)
            .join("-");
    const gruppo = gruppi.get(id);
    if (gruppo) gruppo.push(i);
    else gruppi.set(id, [i]);
  }
  return [...gruppi]
    .map(([id, gruppo]) => {
      const conta = new Map<string, number>();
      for (const { tipo } of gruppo) conta.set(tipo, (conta.get(tipo) ?? 0) + 1);
      const primo = gruppo[0];
      return {
        id,
        destinazione: primo.destinazione,
        dove: dove(primo),
        scopo: primo.scopo && SCOPI[primo.scopo],
        decreto: primo.decreto,
        // «Altro» chiude sempre l’elenco.
        tipi: [...conta].sort(
          (a, b) =>
            Number(a[0] === "altro") - Number(b[0] === "altro") || b[1] - a[1],
        ),
        immobili: gruppo,
      };
    })
    .sort((a, b) => b.immobili.length - a.immobili.length);
}

export function titoloLotto({ tipi }: Lotto) {
  const [primo, secondo, ...resto] = tipi;
  if (!secondo) return quanti(primo[1], primo[0]);
  return resto.length
    ? `${quanti(primo[1], primo[0])} e altri ${secondo[1] + resto.reduce((n, [, v]) => n + v, 0)}`
    : `${quanti(primo[1], primo[0])}, ${quanti(secondo[1], secondo[0])}`;
}
