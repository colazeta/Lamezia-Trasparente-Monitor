import { linkFonte } from "../piao/fonti";
import documenti from "./documenti.json";
import { andamento, type Serie } from "./tipi";
import type { ProvaFattuale } from "./fatto";

// Un rinvio, un atto successivo o il contatore della rubrica non chiudono la verifica.
// La redazione deve collegare espressamente la fonte di ritorno al fatto cercato.
type Documento = (typeof documenti)[number];
const domande = [
  {
    id: "seguito-anac",
    scheda: "APP-09",
    rubrica: "4660",
    periodo: "Dal 23 luglio 2025",
    titolo: "Servizi legali · ANAC 335/2025",
    domanda: "È documentato il riscontro ad ANAC?",
    avvio: ["anac-335", "elenco-235"],
    dal: "2025-07-23",
    atteso: "risposta-anac-335",
    fatto: "Elenco approvato. Risposta ad ANAC da reperire.",
    regola:
      "Serve un riscontro datato riferito alla delibera 335/2025, con trasmissione documentata.",
    limite:
      "L’elenco dei professionisti non dimostra l’invio né la rotazione degli incarichi.",
    prossimo:
      "Cercare gli estremi di invio della risposta e gli atti correttivi.",
  },
  {
    id: "seguito-piao",
    scheda: "GOV-02",
    rubrica: "4670",
    periodo: "Riesame 2023 → PIAO 2026–2028",
    titolo: "Processi a rischio · PIAO 2026–2028",
    domanda: "La nuova mappatura è consultabile?",
    avvio: ["riesame-2023", "richiamo-241"],
    dal: "2026-09-30",
    atteso: "mappa-piao-2026",
    fatto: "Il piano è richiamato in una determina. Mappatura da reperire.",
    regola:
      "Richiedere la mappa dei processi allegata al piano approvato dalla Giunta con delibera 241/2026.",
    limite:
      "La disponibilità della mappa non dimostra copertura integrale o attuazione.",
    prossimo:
      "Raccordare gli allegati 5 e 6 e verificare la validazione del modello unico.",
  },
  {
    id: "seguito-accessi",
    scheda: "FOI-01",
    rubrica: "4642",
    periodo: "Primo semestre 2026",
    titolo: "Registro degli accessi · I semestre 2026",
    domanda: "Sono pubblicati gli esiti delle istanze del semestre?",
    avvio: ["registro-dichiarato", "regola-accessi"],
    dal: "2026-06-30",
    atteso: "registro-2026-1",
    fatto: "Registro dichiarato. Prospetto semestrale da reperire.",
    regola:
      "Individuare il prospetto oscurato per il semestre, con date ed esiti o esplicita assenza di istanze.",
    limite:
      "Un elenco vuoto non prova che il registro manchi o che non vi siano istanze.",
    prossimo:
      "Cercare il prospetto anche negli allegati e negli archivi precedenti.",
  },
  {
    id: "seguito-controlli",
    scheda: "CTL-03",
    rubrica: "4604",
    periodo: "Relazione di fine mandato 2025",
    titolo: "Controlli successivi · fine mandato",
    domanda: "Il campione di atti controllati è ricostruibile?",
    avvio: ["controlli-dichiarati"],
    dal: "2025-03-24",
    atteso: "campione-fine-mandato-2025",
    fatto: "Controlli dichiarati. Consistenza del campione da reperire.",
    regola:
      "Individuare il rendiconto del periodo con universo, quantità e criteri di campionamento.",
    limite:
      "Il resoconto generale non permette di stimare la copertura dei controlli.",
    prossimo: "Cercare la sintesi aggregata delle estrazioni e degli esiti.",
  },
];

export function fattiSeguiti(
  serie: Serie,
  fonti: Documento[] = documenti,
): ProvaFattuale[] {
  for (const f of fonti)
    if (
      f.passaggio &&
      !domande.some(
        (d) =>
          d.scheda === f.scheda &&
          [...d.avvio, d.atteso].includes(f.passaggio!),
      )
    )
      throw Error("Collegamento non riconosciuto");
  return domande.map((d) => {
    const voci = fonti.filter((f) => f.scheda === d.scheda);
    const cerca = (k: string) => {
      const r = voci.filter((f) => f.passaggio === k);
      if (r.length > 1 || (r[0] && !r[0].data))
        throw Error("Collegamento ambiguo o privo di data");
      return r[0];
    };
    const avvio = d.avvio.map((k) => {
      const f = cerca(k);
      if (!f) throw Error("Manca la fonte iniziale " + k);
      return f;
    });
    const ritorno = cerca(d.atteso);
    if (
      ritorno &&
      (ritorno.tipo !== "documento" ||
        ritorno.livello !== "atto" ||
        ritorno.data < d.dal ||
        (d.id === "seguito-piao" &&
          (ritorno.data !== d.dal || ritorno.url !== linkFonte("a6"))) ||
        avvio.some((a) => a.url.split("#")[0] === ritorno.url.split("#")[0]))
    )
      throw Error("Seguito senza prova autonoma");
    const rubrica = serie.fonti.find(
      (f) => f.id === d.rubrica && f.schede.includes(d.scheda),
    );
    if (!rubrica) throw Error("Rubrica del seguito mancante");
    const lettura = andamento(serie, d.rubrica).tentativo;
    const { id, scheda, domanda, periodo, regola, limite, prossimo } = d;
    return {
      id,
      scheda,
      domanda,
      periodo,
      regola,
      limite,
      prossimo,
      unita: "seguiti",
      perimetro: d.titolo,
      fonti: [
        {
          titolo:
            rubrica.titolo +
            (lettura?.totale == null
              ? " · lettura indisponibile"
              : " · " + lettura.totale + " voci al " + lettura.data),
          url: rubrica.url,
        },
      ],
      casi: [
        {
          id: d.avvio[0],
          evento: d.dal,
          titolo: d.titolo,
          stato: ritorno ? "riscontrato" : "non_osservabile",
          fatto: ritorno?.fatto ?? d.fatto,
          atti: [
            ...avvio,
            ...(ritorno ? [ritorno] : []),
            ...(ritorno && d.id === "seguito-piao"
              ? [
                  {
                    titolo: "Giunta 241 · approvazione, p. 5",
                    data: d.dal,
                    url: linkFonte("approvazione", 5),
                    copia: undefined,
                  },
                  {
                    titolo:
                      "Piano iniziale · conferma e sperimentazione, p. 17",
                    data: d.dal,
                    url: linkFonte("origine", 17),
                    copia: undefined,
                  },
                  {
                    titolo: "Allegato 5 · ufficio anticorruzione",
                    data: d.dal,
                    url: linkFonte("a5"),
                    copia: undefined,
                  },
                ]
              : []),
          ].map(({ titolo, url, data, copia }) => ({
            titolo,
            url: copia ?? url,
            data,
          })),
        },
      ],
    } satisfies ProvaFattuale;
  });
}
