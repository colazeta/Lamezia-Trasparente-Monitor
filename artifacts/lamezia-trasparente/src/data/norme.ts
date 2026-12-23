import indice from "../../../../data/public/norme/indice.json";
import type { Atto, VoceIndice } from "@/lib/norme/tipi";

export const vociNorme = indice.voci as VoceIndice[];

const giorno = new Intl.DateTimeFormat("it-IT", {
  timeZone: "UTC",
  day: "numeric",
  month: "long",
  year: "numeric",
});
export const dataEstesa = (data: string) => giorno.format(new Date(data));

const ORGANO: Record<Atto["organo"], string> = {
  consiglio: "Consiglio",
  giunta: "Giunta",
  commissario: "Commissario prefettizio",
};
export const nomeAtto = ({ organo, numero }: Pick<Atto, "organo" | "numero">) =>
  `${ORGANO[organo]} n.\u00a0${numero}`;

export const nomeArticolo = (id: string) =>
  id.startsWith("allegato-") ? id.replace("allegato-", "Allegato ") : `Art. ${id}`;

/** I PDF scrivono le rubriche in maiuscolo: qui si leggono come frasi. */
export function rubricaLeggibile(rubrica: string | null | undefined): string {
  if (!rubrica || rubrica !== rubrica.toLocaleUpperCase("it"))
    return rubrica ?? "";
  const testo = rubrica
    .toLocaleLowerCase("it")
    .replace(/([a-z])a'(?=\s|$)/g, "$1à")
    .replace(/\bcomune\b/g, "Comune")
    .replace(/\btari\b/g, "TARI");
  return testo.charAt(0).toLocaleUpperCase("it") + testo.slice(1);
}

/** "artt. 21, 23 e allegato 1" */
export function elencoArticoli(ids: string[]): string {
  const articoli = ids.filter((id) => !id.startsWith("allegato-"));
  const allegati = ids
    .filter((id) => id.startsWith("allegato-"))
    .map((id) => id.replace("-", " "));
  const testo = articoli.length
    ? `${articoli.length > 1 ? "artt." : "art."} ${articoli.join(", ")}`
    : "";
  return [testo, ...allegati].filter(Boolean).join(" e ");
}

/** Una sola voce per norma, con il primo e l'ultimo atto. */
export function elencoNorme() {
  const norme = new Map<string, VoceIndice[]>();
  for (const voce of vociNorme)
    norme.set(voce.norma, [...(norme.get(voce.norma) ?? []), voce]);
  return [...norme.values()].map((voci) => ({
    id: voci[0].norma,
    titolo: voci[0].titolo,
    testi: voci.filter(({ versione }) => versione).length,
    primo: voci[0],
    ultimo: voci[voci.length - 1],
  }));
}

/**
 * Dal lato dell'atto: quali norme ha cambiato. L'identità è il record
 * dell'Albo oppure la terna organo, numero e data; mai il solo oggetto.
 */
export function normeCambiateDa(atto: {
  publicId: string;
  organ: string;
  actNumber: string | null;
  actDate: string | null;
}): VoceIndice[] {
  return vociNorme.filter(
    (voce) =>
      (voce.albo_id !== null && voce.albo_id === atto.publicId) ||
      (voce.organo === atto.organ &&
        voce.numero === atto.actNumber &&
        voce.data === atto.actDate?.slice(0, 10)),
  );
}
