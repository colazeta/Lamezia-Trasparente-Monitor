import { STATISTICHE, numero, perZona, type Statistica } from "./statistiche";
import { MINIMO, RAPPORTI, type Zona, type Zone } from "./zone";

/**
 * I confronti che Oggi estrae a sorte: dove una statistica dell’Atlante è più
 * alta, dove è più bassa e una zona a caso. Titoli, unità e valori sono quelli
 * dell’Atlante, così i due non si contraddicono. L’unità è una sola, la zona.
 * Regola: docs/geo/zone-di-analisi.md
 */
const SCELTE: Record<string, { nome?: string; cifre?: number }> = {
  residenti: {}, anziani: {}, giovani: {}, stranieri: {}, laureati: {}, occupati: {}, auto: {},
  case: { nome: "Case" }, vendita: {}, affitto: {}, autobus: { cifre: 0 }, bici: { nome: "Bici" },
};
/** Sotto i mille residenti un valore estremo va letto con prudenza. */
const PICCOLA = 1000;

export type Voce = { zona: Zona; valore: number; testo: string };
export type Confronto = {
  statistica: Statistica;
  nome: string;
  /** Dal valore più alto al più basso. A pari merito, prima chi ha più residenti. */
  voci: Voce[];
  citta: { valore: number; testo: string };
  /** Che cosa cambia la lettura. Resta accanto ai numeri. */
  limite?: string;
};
/** Un confronto uscito a sorte, con la zona da cui parte la lettura. */
export type Estratto = Confronto & { partenza: number };

export function confronti(zone: Zone): Confronto[] {
  const km2 = zone.zone.reduce((n, z) => n + z.km2, 0);
  return Object.entries(SCELTE).flatMap(([id, scelta]): Confronto[] => {
    const trovata = STATISTICHE.find((s) => s.id === id);
    if (!trovata) return [];
    const statistica = perZona(trovata), rapporto = RAPPORTI[id];
    const cifre = scelta.cifre ?? statistica.cifre ?? 1;
    const segno = statistica.unita.startsWith("%") ? "%" : statistica.unita.startsWith("€") ? " €" : "";
    // Sempre gli stessi decimali: «30,0» accanto a «37,6», non «30».
    const scrivi = (v: number) => v.toLocaleString("it-IT", {
      minimumFractionDigits: cifre, maximumFractionDigits: cifre, useGrouping: "always",
    }) + segno;
    const citta = rapporto ? rapporto(zone.citta, km2) : zone.valori[id].citta;
    const voci = zone.zone.flatMap((zona, i): Voce[] => {
      const valore = rapporto ? rapporto(zona.dati, zona.km2) : zone.valori[id].zone[i];
      return valore !== null && zona.dati.residenti >= MINIMO ? [{ zona, valore, testo: scrivi(valore) }] : [];
    }).sort((a, b) => b.valore - a.valore || b.zona.dati.residenti - a.zona.dati.residenti);
    if (citta === null || voci.length < 3 || voci[0].testo === voci.at(-1)!.testo) return [];
    // In fondo sta chi ha più residenti fra i pari merito, come in cima.
    const minimo = voci.findIndex(({ testo }) => testo === voci.at(-1)!.testo);
    voci.push(...voci.splice(minimo, 1));
    const piccole = [voci[0], voci.at(-1)!].some(({ zona }) => zona.dati.residenti < PICCOLA);
    return [{
      statistica, nome: scelta.nome ?? statistica.nome, voci,
      citta: { valore: citta, testo: scrivi(citta) },
      // Il limite delle statistiche ISTAT parla delle sezioni: qui conta quanto è piccola una zona.
      limite: trovata.zona?.limite
        ?? (piccole && id !== "residenti" ? "Nelle zone piccole bastano poche famiglie a spostare il valore." : undefined),
    }];
  });
}

/** Chi ha lo stesso valore scritto, oltre a chi è già nominato. */
export function pariMerito({ voci }: Confronto, voce: Voce): string {
  const altri = voci.filter((v) => v !== voce && v.testo === voce.testo);
  return altri.length > 1 ? `come altre ${numero(altri.length, 0)} zone` : altri.length ? `come ${altri[0].zona.nome}` : "";
}

const QUANTI = 3;
/** Tre confronti, prima quelli mai visti. Finito il giro si ricomincia. */
export function pesca(tutti: readonly Confronto[], visti: readonly string[], caso: () => number = Math.random) {
  const scelti: Estratto[] = [];
  let memoria = [...visti];
  while (scelti.length < Math.min(QUANTI, tutti.length)) {
    const liberi = tutti.filter(({ statistica }) => !scelti.some((s) => s.statistica.id === statistica.id));
    let nuovi = liberi.filter(({ statistica }) => !memoria.includes(statistica.id));
    if (!nuovi.length) {
      memoria = scelti.map(({ statistica }) => statistica.id);
      nuovi = liberi;
    }
    const scelto = nuovi[Math.floor(caso() * nuovi.length)];
    scelti.push({ ...scelto, partenza: 1 + Math.floor(caso() * (scelto.voci.length - 2)) });
    memoria.push(scelto.statistica.id);
  }
  return { scelti, visti: memoria };
}

const CHIAVE = "lt-confronti";
/** Come `pesca`, ricordando su questo dispositivo che cosa è già uscito. */
export function pescaNuovi(tutti: readonly Confronto[]): Estratto[] {
  let visti: string[] = [];
  try {
    const salvati: unknown = JSON.parse(window.localStorage.getItem(CHIAVE) ?? "[]");
    if (Array.isArray(salvati)) visti = salvati.filter((id) => typeof id === "string");
  } catch {
    // Senza memoria si pesca fra tutti.
  }
  const esito = pesca(tutti, visti);
  try {
    window.localStorage.setItem(CHIAVE, JSON.stringify(esito.visti));
  } catch {
    // Come sopra.
  }
  return esito.scelti;
}
