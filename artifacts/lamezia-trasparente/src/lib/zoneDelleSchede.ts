import { useEffect, useState } from "react";
import { leggiFatti, type Fatto } from "./atlante/carta";
import type { ZonaCitta } from "./zoneCitta";
import { zoneDiLuogo } from "./zoneDiLuogo";

/** Le zone di ogni scheda, dal suo indirizzo: proposte, contratti, delibere. */
export type ZoneDelleSchede = ReadonlyMap<string, readonly ZonaCitta[]>;

export function componiSchede(atti: readonly Pick<Fatto, "href" | "luoghi">[]): ZoneDelleSchede {
  const schede = new Map<string, ZonaCitta[]>();
  for (const { href, luoghi } of atti) {
    const zone = schede.get(href) ?? [];
    for (const z of luoghi.flatMap((id) => zoneDiLuogo(id))) if (!zone.includes(z)) zone.push(z);
    if (zone.length) schede.set(href, zone);
  }
  return schede;
}
/** Finché l’indice non arriva, o se manca, il filtro per zona non compare. */
export function useZoneDelleSchede(): ZoneDelleSchede | null {
  const [schede, setSchede] = useState<ZoneDelleSchede | null>(null);
  useEffect(() => {
    let vivo = true;
    leggiFatti().then((f) => { if (vivo) setSchede(componiSchede(f.atti)); }, () => {});
    return () => { vivo = false; };
  }, []);
  return schede;
}
/** Le zone presenti fra alcune schede, in ordine alfabetico e con il conteggio. */
export function contaZone(schede: ZoneDelleSchede | null, indirizzi: readonly string[]) {
  const n = new Map<ZonaCitta, number>();
  for (const href of indirizzi) for (const z of schede?.get(href) ?? []) n.set(z, (n.get(z) ?? 0) + 1);
  return [...n].sort(([a], [b]) => a.nome.localeCompare(b.nome, "it"));
}
