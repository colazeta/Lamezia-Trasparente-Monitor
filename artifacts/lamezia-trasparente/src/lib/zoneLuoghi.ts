import indice from "../data/zoneLuoghi.json";

/**
 * La zona di analisi di ciò che ha già un posto nel sito, senza caricare la
 * carta. L’indice lo scrive scripts/build-atlante.mjs con le stesse regole
 * dell’Atlante: qui non si decide nulla.
 */
export const nomiZone: Record<string, string> = indice.nomi;
const daMappa = <T,>(m: Record<string, T>, id: string) => (Object.hasOwn(m, id) ? m[id] : undefined);

/** Una via può attraversarne più d’una, dalla più grande. «A Nicastro» in nessuna. */
export const zoneDellaCronaca = (luogo: string): string[] => daMappa<string[]>(indice.cronaca, luogo) ?? [];
export const zonaDellEvento = (luogo: string) => daMappa<string>(indice.eventi, luogo);
export const zoneDellaProposta = (id: string): string[] => daMappa<string[]>(indice.proposte, id) ?? [];
export const zonaDelPunto = (proposta: string, punto: string) => daMappa<string>(indice.punti, proposta + "/" + punto);

const perNome = new Intl.Collator("it", { numeric: true });
/** Le zone indicate, una volta sola e in ordine alfabetico, pronte per un menu. */
export const scelte = (ids: Iterable<string | undefined>): [id: string, nome: string][] =>
  [...new Set(ids)].flatMap((id): [string, string][] => (id ? [[id, nomiZone[id]]] : []))
    .sort((a, b) => perNome.compare(a[1], b[1]));

/** Nel filtro di Cronache una zona si riconosce dal prefisso. */
const ZONA = "zona:";
export const comeZona = (id: string) => ZONA + id;
export const zonaScelta = (valore: string) => (valore.startsWith(ZONA) ? valore.slice(ZONA.length) : "");
