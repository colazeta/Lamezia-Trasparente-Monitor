import indice from "../data/zoneLuoghi.json";

/**
 * La zona di analisi di ciò che ha già un posto nel sito, senza caricare la
 * carta. L’indice lo scrive scripts/build-atlante.mjs con le stesse regole
 * dell’Atlante: qui non si decide nulla.
 */
export const nomiZone: Record<string, string> = indice.nomi;
const daMappa = <T,>(m: Record<string, T>, id: string) => (Object.hasOwn(m, id) ? m[id] : undefined);

/** Una voce è una zona, o la lettera del vecchio comune se la fonte non dice altro. */
const comuni: Record<string, { nome: string; zone: string[] }> = indice.comuni;
const comprese = (voci: string[] = []) =>
  [...new Set(voci.flatMap((v) => (/^[ABC]+$/.test(v) ? [...v].flatMap((c) => comuni[c].zone) : [v])))];
const dichiarate = (voci: string[] = []) => voci.flatMap((v) =>
  /^[ABC]+$/.test(v) ? [...v].map((c) => ({ ...comuni[c], id: "" })) : [{ id: v, nome: nomiZone[v], zone: [v] }]);

/** Una via può attraversarne più d’una, dalla più grande. «A Nicastro» le prende tutte. */
export const zoneDellaCronaca = (luogo: string): string[] => comprese(daMappa<string[]>(indice.cronaca, luogo));
export const zoneDellEvento = (luogo: string): string[] => { const v = daMappa<string>(indice.eventi, luogo); return comprese(v ? [v] : []); };
export const zoneDellaProposta = (id: string): string[] => comprese(daMappa<string[]>(indice.proposte, id));
/** Il vecchio comune di un episodio di cui non si sa altro. */
export const soloComune = (luogo: string) => dichiarate(daMappa<string[]>(indice.cronaca, luogo)).find(({ id }) => !id)?.nome;
/** Come dirlo a chi legge: la zona, oppure il vecchio comune con le sue zone. */
export const doveLaCronaca = (luogo: string) => dichiarate(daMappa<string[]>(indice.cronaca, luogo));
export const doveLaProposta = (id: string) => dichiarate(daMappa<string[]>(indice.proposte, id));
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
