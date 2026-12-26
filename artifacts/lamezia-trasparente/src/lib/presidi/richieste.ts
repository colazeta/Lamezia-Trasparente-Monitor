// Elenco chiuso. L'URL può selezionare una traccia, mai il contenuto della bozza.
// Le tracce riguardano solo atti pubblicabili. Un test le confronta con il repertorio.
type Traccia = {
  titolo: string;
  documento: string;
  periodo: string | null; // se assente, serve il CIG indicato dall'utente
  ufficio: string;
  dettagli: string;
};

const contratto = (titolo: string, documento: string): Traccia => ({
  titolo,
  documento,
  periodo: null,
  ufficio: "Ufficio competente per il contratto indicato",
  dettagli:
    "Per la sola procedura identificata dal CIG indicato, limitatamente alle parti accessibili. Sono esclusi dati personali non necessari, coordinate bancarie e informazioni riservate.",
});

const tracce = new Map<string, Traccia>([
  [
    "APP-04",
    {
      titolo: "Programmazione dei lavori pubblici",
      documento:
        "Elenco annuale dei lavori pubblici del Comune con l’ultima variazione approvata, se presente",
      periodo: "Annualità 2026 del programma 2026–2028",
      ufficio: "Ufficio lavori pubblici",
      dettagli:
        "Si chiede l’elenco nell’ultima versione approvata per l’annualità indicata, compresi gli estremi del relativo provvedimento.",
    },
  ],
  [
    "APP-06",
    contratto(
      "Responsabile della procedura",
      "Provvedimento di nomina del RUP per la procedura indicata",
    ),
  ],
  [
    "APP-08",
    contratto(
      "Scelta della procedura",
      "Decisione di contrarre o atto equivalente per la procedura indicata",
    ),
  ],
  [
    "APP-09",
    {
      titolo: "Riscontro del Comune ad ANAC",
      documento:
        "Nota di riscontro del Comune alla delibera ANAC n. 335 del 23 luglio 2025 sugli affidamenti dei servizi legali, se trasmessa",
      periodo: "Dal 23 luglio 2025 alla data della richiesta",
      ufficio: "Avvocatura comunale o Segreteria generale",
      dettagli:
        "La richiesta riguarda la sola risposta istituzionale sulle eventuali misure correttive, esclusi pareri legali, atti difensivi, dati personali e contenuti riservati.",
    },
  ],
  [
    "APP-11",
    {
      titolo: "Criteri di campionamento",
      documento:
        "Atto di definizione dei criteri per il controllo a campione delle dichiarazioni negli affidamenti diretti di minore importo, se adottato",
      periodo: "Criteri applicabili nel 2026",
      ufficio: "Ufficio contratti",
      dettagli:
        "Si richiede il solo atto generale. Sono esclusi i nominativi, le dichiarazioni dei singoli operatori e i fascicoli di verifica.",
    },
  ],
  [
    "APP-14",
    contratto(
      "Avvio dell’esecuzione",
      "Verbale di consegna o di avvio della prestazione ed eventuale provvedimento che autorizza l’esecuzione anticipata",
    ),
  ],
  [
    "APP-18",
    contratto(
      "Chiusura del contratto",
      "Certificato di collaudo, di verifica di conformità o di regolare esecuzione, secondo il documento conclusivo rilasciato",
    ),
  ],
  [
    "PAT-01",
    {
      titolo: "Casa dei Vini e dei Sapori",
      documento:
        "Provvedimento conclusivo della procedura di concessione dell’immobile per la Casa dei Vini e dei Sapori, se adottato",
      periodo: "Avviso comunale del 4 aprile 2025",
      ufficio: "Ufficio patrimonio",
      dettagli:
        "La richiesta riguarda l’esito della procedura, senza le offerte, i dati dei partecipanti o le informazioni riservate.",
    },
  ],
  [
    "URB-03",
    {
      titolo: "Convenzione e cessione delle aree",
      documento:
        "Convenzione eventualmente stipulata in attuazione della delibera di Giunta n. 216 del 24 agosto 2026, planimetria definitiva e atto di cessione se esistente",
      periodo: "Dal 24 agosto 2026 alla data della richiesta",
      ufficio: "Settore Governo del territorio",
      dettagli:
        "Limitatamente alle superfici e agli obblighi di cessione al Comune, con esclusione dei dati personali e delle parti riservate.",
    },
  ],
  [
    "CONF-01",
    {
      titolo: "Elenco dei beni confiscati trasferiti",
      documento:
        "Ultima versione disponibile dell’elenco comunale dei beni confiscati trasferiti al Comune di Lamezia Terme",
      periodo: "Ultimo aggiornamento disponibile alla data della richiesta",
      ufficio: "Ufficio patrimonio",
      dettagli:
        "Si chiede la versione pubblicabile con destinazione e utilizzo, ove indicati. Sono esclusi dati personali, ubicazioni sensibili e informazioni che possano identificare persone protette.",
    },
  ],
  [
    "CONF-02",
    {
      titolo: "Esito della concessione gratuita",
      documento:
        "Provvedimento conclusivo della procedura per la concessione gratuita del bene confiscato oggetto dell’avviso comunale del 15 settembre 2026, se adottato",
      periodo: "Avviso comunale del 15 settembre 2026",
      ufficio: "Ufficio patrimonio",
      dettagli:
        "La richiesta riguarda solo l’esito pubblicabile. Sono esclusi i dossier dei partecipanti, le ubicazioni sensibili e i dati personali.",
    },
  ],
  [
    "SPL-02",
    {
      titolo: "Ricognizione sui servizi locali",
      documento:
        "Relazione comunale sulla situazione gestionale dei servizi pubblici locali, se approvata",
      periodo: "Ricognizione annuale 2025",
      ufficio: "Ufficio competente per i servizi pubblici locali",
      dettagli:
        "Si chiede la relazione riferita alla ricognizione indicata, nelle sole parti accessibili, senza dati personali o informazioni commerciali riservate.",
    },
  ],
  [
    "SOC-02",
    {
      titolo: "Seguito della revisione delle partecipazioni",
      documento:
        "Relazione sull’attuazione delle eventuali misure di razionalizzazione delle partecipazioni di cui alla deliberazione consiliare n. 169 del 31 dicembre 2024, se predisposta",
      periodo: "Ciclo di revisione successivo alla deliberazione n. 169/2024",
      ufficio: "Ufficio partecipate",
      dettagli:
        "Si richiede il documento di attuazione nelle parti accessibili, escludendo dati personali e informazioni societarie riservate.",
    },
  ],
  [
    "SPL-03",
    {
      titolo: "Seguito della ricognizione sui servizi cimiteriali",
      documento:
        "Eventuali atti di indirizzo, piani di intervento e verifiche sugli esiti relativi alle carenze indicate nella ricognizione allegata alla delibera consiliare n. 169 del 31 dicembre 2024",
      periodo: "Dal 1° gennaio 2025 alla data della richiesta",
      ufficio: "Ufficio competente per i servizi cimiteriali",
      dettagli:
        "Limitatamente agli atti già formati su obiettivi, tempi e risultati, escluse informazioni individuali, dati personali e parti riservate.",
    },
  ],
  [
    "GOV-02",
    {
      titolo: "Mappatura dei processi nel PIAO",
      documento:
        "Allegato sulla mappatura dei processi e delle misure di prevenzione della corruzione del PIAO comunale, se adottato",
      periodo: "PIAO 2026–2028, ultima versione approvata",
      ufficio:
        "Responsabile della prevenzione della corruzione e della trasparenza",
      dettagli:
        "Si richiede la mappatura già predisposta, anche se inclusa nella sezione rischi corruttivi e trasparenza. Sono esclusi fascicoli individuali e contenuti riservati.",
    },
  ],
  [
    "COO-01",
    {
      titolo: "Esiti della consultazione sul PIAO",
      documento:
        "Documento di sintesi degli esiti della consultazione pubblica per il PIAO 2026–2028, se predisposto",
      periodo: "Consultazione avviata con l’avviso dell’11 novembre 2025",
      ufficio:
        "Responsabile della prevenzione della corruzione e della trasparenza",
      dettagli:
        "Sono esclusi i singoli contributi, i dati personali e i recapiti dei partecipanti.",
    },
  ],
]);

export function richiestaPresidio(codice: string) {
  return tracce.get(codice);
}
