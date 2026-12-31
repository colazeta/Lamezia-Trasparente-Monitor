import { useEffect, useState } from "react";
import { leggiFatti, type Fatto } from "./atlante/carta";
import type { ZonaCitta } from "./zoneCitta";
import { tutteLeZone, zoneIndicate, type Indicazione } from "./zoneDiLuogo";

/** Le zone di ogni scheda, dal suo indirizzo: proposte, contratti, delibere. */
export type ZoneDelleSchede = ReadonlyMap<string, Indicazione>;

export function componiSchede(atti: readonly Pick<Fatto, "href" | "luoghi">[]): ZoneDelleSchede {
  const luoghiDi = new Map<string, string[]>();
  for (const { href, luoghi } of atti) luoghiDi.set(href, [...(luoghiDi.get(href) ?? []), ...luoghi]);
  return new Map([...luoghiDi].flatMap(([href, luoghi]): [string, Indicazione][] => {
    const dove = zoneIndicate(luoghi);
    return dove.precise.length || dove.comuni.length ? [[href, dove]] : [];
  }));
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
  for (const href of indirizzi) {
    const dove = schede?.get(href);
    if (dove) for (const z of tutteLeZone(dove)) n.set(z, (n.get(z) ?? 0) + 1);
  }
  return [...n].sort(([a], [b]) => a.nome.localeCompare(b.nome, "it"));
}
