import { telling } from "../../../../lib/civic-atlas/src/old-towns";
import catalogo from "../data/zone.json";
import luoghi from "../data/zone-luoghi.json";
import { zoneCitta, zoneDiFoglio, zonaCitta, zonaDiSezione, type ZonaCitta } from "./zoneCitta";

const tavola = luoghi as Record<string, number[]>;
/**
 * Le zone di un luogo del repertorio civico: almeno un quarto della sua area
 * ciascuna, almeno metà insieme, dalla prima. Chi manca riguarda tutta la città o non ha un perimetro.
 */
export function zoneDiLuogo(id: string | null | undefined): ZonaCitta[] {
  if (!id) return [];
  const chiave = id.slice(id.indexOf(":") + 1);
  const una = id.startsWith("zona:") ? zonaCitta(chiave) : id.startsWith("sez:") ? zonaDiSezione(chiave) : undefined;
  if (una) return [una];
  if (id.startsWith("foglio:")) return zoneDiFoglio(chiave);
  return Object.hasOwn(tavola, id) ? tavola[id].map((i) => zoneCitta[i]) : [];
}

const comuni: Record<string, { nome: string; zone: number[] }> = catalogo.comuni;
const diComune: Record<string, string> = catalogo.soloComune;
/** Il vecchio comune, se di un luogo non si sa altro: «a Nicastro», «a Sambiase», «a Sant’Eufemia». */
export const soloComune = (id: string) => (Object.hasOwn(diComune, id) ? diComune[id] : undefined);
const comprese = (lettere: string) => [...lettere].flatMap((c) => comuni[c].zone.map((i) => zoneCitta[i]));

/** Dove una fonte colloca qualcosa: le zone dei luoghi precisi, e i vecchi comuni di cui valgono tutte le zone. */
export type Indicazione = { precise: readonly ZonaCitta[]; comuni: readonly { nome: string; zone: readonly ZonaCitta[] }[] };
/**
 * Le zone di ciò che una fonte nomina. Se dice solo «a Nicastro» valgono tutte
 * le zone di Nicastro, ma non quando nomina anche una via o un edificio lì dentro.
 */
export function zoneIndicate(ids: readonly string[]): Indicazione {
  const noti = telling(ids.map((id) => {
    const town = soloComune(id);
    return { id, town, zones: town ? comprese(town) : zoneDiLuogo(id) };
  }));
  const lettere = new Set(noti.flatMap(({ town }) => [...(town ?? "")]));
  return {
    precise: [...new Set(noti.flatMap(({ town, zones }) => (town ? [] : zones)))],
    comuni: [...lettere].sort().map((c) => ({ nome: comuni[c].nome, zone: comprese(c) })),
  };
}
export const tutteLeZone = ({ precise, comuni: larghi }: Indicazione) => [...new Set([...precise, ...larghi.flatMap((c) => c.zone)])];
export const inZona = (dove: Indicazione | undefined, id: string) => !!dove && tutteLeZone(dove).some((z) => z.id === id);
/** Come dirlo a chi legge: il vecchio comune resta il suo nome, non l’elenco delle sue zone. */
export const nomiIndicati = ({ precise, comuni: larghi }: Indicazione) => [...precise, ...larghi].map(({ nome }) => nome).join(", ");
/** Il nome di un vecchio comune scritto a mano da una fonte, come «Sant’Eufemia». */
export const comuneScritto = (nome: string): Indicazione | undefined => {
  const c = Object.values(comuni).find((q) => q.nome === nome || q.nome === nome + " Lamezia");
  return c && { precise: [], comuni: [{ nome: c.nome, zone: c.zone.map((i) => zoneCitta[i]) }] };
};
