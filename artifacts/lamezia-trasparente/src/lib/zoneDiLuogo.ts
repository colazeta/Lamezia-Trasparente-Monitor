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
