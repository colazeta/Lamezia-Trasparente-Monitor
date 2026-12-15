import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_12_ADDIS_PUBLIC_WORKS: readonly EvidenceIntervention[] = [
  {
    "id": "addis-ababa-upsnp-public-works-2017",
    "title": "Addis Abeba: lavori pubblici di quartiere e sostegno al reddito delle famiglie vulnerabili",
    "authority": "Addis Ababa City Administration e woredas; Governo dell’Etiopia e Banca Mondiale (UPSNP, P151712)",
    "territory": "Addis Abeba, 90 woredas ammissibili alla prima fase",
    "country": "Etiopia",
    "implementationYear": "2017–2018 (prima fase valutata); sorteggio novembre 2016; progetto originario chiuso il 10 ottobre 2022",
    "problem": "Povertà urbana, lavoro a basso reddito e carenze nella manutenzione e qualità degli spazi di quartiere.",
    "measure": "Impiego temporaneo retribuito in microinterventi di quartiere: pulizia, drenaggio, raccolta rifiuti e cura del verde; sostegno monetario distinto per famiglie impossibilitate a lavorare.",
    "mechanism": "Il reddito da lavoro pubblico sostiene le famiglie e produce servizi collettivi; il salario pubblico può sostituire ore di lavoro privato e modificare salari e flussi pendolari. La valutazione separa gli effetti diretti dalle ricadute modellizzate.",
    "population": "90 distretti su 116, con povertà superiore al 20%; 35 assegnati alla prima fase e 55 alla fase successiva. Baseline 6.096 famiglie, 5.912 ritrovate; Tabella 2: 19.442 osservazioni individuali per il lavoro e 5.712 per la qualità del quartiere.",
    "primaryArea": "welfare_inclusione_servizi_sociali",
    "secondaryAreas": [
      "sviluppo_economico_commercio_lavoro",
      "rifiuti_pulizia_urbana",
      "urbanistica_rigenerazione"
    ],
    "interventionTypes": [
      "servizio_diretto",
      "incentivo_economico",
      "partecipazione_codesign",
      "targeting_data_analytics"
    ],
    "tools": [
      "selezione territoriale e comunitaria",
      "microprogetti di manutenzione",
      "retribuzione tramite conto bancario",
      "introduzione scaglionata",
      "monitoraggio delle ore di lavoro e indagini sui residenti"
    ],
    "territorialScale": "Quartieri e intera rete urbana di mercati del lavoro",
    "interventionStatus": "Effettivamente implementato; progetto originario P151712 concluso nel 2022. Non verificata la configurazione operativa nel 2026.",
    "evaluationMethod": "RCT stratificato per 10 sub-city, sorteggio pubblico dei quartieri; ITT con controlli baseline, effetti fissi e errori cluster per woreda. Per salari: esposizione shift-share costruita sui flussi pendolari iniziali, ricentrata mediante 2.000 randomizzazioni; modello di equilibrio spaziale per estensione a piena scala e welfare.",
    "comparator": "Quartieri ammissibili con attivazione differita di circa un anno; stime salariali di esposizione confrontano mercati del lavoro a diversa esposizione alla riduzione di offerta privata.",
    "outcomes": [
      "qualità del quartiere percepita",
      "ore di lavoro pubblico e privato",
      "ore di lavoro complessive",
      "salari orari privati",
      "benessere modellizzato"
    ],
    "results": "L’indice di qualità percepita migliora anche tra famiglie non ammissibili. Le ore di impiego pubblico sostituiscono in larga parte ore di lavoro privato; nessun incremento significativo delle ore totali. Le stime salariali e di welfare a pieno regime dipendono dal modello e dal contesto.",
    "effectSize": "Manoscritto accettato, Tab. 2: indice qualità +0,570 DS (SE 0,077), famiglie ammissibili +0,603 DS (SE 0,083), non ammissibili +0,543 DS (SE 0,085). Ore pubbliche +4,6 pp, private −4,7 pp, totali −0,1 pp (non significativo), normalizzate su 48 ore settimanali. Tab. 3 col. 4: coefficiente log-salario 0,186 (SE 0,074; p randomization inference 0,013); gli autori riportano +18,6% a pieno regime, non un confronto osservato post-estensione. Welfare per i poveri circa sei volte i benefici diretti secondo il modello.",
    "evidenceStrength": "forte",
    "costsRequirements": "60 birr/giorno nel periodo valutato, fino a 60 giorni per adulto (max 240 giorni per famiglia/anno), tre anni con progressiva riduzione. IEG riporta costo effettivo complessivo del programma originario in 11 città: 437,8 mln USD, non costo del trial o della sola manutenzione. Necessari supervisione, sicurezza, materiali, pagamenti, targeting e coordinamento con servizi ordinari.",
    "limitations": [
      "Qualità del quartiere autoriferita; non misurazione tecnica indipendente delle opere.",
      "Follow-up sperimentale circa un anno; persistenza non identificata dalla stima ITT.",
      "Stime di piena estensione e welfare dipendono dalle ipotesi del modello; welfare riguarda popolazione povera nelle aree ammissibili, non intera città.",
      "Salari e istituzioni del lavoro differiscono dal contesto italiano; microdati non rianalizzati. Versione accettata verificata, PDF editoriale non accessibile."
    ],
    "unintendedEffects": "Sostituzione documentata di ore di lavoro privato; nessun incremento netto significativo delle ore totali. Monitorare concorrenza con lavoro ordinario, costi, sicurezza, inclusione di chi non può lavorare; effetti per imprese e bilancio complessivo non stimati come beneficio netto.",
    "primarySource": {
      "label": "World Bank IEG — Implementation Completion Report Review, P151712",
      "url": "https://documents1.worldbank.org/curated/en/099101623190021681/pdf/P1517120286a28067099a90be9989b54fad.pdf"
    },
    "evaluationStudies": [
      {
        "label": "American Economic Review — Franklin et al. (2024)",
        "url": "https://doi.org/10.1257/aer.20220471",
        "doi": "10.1257/aer.20220471",
        "citation": "Franklin, S., Imbert, C., Abebe, G., Mejia-Mantilla, C. (2024). Urban Public Works in Spatial Equilibrium: Experimental Evidence from Ethiopia. AER 114(5), 1382–1414. Manoscritto accettato, Tabelle 2 e 3."
      },
      {
        "label": "Warwick — manoscritto accettato integrale",
        "url": "https://wrap.warwick.ac.uk/id/eprint/182494/1/WRAP-Urban-public-works-spatial-equilibrium-24.pdf",
        "citation": "Versione 2 novembre 2023; Tabelle 2 e 3 verificate visivamente."
      },
      {
        "label": "World Bank — progetto UPSNP P151712",
        "url": "https://projects.worldbank.org/en/projects-operations/project-detail/P151712",
        "citation": "Documentazione istituzionale; non stima causale indipendente."
      }
    ],
    "lastVerifiedAt": "2026-12-12",
    "transferabilityItaly": "Trasferibile il principio di progettare congiuntamente inclusione e servizi di quartiere, non le condizioni retributive o obblighi etiopi. I PUC italiani sono gratuiti e non costituiscono rapporto di lavoro; verificare strumenti di inclusione lavorativa retribuita, competenze regionali e obblighi contrattuali, senza sostituire personale o affidamenti ordinari.",
    "lameziaAdaptation": "Censire microaree e manutenzioni aggiuntive, progettare con Ambito sociale, centri per l’impiego e gestori un pilota di inserimento lavorativo in forma legalmente consentita, con formazione e tutela. Distinguere progetti utili alla collettività (PUC) da rapporti retribuiti. Valutare qualità oggettiva e percepita, ore lavorate nette, transizioni lavorative e costi, mediante introduzione scaglionata fra aree comparabili. Nessuna stima locale applicando le percentuali etiopi.",
    "implementability": "strutturale",
    "capacityDataNeeds": [
      "inventario georeferenziato microinterventi e contratti ordinari",
      "dati sociali aggregati e situazione lavorativa iniziale",
      "tutor, sicurezza e coperture assicurative",
      "rilevazione standardizzata qualità del quartiere",
      "ore lavorate per settore e transizioni occupazionali",
      "costi incrementali, criteri di eleggibilità e protocollo di valutazione"
    ],
    "tags": [
      "Etiopia",
      "Addis Abeba",
      "UPSNP",
      "cash-for-work",
      "RCT",
      "manutenzione",
      "spillover",
      "inclusione lavorativa"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-12",
        "note": "Parallel Search discovery ed espansione; articolo AER e manoscritto accettato Warwick, Tabelle 2 e 3 verificate visivamente; IEG revisione conclusiva verificata. Deduplicazione mirata tramite aggregatore, base, modulo daily e ricerche nel codice e nelle PR per luogo, programma e DOI; scansione completa interrotta per limite chiamate. Evidenza forte per ITT sulla qualità percepita, non per previsioni trasferite o welfare modellizzato."
      }
    ]
  }
];
