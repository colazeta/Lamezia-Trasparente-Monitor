import catalogo from "@/data/zone.json";

/**
 * I nomi delle zone per tutto il sito, senza aspettare la mappa. Il file è
 * scritto da `scripts/build-atlante.mjs`. Regola: docs/geo/zone-di-analisi.md
 */
export type ZonaCitta = (typeof catalogo.zone)[number];
export const zoneCitta: readonly ZonaCitta[] = catalogo.zone;
/** In ordine alfabetico, per i menu. */
export const zoneInOrdine = [...zoneCitta].sort((a, b) => a.nome.localeCompare(b.nome, "it"));

const perId = new Map(zoneCitta.map((z) => [z.id, z]));
export const zonaCitta = (id: string | null | undefined) => (id ? perId.get(id) : undefined);

const cerca = (tavola: Record<string, number | number[]>, chiave: string): ZonaCitta[] =>
  Object.hasOwn(tavola, chiave) ? [tavola[chiave]].flat().map((i) => zoneCitta[i]) : [];
/** La zona di una sezione di censimento, dal numero o dal codice ISTAT. */
export const zonaDiSezione = (id: string | number) =>
  cerca(catalogo.sezioni, String(Number(String(id).slice(-7))))[0] as ZonaCitta | undefined;
/** Le zone di un seggio o di una zona OMI: almeno un quarto di chi ci vive, dalla prima. */
export const zoneDiSeggio = (numero: string | number) => cerca(catalogo.seggi, String(numero));
export const zoneDiOmi = (codice: string) => cerca(catalogo.omi, codice);
/** Le zone di un foglio catastale o di una località ISTAT, per superficie. */
export const zoneDiFoglio = (id: string) => cerca(catalogo.fogli, id);
export const zoneDiLocalita = (id: string) => cerca(catalogo.localita, id);
/** La zona di una storia del calendario, dalla chiave del suo luogo. */
export const zonaDiMemoria = (luogo: string) => cerca(catalogo.memorie, luogo)[0] as ZonaCitta | undefined;
export const nomiZone = (zone: readonly ZonaCitta[]) => zone.map((z) => z.nome).join(", ");

/** Le scritte sulle mappe, dalle zone più popolate: se due si coprono resta la prima. */
export const etichetteZone = [...zoneCitta].sort((a, b) => b.residenti - a.residenti)
  .map(({ nome, lat, lon, residenti }) => ({ name: nome, lat, lon, tier: residenti >= 3000 ? 1 : 2 }));
/** Per le mappe senza controllo degli scontri: le più popolate, distanti almeno `km`. */
export const etichetteRade = (km: number) => etichetteZone.reduce<typeof etichetteZone>((scelte, e) =>
  scelte.some((s) => Math.hypot((s.lat - e.lat) * 111.1, (s.lon - e.lon) * 86.6) < km) ? scelte : [...scelte, e], []);
