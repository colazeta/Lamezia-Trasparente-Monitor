// Registro e 5 per mille degli enti con sede a Lamezia. Fonti e limiti in docs/terzo-settore.md.
import dati from "./terzoSettore.json";

export type Anno = "2025" | "2024";
export type Quota = { scelte: number; importo: number };
export type Ente = {
  nome: string;
  /** Denominazione ufficiale nel RUNTS. Assente per chi non è iscritto. */
  registro?: string;
  sezione?: string;
  cf?: string;
  /** Presente solo per gli enti ammessi al 5 per mille. */
  cinquePerMille?: Partial<Record<Anno, Quota>>;
};
export type Stato = "riceve" | "ammesso" | "fuori";

export const registro = dati.registro as Ente[];
/** Ammessi al 5 per mille ma non iscritti al RUNTS: associazioni sportive, Comune, altri. */
export const altri = dati.altri as Ente[];
export const territori = dati.territori;
export const rilevato = dati.retrieved_at;

export const SEZIONI = [
  "Associazioni di promozione sociale",
  "Organizzazioni di volontariato",
  "Imprese sociali",
  "Altri enti del Terzo settore",
  "Enti filantropici",
] as const;

const quota = (ente: Ente, anno: Anno) => ente.cinquePerMille?.[anno];
export const importo = (ente: Ente, anno: Anno = "2025") =>
  quota(ente, anno)?.importo ?? 0;

export function stato(ente: Ente): Stato {
  if (importo(ente) > 0) return "riceve";
  return quota(ente, "2025") ? "ammesso" : "fuori";
}

export function totali(anno: Anno) {
  const quote = [...registro, ...altri].flatMap((e) => quota(e, anno) ?? []);
  return {
    ammessi: quote.length,
    pagati: quote.filter((q) => q.importo > 0).length,
    scelte: quote.reduce((s, q) => s + q.scelte, 0),
    importo: quote.reduce((s, q) => s + q.importo, 0),
  };
}

export const beneficiari = [...registro, ...altri]
  .filter((e) => importo(e) > 0)
  .sort((a, b) => importo(b) - importo(a));

const piano = (testo: string) =>
  testo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export function cerca(testo: string, sezione = "") {
  const parole = piano(testo).split(" ").filter(Boolean);
  return registro.filter((e) => {
    if (sezione && e.sezione !== sezione) return false;
    const voce = piano(`${e.nome} ${e.registro ?? ""}`);
    return parole.every((p) => voce.includes(p));
  });
}

const cella = (valore: string | number | undefined) => {
  const testo =
    typeof valore === "number"
      ? String(valore).replace(".", ",")
      : (valore ?? "");
  return /[;"\n]/.test(testo) ? `"${testo.replaceAll('"', '""')}"` : testo;
};

/** Registro e altri beneficiari in un solo foglio, con separatore e virgola italiani. */
export function csv() {
  const righe = [...registro, ...altri].map((e) => [
    e.nome,
    e.registro,
    e.sezione,
    e.cf,
    quota(e, "2025")?.scelte,
    quota(e, "2025")?.importo,
    quota(e, "2024")?.scelte,
    quota(e, "2024")?.importo,
  ]);
  return [
    [
      "ente",
      "denominazione_runts",
      "sezione_runts",
      "codice_fiscale",
      "scelte_2025",
      "importo_2025",
      "scelte_2024",
      "importo_2024",
    ],
    ...righe,
  ]
    .map((r) => r.map(cella).join(";"))
    .join("\r\n");
}
