import type { Riferimento } from "./tipi";

// Date di proclamazione o di subentro. Il giorno del passaggio, in assenza
// dell'orario dell'atto, non viene assegnato a nessuna delle due gestioni.
export const inizioMandato = "2025-06-12";
export const ambiti = ["attuale", "precedenti", "incerti"] as const;
export type Ambito = (typeof ambiti)[number];
export type VistaMandato = Ambito | "tutti";
export const etichette: Record<VistaMandato, string> = {
  attuale: "Amministrazione attuale",
  precedenti: "Amministrazioni precedenti",
  incerti: "Non attribuibili",
  tutti: "Tutti i periodi",
};
export const fontiMandati = [
  {
    titolo: "Consiglio n. 57/2025 · proclamazione del sindaco",
    url: "https://trasparenza.tinnvision.cloud/traspamm/documenti/view/00301390795/2025/2359/DOC_2025_2359_delibera_di_Consiglio_Comunale__n._57_del_28-07-2025.pdf#page=2",
  },
  {
    titolo: "Consiglio n. 1/2021 · proclamazioni del 2019 e 2021",
    url: "https://trasparenza.tinnservice.com/traspamm/documenti/view/00301390795/2021/1561/DOC_2021_1561_AttoPubblicato_2021_2_1.pdf#page=2",
  },
  {
    titolo: "Relazione di fine mandato 2025 · gestione commissariale",
    url: "https://trasparenza.tinnvision.cloud/traspamm/documenti/view/00301390795/2025/139/DOC_2025_139_Relazione_Fine_mandato_Lamezia_Terme_signed-signed_1_signed_Marcato.pdf#page=7",
  },
  {
    titolo: "Camera, risposta 4-04204 · avvicendamenti 2015–2019",
    url: "https://documenti.camera.it/leg19/resoconti/assemblea/html/sed0458/leg.19.sed0458.allegato_b.pdf#page=26",
  },
];
export const periodi = [
  { dal: inizioMandato, nome: "Murone", fonte: 0 },
  { dal: "2021-10-15", nome: "Mascaro · rientro 2021", fonte: 1 },
  { dal: "2020-12-16", nome: "Gestione commissariale 2020–21", fonte: 2 },
  { dal: "2019-12-05", nome: "Mascaro · 2019–20", fonte: 1 },
  { dal: "2019-03-23", nome: "Commissione straordinaria · 2019", fonte: 3 },
  { dal: "2019-02-28", nome: "Mascaro · rientro 2019", fonte: 3 },
  { dal: "2017-11-23", nome: "Commissione straordinaria · 2017–19", fonte: 3 },
  { dal: "2015-06-16", nome: "Mascaro · 2015–17", fonte: 3 },
];
export function gestione(data?: string | null): {
  ambito: Ambito;
  nome: string;
} {
  if (
    !data ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data) ||
    !Number.isFinite(Date.parse(data)) ||
    new Date(data).toISOString().slice(0, 10) !== data
  )
    return { ambito: "incerti", nome: "Data non disponibile" };
  const voce = periodi.find((p) => p.dal <= data);
  if (voce?.dal === data)
    return { ambito: "incerti", nome: "Giorno di passaggio" };
  return {
    ambito: data > inizioMandato ? "attuale" : "precedenti",
    nome: voce?.nome ?? "Prima di giugno 2015",
  };
}
export type TempoCaso = {
  ambito: Ambito;
  gestione: string;
  data: string | null;
  criterio: string;
  precedente?: Riferimento;
  primaTraccia?: Riferimento;
  anagrafica?: Riferimento;
};
export function leggiMandato(v: string | null): VistaMandato {
  return v && Object.hasOwn(etichette, v) ? (v as VistaMandato) : "attuale";
}
export const suffisso = (v: VistaMandato) =>
  v === "attuale" ? "" : "&mandato=" + v;
