import snapshot from "@/data/generated/fornitoriRiscontri.json";

export interface RiscontroFornitore {
  label: string;
  source: string;
  url: string;
  checkedAt: string;
  /** Edizione osservata della white list o decisione AGCM. */
  date?: string;
  expires?: string;
  note?: string;
}

export const archivioWhiteList =
  "https://colazeta.github.io/italian-anti-mafia-whitelist/";

export const portaliFornitore = {
  whitelist: "https://prefettura.interno.gov.it/it/white-list-nazionale",
  agcm: "https://www.agcm.it/competenze/rating-di-legalita/elenco-rating",
};

const { whitelist, agcm, checkedAt } = snapshot;
const day = (value: string) => value.split("-").reverse().join("/");

export const perimetroFornitore = {
  whitelist: `Archivio di ${whitelist.authorities} autorità, con edizioni dal ${day(whitelist.first)} al ${day(whitelist.last)}, consultato il ${day(checkedAt)}. Confronto dell’identificativo numerico con il codice fiscale dell’operatore. Una domanda non dimostra l’iscrizione. La copertura è parziale.`,
  agcm: `Elenco del ${day(agcm.edition)}, consultato il ${day(checkedAt)}. Sono riportati i rating attribuiti o rinnovati con codice fiscale coincidente e scadenza oltre la data dell’elenco. Verifica gli aggiornamenti dell’Autorità.`,
};

// A filtered result only describes the corresponding edition. Never use a
// missing row to assign a status to a supplier, nor match by name in the UI.
export function riscontriFornitore(operatorKey: string): {
  whitelist: RiscontroFornitore[];
  agcm: RiscontroFornitore[];
} {
  return {
    whitelist: whitelist.records
      .filter((r) => r.operatorKey === operatorKey)
      .map((r) => ({
        label: r.label,
        source: r.source,
        url: r.url,
        checkedAt,
        date: r.date,
        expires: r.expires ?? undefined,
        note:
          `${r.register} · archivio CSV, riga ${r.row}` +
          (r.expires && r.expires < checkedAt
            ? ". La scadenza riportata precede la consultazione."
            : ""),
      })),
    agcm: agcm.records
      .filter((r) => r.operatorKey === operatorKey)
      .map((r) => ({
        label: `Rating ${r.renewed ? "rinnovato" : "attribuito"} · ${r.rating.replaceAll("*", "★")}`,
        source: `AGCM · ${r.docket}`,
        url: "https://www.agcm.it/risorse/elenco_rating.xlsx?ver=1",
        checkedAt,
        date: r.date,
        expires: r.expires,
        note: `Elenco Excel del ${day(agcm.edition)} · riga ${r.row}`,
      })),
  };
}
