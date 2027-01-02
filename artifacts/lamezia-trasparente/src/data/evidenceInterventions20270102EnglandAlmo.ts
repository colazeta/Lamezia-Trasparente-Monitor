import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2027_01_02_ENGLAND_ALMO = [
  {
    "id": "england-almo-social-housing-2000-2008",
    "title": "Inghilterra — gestione dell'edilizia sociale tramite enti pubblici autonomi non profit",
    "authority": "69 amministrazioni locali inglesi aderenti al modello Arms-Length Management Organisation (ALMO); programma nazionale Decent Homes",
    "territory": "Inghilterra",
    "country": "Regno Unito",
    "implementationYear": "Adozione scaglionata dal 2001; valutazione 2000–2008",
    "problem": "Arretrato manutentivo e qualità insufficiente di parte del patrimonio abitativo pubblico.",
    "measure": "Affidare la gestione operativa degli alloggi pubblici a società non profit interamente possedute dalle amministrazioni locali, senza trasferire la proprietà degli immobili; associare il modello a investimenti e finanziamenti centrali dedicati.",
    "mechanism": "Autonomia gestionale entro un contratto di servizio, reinvestimento degli avanzi, responsabilità monitorate dal comune e rappresentanza degli inquilini negli organi di governo; risorse aggiuntive per gli investimenti.",
    "population": "Inquilini del patrimonio abitativo pubblico delle amministrazioni inglesi esaminate; panel non bilanciato di 217 amministrazioni, 69 adottanti e 148 non adottanti.",
    "primaryArea": "housing_politiche_abitative",
    "secondaryAreas": [
      "capacita_amministrativa_personale",
      "ambiente_clima_energia",
      "partecipazione_democrazia_locale"
    ],
    "interventionTypes": [
      "modifica_organizzativa_processo",
      "partecipazione_codesign",
      "incentivo_economico",
      "procurement_contract_design"
    ],
    "tools": [
      "Accordi di gestione",
      "Organi con rappresentanza di inquilini e amministrazione",
      "Piani annuali e indicatori di performance",
      "Finanziamenti centrali dedicati"
    ],
    "territorialScale": "Multi-comunale, con attuazione locale in Inghilterra",
    "interventionStatus": "Modello effettivamente adottato nel periodo storico studiato; non si assume che tutte le ALMO siano tuttora operative.",
    "evaluationMethod": "Difference-in-differences con adozione scaglionata (Callaway–Sant'Anna), event study, errori standard clusterizzati per amministrazione, comparatori alternativi, placebo e stimatore di imputazione Borusyak et al.; tabella 2.",
    "comparator": "Amministrazioni che hanno mantenuto la gestione diretta e, in specificazione alternativa, amministrazioni non ancora trattate.",
    "outcomes": [
      "Quota di alloggi non conformi allo standard Decent Homes",
      "Soddisfazione degli inquilini",
      "Punteggio di efficienza energetica SAP",
      "Quota di canoni riscossi",
      "Alloggi accessibili per 1.000 abitanti"
    ],
    "results": "Nella specificazione con amministrazioni mai trattate: quota di alloggi non conformi −9,027 punti percentuali; soddisfazione +2,635 punti percentuali; punteggio SAP +2,000 punti. Non risultano effetti statisticamente significativi al 5% su quota di canoni riscossi o alloggi accessibili per 1.000 abitanti. I benefici emergono gradualmente, non immediatamente.",
    "effectSize": "Tabella 2, colonna (a): alloggi non conformi −9,03 pp (IC95% −14,05; −3,99); soddisfazione +2,64 pp (0,71; 4,55); SAP +2,00 punti (0,54; 3,45). Stimatore alternativo: −7,413 pp, +2,919 pp e +1,933 punti, rispettivamente; tutti significativi al 5%.",
    "evidenceStrength": "moderata",
    "costsRequirements": "Risorse per manutenzioni e investimenti, contratto di gestione, supervisione, competenze tecniche e rappresentanza degli utenti. Le ALMO beneficiavano di accesso a risorse centrali aggiuntive; non è stimato un costo unitario né un rapporto costo-efficacia.",
    "limitations": [
      "Adozione volontaria e possibile selezione residua; pre-trend non significativi non dimostrano l'assenza di confondimento.",
      "Finanziamenti aggiuntivi e riforma organizzativa non sono separabili in modo conclusivo: la specificazione per intensità delle risorse è meno robusta.",
      "Contesto inglese storico; esclusi enti che hanno trasferito il patrimonio a fornitori esterni nel periodo.",
      "Non sono valutati costi complessivi, soddisfazione del personale o probità; dati dichiarati aperti dagli autori, ma non replicati indipendentemente in questa acquisizione."
    ],
    "unintendedEffects": "Nessun effetto statisticamente significativo rilevato sui due outcome di riscossione ed equità; non equivale a prova di assenza di effetti indesiderati, costi aggiuntivi o rischi di governance.",
    "primarySource": {
      "label": "National Audit Office — The Decent Homes Programme (2010)",
      "url": "https://www.nao.org.uk/reports/the-decent-homes-programme/"
    },
    "evaluationStudies": [
      {
        "label": "Articolo originale peer-reviewed, tabella 2",
        "url": "https://doi.org/10.1002/pam.22667",
        "doi": "10.1002/pam.22667",
        "citation": "Alonso, J. M. & Andrews, R. (2025). Does not-for-profit corporatization of local public services improve performance? Journal of Policy Analysis and Management, 44(2), 612–631."
      }
    ],
    "lastVerifiedAt": "2027-01-02",
    "transferabilityItaly": "Trasferibilità condizionata dei principi di gestione, monitoraggio e partecipazione degli inquilini. Verificare titolarità, gestore effettivo, disciplina regionale ERP, rapporti contrattuali e risorse; nessuna presunzione di competenza comunale o necessità di una nuova società.",
    "lameziaAdaptation": "Censire patrimonio ERP e gestori, distinguere proprietà e gestione, rilevare condizioni degli alloggi e tempi di riparazione, costruire indicatori condivisi con gli enti competenti e coinvolgere gli inquilini. Valutare forme gestionali soltanto dopo analisi giuridica ed economica, senza replicare le stime inglesi.",
    "implementability": "strutturale",
    "capacityDataNeeds": [
      "Inventario ERP e titolarità/gestione",
      "Dati su guasti e manutenzioni, costi e prestazioni energetiche",
      "Rilevazioni di soddisfazione",
      "Accordi con gestori e verifica normativa",
      "Baseline e disegno di valutazione"
    ],
    "tags": [
      "ERP",
      "housing",
      "ALMO",
      "Decent Homes",
      "difference-in-differences",
      "gestione pubblica"
    ],
    "revisionHistory": [
      {
        "date": "2027-01-02",
        "note": "Prima acquisizione: confronto mirato per DOI e denominazioni in tutti gli 80 moduli importati e ricerca PR; verifica articolo originale e rapporto istituzionale NAO, con riscontro del Public Accounts Committee. Evidenza moderata per il pacchetto storico, non per la sola forma giuridica."
      }
    ]
  }
] as const satisfies readonly EvidenceIntervention[];
