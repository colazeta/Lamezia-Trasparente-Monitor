import perla from "./incarichiConsulenze.perla.json";

export interface IncaricoConsulenza {
  /** UUID della comunicazione. Non identifica il percettore. */
  id: string;
  name: string | null;
  operatorKey: string | null;
  title: string;
  /** Compenso dichiarato in euro, con periodicità non specificata. */
  amount: number | null;
  date: string | null;
  url: string;
  reference?: string;
  year: number;
}

export const anniConsultatiPerla: readonly number[] = perla.years;
export const perlaConsultataIl = perla.checkedOn;

/** Il portale supporta la ricerca per ente, tipologia e anno. */
export function perlaUrl(year: number): string {
  return `https://consulentipubblici.dfp.gov.it/?ente=DFP00011199&tipologiasoggetto=CCE&anno=${year}`;
}

// Dipartimento della funzione pubblica, Consulenti Pubblici, CC BY-SA 4.0.
// Oggetti abbreviati. Metodo e cautele in docs/contracts/consulenze-perlapa.md.
export const incarichiConsulenze: readonly IncaricoConsulenza[] = perla.rows.map((row) => {
  const year = Number(row.date.slice(0, 4));
  return { ...row, year, operatorKey: null, url: perlaUrl(year) };
});
