import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_26_ITALY_EPROCUREMENT: readonly EvidenceIntervention[] = [
  {
    "id": "italy-municipal-mandatory-eprocurement-2024-frigo-mocetti",
    "title": "Digitalizzazione obbligatoria degli appalti: trasparenza e tempi di aggiudicazione degli enti locali",
    "authority": "Stazioni appaltanti degli enti locali italiani; infrastruttura nazionale ANAC/BDNCP e piattaforme di approvvigionamento digitale certificate",
    "territory": "Enti locali italiani",
    "country": "Italia",
    "implementationYear": "2024 (obbligo dal 1 gennaio)",
    "problem": "Informazioni incomplete sulle aggiudicazioni e tempi amministrativi delle procedure di affidamento.",
    "measure": "Adozione obbligatoria della gestione digitale del ciclo dei contratti pubblici mediante piattaforme interoperabili con la BDNCP, nell'ambito della riforma nazionale applicata anche agli enti locali.",
    "mechanism": "Standardizzazione e trasmissione digitale delle informazioni, riduzione delle operazioni manuali e maggiore tracciabilità delle procedure.",
    "population": "Procedure di affidamento degli enti locali nella fascia 40.000–500.000 euro analizzata nello studio; operatori economici e utenti delle informazioni pubbliche.",
    "primaryArea": "procurement_spesa_pubblica",
    "secondaryAreas": [
      "trasparenza_integrita_anticorruzione",
      "digitalizzazione_servizi_online",
      "capacita_amministrativa_personale"
    ],
    "interventionTypes": [
      "infrastruttura_digitale",
      "regolazione",
      "modifica_organizzativa_processo",
      "informazione_trasparenza"
    ],
    "tools": [
      "Piattaforme di approvvigionamento digitale certificate",
      "BDNCP",
      "CIG",
      "Dati amministrativi ANAC"
    ],
    "territorialScale": "Comuni e altri enti locali; attuazione di una riforma nazionale",
    "interventionStatus": "Attuata dal 2024; valutazione pubblicata nel 2026",
    "evaluationMethod": "Difference-in-differences: confronto prima e dopo l'obbligo tra enti locali con diversa diffusione dell'e-procurement prima della riforma. Dati ANAC integrati con indagine IDAL della Banca d'Italia; specificazioni alternative e controlli riportati dagli autori.",
    "comparator": "Enti che utilizzavano già ampiamente l'e-procurement prima dell'obbligo, rispetto a quelli con utilizzo iniziale limitato.",
    "outcomes": [
      "Disponibilità delle informazioni sull'aggiudicazione",
      "Tempestività dell'aggiudicazione",
      "Durata della procedura",
      "Numero di offerte ammesse"
    ],
    "results": "La versione pubblicata nel 2026 documenta maggiore disponibilità delle informazioni sulle aggiudicazioni, soprattutto negli affidamenti diretti e negli enti inizialmente meno trasparenti, tempi di aggiudicazione più brevi e un incremento contenuto delle offerte ammesse.",
    "effectSize": "Versione JEBO 2026: +4–7 punti percentuali di disponibilità delle informazioni sull'aggiudicazione (baseline 54%); +2–5 punti percentuali di aggiudicazioni tempestive secondo le soglie temporali dello studio; −13–18% durata dell'aggiudicazione nelle stime che tengono conto della selezione delle procedure con durata osservabile (baseline 40 giorni); +4–6% offerte ammesse. Intervalli tra specificazioni, non intervalli di confidenza.",
    "evidenceStrength": "moderata",
    "costsRequirements": "Piattaforme certificate, interoperabilità, qualità dei dati e formazione del personale; lo studio non quantifica un costo unitario di implementazione per comune.",
    "limitations": [
      "Disegno non randomizzato; identificazione subordinata alle ipotesi DiD e assenza di shock differenziali concomitanti.",
      "La maggiore osservabilità delle aggiudicazioni può riflettere sia una migliore trasmissione dei dati sia cambiamenti nei tempi o nell'effettivo completamento delle procedure.",
      "Le analisi della durata richiedono attenzione alla selezione delle procedure con aggiudicazione osservabile.",
      "Non sono dimostrati effetti causali su corruzione, prezzi finali, qualità delle opere o esecuzione contrattuale.",
      "La pubblicazione finale è stata verificata attraverso estratti dell'editore; il working paper originale è stato consultato direttamente. Le stime delle due versioni non sono aggregate."
    ],
    "unintendedEffects": "Non quantificati in modo conclusivo. Possibili oneri di transizione e disomogeneità delle capacità amministrative da monitorare; non costituiscono effetti avversi dimostrati dallo studio.",
    "primarySource": {
      "label": "Consip — Digitalizzazione degli appalti pubblici",
      "url": "https://www.consip.it/comunicazione/approfondimenti/progetti-attivita-collaborazioni/digitalizzazione-appalti-pubblici"
    },
    "evaluationStudies": [
      {
        "label": "Articolo peer-reviewed, versione finale",
        "url": "https://doi.org/10.1016/j.jebo.2026.107587",
        "citation": "Frigo, A. e Mocetti, S. (2026), The effects of digitalization on the functioning of the public sector: Evidence from e-procurement, Journal of Economic Behavior & Organization, 246, 107587.",
        "doi": "10.1016/j.jebo.2026.107587"
      },
      {
        "label": "Corrigendum (ordine degli autori; non nuova valutazione)",
        "url": "https://doi.org/10.1016/j.jebo.2026.107668",
        "citation": "Corrigendum, Journal of Economic Behavior & Organization (2026), 107668.",
        "doi": "10.1016/j.jebo.2026.107668"
      },
      {
        "label": "Working paper originale (versione precedente, non replica indipendente)",
        "url": "https://doi.org/10.32057/0.QEF.2025.938",
        "citation": "Banca d’Italia, Questioni di Economia e Finanza n. 938 (2025).",
        "doi": "10.32057/0.QEF.2025.938"
      }
    ],
    "lastVerifiedAt": "2026-12-26",
    "transferabilityItaly": "Elevata per il monitoraggio dell'attuazione di un obbligo già vigente; non è una proposta di introdurre ex novo l'e-procurement. Gli effetti medi nazionali non sono stime locali.",
    "lameziaAdaptation": "Collegare per CIG BDNCP, albo e amministrazione trasparente; distinguere aggiudicazioni osservate, procedure ancora aperte, informazioni non collegate e dati mancanti. Monitorare tempi per classe di importo e tipo di procedura, copertura delle fonti, concorrenza ed esecuzione; non classificare l'assenza del dato come illecito.",
    "implementability": "medio_termine",
    "capacityDataNeeds": [
      "Anagrafe CIG con provenienza e date",
      "Accesso a BDNCP e atti pubblici",
      "Regole di riconciliazione e copertura",
      "Date di avvio e aggiudicazione",
      "Classificazione delle procedure e importi",
      "Indicatori di competenze amministrative e capacità di analisi"
    ],
    "tags": [
      "e-procurement",
      "ANAC",
      "BDNCP",
      "CIG",
      "difference-in-differences",
      "trasparenza",
      "tempi di aggiudicazione"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-26",
        "note": "Prima registrazione; verificati fonte istituzionale, articolo finale, working paper e corrigendum. Distinte le stime delle versioni e qualificata la trasferibilità locale."
      }
    ]
  }
];
