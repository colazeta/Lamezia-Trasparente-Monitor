export type Riferimento = { titolo: string; url: string; data: string };
export type Misura = {
  scheda: string;
  fonte: string;
  url: string;
  osservata: string;
  periodo: string;
  titolo: string;
  valore: number;
  totale: number | null;
  unita: string;
  limite: string;
  riferimenti?: Riferimento[];
};

export type Serie = {
  fonti: { id: string; titolo: string; url: string; schede: string[] }[];
  letture: { id: string; data: string; totale: number | null }[];
};

export type Edizione = ReturnType<typeof import("./edizione").edizione>;
export type Scheda = Edizione["schede"][number];

export const funzioni: Record<string, string> = {
  AMF: "Verifiche antimafia",
  APP: "Contratti e filiere",
  AUT: "Autorizzazioni e attività economiche",
  URB: "Urbanistica",
  POL: "Polizia locale",
  PAT: "Patrimonio comunale",
  BEN: "Contributi e vantaggi economici",
  CONF: "Beni confiscati",
  SPL: "Servizi pubblici locali",
  SOC: "Società partecipate",
  GOV: "Programmazione e anticorruzione",
  ORG: "Personale, incarichi e conflitti",
  CTL: "Controlli interni",
  AML: "Antiriciclaggio",
  DAT: "Dati e riservatezza",
  FOI: "Accesso civico",
  WHB: "Segnalazioni protette",
  COO: "Cooperazione e partecipazione",
};

export const nature: Record<string, string> = {
  obbligo: "Obbligo se applicabile",
  pratica: "Buona pratica",
  facoltà: "Facoltà",
};

export function andamento(serie: Serie, id: string) {
  const letture = serie.letture
    .filter((r) => r.id === id)
    .sort((a, b) => b.data.localeCompare(a.data));
  const [ultima, precedente] = letture.filter((r) => r.totale !== null);
  const delta =
    ultima?.totale != null && precedente?.totale != null
      ? ultima.totale - precedente.totale
      : null;
  return { tentativo: letture[0], ultima, precedente, delta, letture };
}
