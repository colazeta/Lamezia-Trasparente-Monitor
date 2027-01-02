import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_08_VAUD_WASTE_PRICING: readonly EvidenceIntervention[] = [
  {
    "id": "switzerland-vaud-pay-per-bag-waste-pricing-2013",
    "title": "Canton Vaud: tariffazione dei rifiuti residui per sacco e accettabilità sociale",
    "authority": "Canton de Vaud e comuni vaudois, con gestori regionali dei rifiuti",
    "territory": "Canton Vaud, inclusa Losanna",
    "country": "Svizzera",
    "implementationYear": "2013–2014 (estensione obbligatoria); precedenti adozioni locali",
    "problem": "Elevata produzione di rifiuti residui destinati a incenerimento e scarso incentivo marginale alla separazione quando il finanziamento è forfettario.",
    "measure": "A seguito della sentenza del Tribunale federale del 4 luglio 2011 e della modifica legislativa cantonale del 3 luglio 2012, dal gennaio 2013 i comuni devono finanziare la gestione dei rifiuti urbani mediante una componente proporzionale alla quantità, generalmente sacchi prepagati, e una quota di base. La componente quantitativa deve in linea generale coprire almeno il 40% dei costi; previste misure di accompagnamento e deroghe specifiche.",
    "mechanism": "Il prezzo marginale del rifiuto residuo incentiva separazione e prevenzione; disponibilità di raccolte differenziate, distribuzione dei sacchi e coordinamento regionale rendono praticabile la risposta. Prezzo di riferimento del sacco da 35 L nello studio: CHF 2.",
    "population": "Famiglie nei comuni trattati; panel di 193 famiglie intervistate due volte e analisi amministrativa principale su 217 comuni (434 osservazioni comune-anno).",
    "primaryArea": "rifiuti_pulizia_urbana",
    "secondaryAreas": [
      "ambiente_clima_energia",
      "fiscalita_entrate_riscossione",
      "capacita_amministrativa_personale"
    ],
    "interventionTypes": [
      "incentivo_economico",
      "regolazione",
      "modifica_organizzativa_processo"
    ],
    "tools": [
      "sacchi ufficiali prepagati",
      "quota forfettaria",
      "raccolta differenziata accessibile",
      "misure di accompagnamento per famiglie",
      "contabilità e coordinamento intercomunale"
    ],
    "territorialScale": "Cantonale e intercomunale, implementazione municipale.",
    "interventionStatus": "Implementato dal 2013, diffusione nel 2014. Audit ufficiale 2024: a fine 2023 237 comuni su 300 aderivano al sistema regionale del sacco, oltre l’85% della popolazione cantonale. Stato successivo non accertato.",
    "evaluationMethod": "Esperimento naturale; DiD con comuni adottanti dal 2013 rispetto a precedenti adottanti, dati amministrativi 2008–2015, panel famiglie 2012–2013 e controlli socioeconomici; verifiche di persistenza, analisi di discontinuità spaziale al confine ginevrino per leakage. Audit 2024 descrittivo, non seconda stima causale.",
    "comparator": "Comuni che applicavano già il prezzo per sacco prima del 2013; confronto degli andamenti e non confronto con assenza permanente di tariffazione.",
    "outcomes": [
      "kg annui di rifiuti destinati a incenerimento per abitante",
      "litri settimanali di rifiuto residuo per abitante autoriferiti",
      "separazione dichiarata di materiali",
      "accettabilità politica del prezzo",
      "percezione di efficacia ed equità",
      "spostamento dei rifiuti"
    ],
    "results": "Studio 2018: circa 40% di riduzione stimata del rifiuto residuo, persistente fino al 2015; incremento della separazione dichiarata di alluminio e organico nei modelli aggiustati, non per tutti i materiali. Prezzo massimo dichiarato accettabile al voto da CHF 0,89 a 1,55 nei trattati (controlli 1,49 a 1,57); non è disponibilità a pagare osservata. Non emerge spostamento significativo al confine analizzato. Audit 2024: 239 kg/abitante medi nel 2010–2012 contro 141 nel 2014–2022, variazione descrittiva, non effetto causale decennale; formula 24 raccomandazioni di governance e controllo.",
    "effectSize": "Tabella 5 col. 2: circa −80 kg/abitante/anno e −40% di rifiuti residui, non di tutti i rifiuti. Tabella 2 col. 2: −9,668 litri/abitante/settimana (SE 2,009; p<0,01); Tabella 3 aggiustata: +19,5 pp alluminio e +14,4 pp organico (p<0,05). Tabella 8 aggiustata: +20,3 pp percezione di efficacia (p<0,05); −20,8 pp percezione di ingiustizia per tasse già pagate (p<0,05). Prezzo massimo dichiarato +circa 70% nel gruppo trattato, differenza grezza prima/dopo.",
    "evidenceStrength": "forte",
    "costsRequirements": "Prezzo storico CHF 2/35 L, non costo pubblico netto. Necessari rete di raccolta, produzione/distribuzione dei sacchi, contabilità verificabile, regole di riparto, controllo dei flussi, protezioni sociali. Audit 2024 richiede miglioramenti di governance; costo incrementale locale non stimato.",
    "limitations": [
      "Non randomizzato; comuni di controllo già trattati, ipotesi di trend comparabili e possibili differenze non osservate.",
      "Panel familiare di 193 famiglie, risposta iniziale circa 20%, attrition; parte delle interviste iniziali dopo il 1 gennaio 2013.",
      "Separazione e opinioni autoriferite; non equivalgono a quantità effettivamente riciclate o voto reale.",
      "Rifiuti residui non equivalgono a rifiuti totali; non è possibile attribuire tutti i kg evitati alla prevenzione.",
      "Audit decennale descrittivo; risultati non automaticamente trasferibili a Lamezia."
    ],
    "unintendedEffects": "Nessun leakage significativo nel confine esaminato, ma non esclusi tutti gli abbandoni. Il prezzo può essere regressivo; gli effetti sull’equità percepita sono misti. Il piano cantonale 2020 documenta contaminazione delle raccolte separate, soprattutto organico, e uso improprio di contenitori liberi. Audit 2024 segnala carenze di governance, contabilità e supervisione.",
    "primarySource": {
      "label": "Canton Vaud — comunicato ufficiale dell’11 settembre 2012",
      "url": "https://www.vd.ch/actualites/communiques-de-presse-de-letat-de-vaud/detail/communique/taxe-au-sac-ou-au-poids-obligatoire-dans-tout-le-canton-1346949580"
    },
    "evaluationStudies": [
      {
        "label": "Ecological Economics — versione editoriale depositata LSE",
        "url": "https://eprints.lse.ac.uk/88337/1/Carattini_Taxing%20waste_2018.pdf",
        "doi": "10.1016/j.ecolecon.2018.02.001",
        "citation": "Carattini, S., Baranzini, A., Lalive, R. (2018). Is Taxing Waste a Waste of Time? Evidence from a Supreme Court Decision. Ecological Economics 148, 131–151. Tabelle 2, 3, 5, 8; sezioni 5–7."
      },
      {
        "label": "Cour des comptes du canton de Vaud — audit n. 85 (ottobre 2024)",
        "url": "https://www.vd.ch/fileadmin/user_upload/organisation/cour_comptes/1_Rapports_d_audit/85_Rapport.pdf",
        "citation": "Rapport n° 85. Audit sur le système régional de la taxe au sac et l’élimination des ordures. Figura 1, p. 5. Monitoraggio descrittivo e audit di governance."
      },
      {
        "label": "Canton Vaud — Piano gestione rifiuti revisione 2020",
        "url": "https://www.vd.ch/fileadmin/user_upload/accueil/fichiers_pdf/2020_novembre_actus/Plan_de_gestion_des_d%C3%A9chets_du_Canton_de_Vaud_r%C3%A9vision_2020.pdf",
        "citation": "Plan de gestion des déchets 2016, révision 2020, p. 59 del PDF. Effetti collaterali descritti."
      }
    ],
    "lastVerifiedAt": "2026-12-08",
    "transferabilityItaly": "Principio PAYT già noto in Italia; distinta esperienza di attuazione cantonale e di accettabilità. Verificare disciplina italiana, assetto TARI/tariffa corrispettiva, misurazione puntuale, piano economico finanziario e competenze del gestore; non copiare quota 40% o prezzo svizzero.",
    "lameziaAdaptation": "ISPRA 2024: 61,69% RD, 454,82 kg RU/abitante/anno, 280,58 kg RD/abitante/anno, residuo aritmetico 174,24 kg. Piano Tecnico Economico comunale 2025 riporta 64,41% per 2024 escludendo specifici rifiuti straordinari (1.144,56 t); riconciliare perimetri e denominatori, senza presumere errore o equivalenza. Verificare regolamento e sistemi già in uso; sperimentare misurazione e simulazione tariffaria senza addebito in zone con raccolta accessibile, analizzare effetti distributivi e qualità dell’organico prima di eventuale tariffa. Fonti: https://www.catasto-rifiuti.isprambiente.it/index.php?aa=2024&nomecom=Lamezia+Terme&nomeprov=Catanzaro&nomereg=Calabria&pg=detComune&providb=079&regid=18079160&regidb=18 ; https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_at/download_lib.php?key=0900f230809c0ccb&nome=380806_DIMUNIC-03cz25m208d-at2.pdf",
    "implementability": "strutturale",
    "capacityDataNeeds": [
      "quantità totali e residuo per utenza o zona, qualità merceologica e scarti",
      "copertura e accessibilità della raccolta differenziata",
      "utenze, costi e tariffe in forma aggregata, simulazioni distributive",
      "abbandoni e rifiuti straordinari con perimetro documentato",
      "accordi con gestore, verifica normativa e protocollo di valutazione"
    ],
    "tags": [
      "PAYT",
      "tariffazione puntuale",
      "rifiuti residui",
      "Svizzera",
      "Vaud",
      "DiD",
      "accettabilità sociale",
      "audit"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-08",
        "note": "Discovery e approfondimento Parallel Search; verifica testuale versione editoriale LSE e controllo visivo figura 1 audit 2024; screenshot delle tabelle scientifiche non riusciti. Deduplicazione mirata tramite aggregatore, moduli base e pertinenti, ricerche PR per Vaud, autori, DOI; scansione completa impedita da limite chiamate. Caso distinto dal PAYT italiano. Conservati limiti, effetti collaterali e distinzione tra stima causale e monitoraggio."
      }
    ]
  }
];
