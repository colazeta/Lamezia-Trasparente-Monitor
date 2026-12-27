/** Un comma, una riga di tabella o una voce d'elenco: l'unità minima di confronto. */
export type Blocco = {
  /** "1", "1 bis", "a"… oppure null se il blocco non è numerato. */
  segno: string | null;
  testo: string;
};

export type Articolo = {
  /** "23" per gli articoli, "allegato-1" per gli allegati. */
  id: string;
  rubrica: string | null;
  blocchi: Blocco[];
};

export type Versione = {
  id: string;
  /** Atto che ha approvato questo testo. */
  atto: string;
  fonte_url: string;
  /** Impronta del PDF da cui è stato letto il testo. */
  sha256: string;
  articoli: Articolo[];
};

export type Atto = {
  id: string;
  organo: "consiglio" | "giunta" | "commissario";
  numero: string;
  data: string;
  /** Record dell'archivio dell'Albo, quando l'atto è stato acquisito. */
  albo_id: string | null;
  documento_url: string | null;
  /**
   * Articoli che il dispositivo dell'atto indica come modificati.
   * null: il dispositivo non è stato ancora letto.
   */
  articoli_dichiarati: string[] | null;
};

/** Avvertenza redazionale su un articolo, mostrata accanto al confronto. */
export type Nota = { versione: string; articolo: string; testo: string };

export type Norma = {
  schema_version: "norme.v1";
  id: string;
  titolo: string;
  descrizione: string;
  estratto_il: string;
  /** Dal più vecchio al più recente. */
  atti: Atto[];
  versioni: Versione[];
  note: Nota[];
};

export type VoceIndice = {
  norma: string;
  titolo: string;
  atto: string;
  organo: Atto["organo"];
  numero: string;
  data: string;
  albo_id: string | null;
  /** Versione introdotta dall'atto; null se il testo non è pubblicato. */
  versione: string | null;
  articoli: string[];
};
