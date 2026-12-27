import { z } from "zod";

// Solo atti pubblici già esaminati. Il dominio ammesso è necessario ma non
// garantisce l'accessibilità dell'atto o la pertinenza al requisito.
const istituzioni = [
  "comune.lamezia-terme.cz.it",
  "lamezia-terme-api.municipiumapp.it",
  "lameziaterme.trasparenza-valutazione-merito.it",
  "albo.tinnvision.cloud",
  "anticorruzione.it",
  "anbsc.it",
  "corteconti.it",
  "dfp.gov.it",
  "giustizia-amministrativa.it",
  "garanteprivacy.it",
  "interno.gov.it",
  "prefettura.it",
];
const fontePubblica = z.string().refine((value) => {
  if (!/^https:\/\/[^\s\\]+$/.test(value) || !URL.canParse(value)) return false;
  const url = new URL(value);
  return (
    url.pathname !== "/" &&
    !url.username &&
    !url.password &&
    !url.port &&
    istituzioni.some(
      (d) => url.hostname === d || url.hostname.endsWith("." + d),
    )
  );
}, "Serve un riferimento HTTPS puntuale a un atto istituzionale");
const testo = z.string().trim().min(1).max(900);
const data = z.string().date();
const codice = z.string().regex(/^[A-Z0-9._/-]{1,60}$/);
const verifica = z
  .object({
    scheda: codice,
    versioneScheda: testo,
    requisito: testo,
    ambito: z.enum(["fascicolo", "ente-periodo"]),
    periodo: testo,
    unita: codice,
    versione: z.number().int().positive(),
    evento: data,
    osservata: data,
    applicabilita: z.enum([
      "maturata",
      "non dovuta",
      "incerta",
      "non applicabile",
    ]),
    termine: data.nullable(),
    regola: testo, // disciplina al momento del fatto e calcolo del termine
    competenza: testo,
    eccezioni: testo,
    visibilita: z.literal("P"),
    fonte: fontePubblica,
    fatto: testo,
    spiegazioni: testo,
    prova: z.enum(["atto", "accertamento", "insufficiente"]),
    accertamento: z
      .object({ autorita: testo, estremi: testo, data })
      .strict()
      .optional(),
    riscontro: z.enum(["positivo", "negativo"]).nullable(),
    lacuna: testo.nullable(),
    criticita: testo.nullable(),
    maturita: z.number().int().min(0).max(4).nullable(),
    motivazioneMaturita: testo.nullable(),
    responsabile: testo,
    rimedio: testo,
    seguito: z
      .object({ data, fonte: fontePubblica, riscontro: testo })
      .strict()
      .nullable(),
    avvioRiesame: data.nullable(),
    N: z.number().int().nonnegative().nullable(),
    // Codici redazionali distinti. Restano esclusi dalla proiezione.
    revisori: z.tuple([codice, codice]),
    approvata: data,
  })
  .strict();

export type Verifica = z.infer<typeof verifica>;
type Conformita =
  | "conforme"
  | "non conforme"
  | "non determinabile"
  | "non applicabile";
export type Esito = Omit<Verifica, "revisori"> & {
  conformita: Conformita | null;
  agenda: { data: string; azione: string }[];
};

function richiedi(ok: boolean, motivo: string): asserts ok {
  if (!ok) throw new Error("Verifica presìdi non valida. " + motivo);
}

// §10.2. Date orientative, mai usate come termini legali. Se il mese di
// arrivo è più corto si prende il suo ultimo giorno (anche per il 29/2).
function agenda(avvio: string | null) {
  if (!avvio) return [];
  const [anno, mese, giorno] = avvio.split("-").map(Number);
  function tappa(azione: string, giorni: number, mesi = 0) {
    const ultimo = new Date(Date.UTC(anno, mese + mesi, 0)).getUTCDate();
    const t = Date.UTC(
      anno,
      mese - 1 + mesi,
      Math.min(giorno, ultimo) + giorni,
    );
    return { data: new Date(t).toISOString().slice(0, 10), azione };
  }
  return [
    tappa("Effetti immediati e tutela delle persone", 0),
    tappa("Diagnosi preliminare", 30),
    tappa("Eventuale piano correttivo", 60),
    tappa("Rendicontazione istituzionale", 90),
    tappa("Verifica dell’attuazione", 0, 6),
    tappa("Riesame dei rimedi", 0, 12),
  ];
}

function esamina(record: Verifica, obbligo: boolean, oggi: string): Esito {
  const { revisori, ...v } = verifica.parse(record);
  richiedi(revisori[0] !== revisori[1], "Servono due letture distinte.");
  richiedi(
    v.evento <= v.osservata &&
      v.osservata <= v.approvata &&
      v.approvata <= oggi,
    "Cronologia incoerente.",
  );
  for (const t of [v.seguito?.data, v.avvioRiesame]) {
    richiedi(
      !t || (t >= v.evento && t <= v.osservata),
      "Data del seguito o del riesame incoerente.",
    );
  }
  // Nessun caso protetto, neppure se ne viene indicato un codice anonimo.
  richiedi(
    !/^(AML|WHB)-/.test(v.scheda) || v.ambito === "ente-periodo",
    "Per i canali protetti sono ammessi solo riscontri organizzativi.",
  );
  const maturata = v.applicabilita === "maturata";
  if (maturata || v.applicabilita === "non dovuta") {
    richiedi(
      v.termine !== null &&
        v.termine >= v.evento &&
        (maturata ? v.termine <= v.osservata : v.termine > v.osservata),
      "Il termine non corrisponde allo stato alla data di osservazione.",
    );
  }
  richiedi(
    (v.prova === "accertamento") === Boolean(v.accertamento) &&
      (!v.accertamento ||
        (v.accertamento.data >= v.evento &&
          v.accertamento.data <= v.osservata)),
    "Un accertamento richiede autorità, estremi e data dell’atto pubblico.",
  );
  const carente = v.prova === "insufficiente";
  richiedi(
    carente === Boolean(v.lacuna),
    "Distinguere lacuna informativa ed evidenza sostanziale.",
  );
  richiedi(
    (v.riscontro !== null) === (maturata && !carente),
    "Il riscontro richiede applicabilità, termine maturato ed evidenza.",
  );
  richiedi(
    (v.maturita !== null) === Boolean(v.motivazioneMaturita),
    "Il livello di maturità richiede una motivazione.",
  );
  if (v.criticita || v.maturita !== null) {
    richiedi(
      maturata && !carente,
      "Il giudizio organizzativo richiede riscontri documentati.",
    );
  }
  if ((v.riscontro === "negativo" && obbligo) || v.maturita === 0) {
    richiedi(
      v.accertamento !== undefined &&
        v.termine !== null &&
        v.accertamento.data >= v.termine,
      "Serve un accertamento pubblico esplicito a termine maturato.",
    );
  }
  const conformita = !obbligo
    ? null
    : v.applicabilita === "non applicabile"
      ? "non applicabile"
      : v.riscontro === "positivo"
        ? "conforme"
        : v.riscontro === "negativo"
          ? "non conforme"
          : "non determinabile";
  return { ...v, conformita, agenda: agenda(v.avvioRiesame) };
}

function riepiloga(gruppo: Esito[]) {
  const { scheda, versioneScheda, requisito, ambito, periodo, N } = gruppo[0];
  const conta = (stato: Verifica["applicabilita"]) =>
    gruppo.filter((v) => v.applicabilita === stato).length;
  const maturate = conta("maturata");
  // Il perimetro dichiarato deve essere enumerato anche per le unità
  // indeterminate. Mai estrapolare dall'insieme dei documenti reperiti.
  richiedi(
    gruppo.every((v) => v.N === N) && (N === null || N === maturate),
    "Il denominatore dichiarato non coincide con le unità maturate censite.",
  );
  const positive = gruppo.filter((v) => v.riscontro === "positivo").length;
  const negative = gruppo.filter((v) => v.riscontro === "negativo").length;
  const osservabili = positive + negative;
  const indeterminate = maturate - osservabili;
  const intervallo: [number, number] | null = N
    ? [positive / N, (positive + indeterminate) / N]
    : null;
  return {
    scheda,
    versioneScheda,
    requisito,
    ambito,
    periodo,
    N,
    maturate,
    osservabili,
    positive,
    negative,
    indeterminate,
    nonApplicabili: conta("non applicabile"),
    incerte: conta("incerta"),
    nonDovute: conta("non dovuta"),
    copertura: N ? osservabili / N : null,
    attuazione: osservabili ? positive / osservabili : null,
    intervallo,
  };
}
export type Indicatore = ReturnType<typeof riepiloga>;

/** Registro cronologico append-only. Ogni riga riguarda un solo requisito.
 * Il tempo non trasforma una valutazione precedente in un nuovo accertamento. */
export function valuta(
  schede: readonly { id: string; natura: string }[],
  registro: readonly Verifica[],
  oggi: string,
) {
  data.parse(oggi);
  const nature = new Map(schede.map((s) => [s.id, s.natura]));
  richiedi(nature.size === schede.length, "Codici scheda duplicati.");
  const ultime = new Map<string, Esito>();
  const storico: Esito[] = [];
  for (const r of registro) {
    const natura = nature.get(r.scheda);
    richiedi(Boolean(natura), "Scheda sconosciuta.");
    const v = esamina(r, natura === "obbligo", oggi);
    const chiave = JSON.stringify([
      v.scheda,
      v.requisito,
      v.ambito,
      v.periodo,
      v.unita,
    ]);
    const prima = ultime.get(chiave);
    richiedi(
      v.versione === (prima?.versione ?? 0) + 1 &&
        (!prima ||
          (prima.approvata <= v.approvata && prima.osservata <= v.osservata)),
      "Versione duplicata, mancante o fuori sequenza.",
    );
    if (prima) storico.push(prima);
    ultime.set(chiave, v);
  }
  const attuali = Array.from(ultime.values());
  const gruppi = new Map<string, Esito[]>();
  for (const v of attuali) {
    const k = JSON.stringify([
      v.scheda,
      v.versioneScheda,
      v.requisito,
      v.ambito,
      v.periodo,
    ]);
    if (!gruppi.has(k)) gruppi.set(k, []);
    gruppi.get(k)!.push(v);
  }
  return {
    attuali,
    storico,
    indicatori: Array.from(gruppi.values(), riepiloga),
  };
}
