import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_01_BARCELONA_ENERGY_COUNSELLING: readonly EvidenceIntervention[] = [
  {
    "id": "barcelona-ejusta-home-energy-counselling-2016",
    "title": "Barcellona — Energia, la justa: consulenza energetica domiciliare per famiglie vulnerabili",
    "authority": "Ajuntament de Barcelona, servizi sociali pubblici; ABD ed Ecoserveis; valutazione Agència de Salut Pública de Barcelona",
    "territory": "Barcellona",
    "country": "Spagna",
    "implementationYear": "2016 (pilota EJUSTA; valutazione primavera 2016 e follow-up a un anno)",
    "problem": "Povertà energetica, difficoltà a mantenere una temperatura domestica adeguata in inverno e in estate, arretrati e vulnerabilità sociale.",
    "measure": "Visite domiciliari gratuite con educazione energetica, protezione dei diritti, adeguamento dei contratti e delle tariffe/agevolazioni e installazione ove necessaria di materiali a basso costo.",
    "mechanism": "Invio tramite servizi sociali, analisi delle condizioni e bollette, assistenza personalizzata per ridurre barriere informative e contrattuali, micro-interventi per migliorare il comfort. Le componenti non sono valutate separatamente.",
    "population": "3.094 partecipanti al programma; 348 trattati e 239 comparatori al baseline, 246 e 148 analizzati a un anno (394 persone, una per nucleo). Adulti residenti in condizioni di povertà energetica.",
    "primaryArea": "ambiente_clima_energia",
    "secondaryAreas": [
      "welfare_inclusione_servizi_sociali",
      "salute_pubblica_locale",
      "housing_politiche_abitative"
    ],
    "interventionTypes": [
      "servizio_diretto",
      "informazione_trasparenza",
      "partnership_pubblico_privato_terzo_settore",
      "formazione_capacity_building"
    ],
    "tools": [
      "visite domiciliari",
      "analisi delle bollette",
      "supporto ai diritti e alle agevolazioni",
      "consigli sul consumo",
      "materiali di micro-efficienza"
    ],
    "territorialScale": "Comunale",
    "interventionStatus": "Pilota EJUSTA del 2016 concluso; modello confluito nei Punti di Consulenza Energetica (PAE), attivi dal gennaio 2017 secondo il gestore. Non è valutato causalmente il servizio PAE successivo.",
    "evaluationMethod": "Quasi-esperimento pre-post con gruppo di confronto di convenienza; difference-in-differences con regressione logistica multilivello e pesi IPTW su covariate osservate, effetti marginali medi in probabilità, follow-up a un anno. Campionamento casuale fra beneficiari, non assegnazione casuale del trattamento.",
    "comparator": "Adulti in povertà energetica dell'indagine sanitaria di Barcellona 2016, reclutati nello stesso periodo, senza analoghi servizi o prestazioni durante il follow-up; differenze iniziali marcate.",
    "outcomes": [
      "impossibilità di riscaldare adeguatamente l'abitazione",
      "impossibilità di raffrescare adeguatamente l'abitazione",
      "arretrati delle utenze",
      "più di tre visite di assistenza primaria annue",
      "salute percepita",
      "ansia/depressione e consumo di farmaci autoriferiti"
    ],
    "results": "Miglioramento relativo del comfort termico autoriferito in entrambe le stagioni e riduzione della probabilità di oltre tre visite di assistenza primaria; arretrati diminuiti meno che nel confronto. Nessuna evidenza di miglioramento della salute percepita o di ansia/depressione. Non dimostrati risparmi economici netti o miglioramento clinico.",
    "effectSize": "Carrere et al. (2022), Fig. 2: incremento della capacità di mantenere temperatura adeguata in inverno +30,4 pp (IC95% 5,8–55,0) e in estate +27,3 pp (8,2–46,4); riduzione della probabilità di oltre tre visite di assistenza primaria −27,3 pp (IC95% −42,0 a −12,6). Arretrati: peggioramento relativo di 21,5 pp nella probabilità di arretrati (IC95% 2,3–40,7, direzione ricavata da Tab. 2 e testo); non aumento assoluto. Tab. 2 IPTW: impossibilità di riscaldare 82,5→51,1% trattati, 46,5→45,5% confronto; impossibilità di raffrescare 67,7→42,2% vs 50,2→54,4%; arretrati 62,6→54,2% vs 56,0→25,4%. Stime non trasferibili direttamente.",
    "evidenceStrength": "moderata",
    "costsRequirements": "Intervento gratuito per beneficiari; richiede personale formato, raccordo servizi sociali, visite, materiali e assistenza contrattuale. Costo incrementale e costo-efficacia del pilota non quantificati nella valutazione.",
    "limitations": [
      "Selezione non randomizzata e gruppo di convenienza con differenze iniziali marcate; IPTW non elimina confondimento non osservato.",
      "Un solo pre-periodo; trend paralleli non verificabili; possibile regressione verso la media.",
      "Attrition 29,3% nei trattati e 33,5% nei comparatori, ulteriori 4,6% esclusi nel confronto.",
      "Outcome autoriferiti; nessuna temperatura strumentale né verifica clinica delle visite; campione insufficiente per eterogeneità.",
      "Follow-up a un anno; nessuna stima della persistenza, dei costi netti o delle singole componenti."
    ],
    "unintendedEffects": "Arretrati diminuiti meno rispetto al comparatore; aumento differenziale di 8,6 pp nell'uso autoriferito di ansiolitici/antidepressivi/ipnotici (IC95% −0,1–17,3; non significativo al 5%). Meno visite non implica necessariamente migliore salute o accesso alle cure.",
    "primarySource": {
      "label": "Agència de Salut Pública de Barcelona — valutazione istituzionale Energia, la justa",
      "url": "https://dades.aspb.cat/obsip/es/avaluacions/energialajusta"
    },
    "evaluationStudies": [
      {
        "label": "Carrere et al. (2022) — testo integrale PMC",
        "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9187783/",
        "citation": "Carrere J, Belvis F, Peralta A, Marí-Dell’Olmo M, López MJ, Benach J, Novoa AM (2022). Effectiveness of an Energy-Counseling Intervention in Reducing Energy Poverty: Evidence from a Quasi-Experimental Study in a Southern European City. Journal of Urban Health 99:549–561. Tab. 2, Fig. 2.",
        "doi": "10.1007/s11524-022-00642-6"
      }
    ],
    "lastVerifiedAt": "2026-12-01",
    "transferabilityItaly": "Buona per consulenza, micro-efficienza e orientamento ai servizi, subordinata alle competenze comunali, alla disciplina italiana dei bonus e alle tutele del consumatore; non replicare la specifica legge catalana. Bonus sociali economici italiani automatici con ISEE e requisiti di fornitura (https://www.arera.it/consumatori/bonus-sociale/bonus-sociale-per-disagio-economico/).",
    "lameziaAdaptation": "Integrare un servizio di consulenza energetica nell'ATS, previo censimento dei servizi esistenti, con CAF e operatori qualificati: verifica DSU/ISEE, corretta applicazione del bonus, contratti, comfort invernale/estivo, micro-efficienza e invio ai programmi di riqualificazione. Collegamento possibile con l'avviso Una casa per tutti del 5 maggio 2026 (https://www.comune.lamezia-terme.cz.it/it/news/115163/avviso-pubblico-una-casa-per-tutti), che riguarda il disagio abitativo e non dimostra l'esistenza di un servizio energetico. Pilota con confronto credibile, monitoraggio dei debiti e accesso alle cure.",
    "implementability": "medio_termine",
    "capacityDataNeeds": [
      "operatori sociali e tecnici energetici indipendenti",
      "dati aggregati su accesso ai bonus, morosità e condizioni abitative",
      "consenso e protezione dati; raccordo ASP, CAF e gestori",
      "misurazione comfort, consumi, spesa, arretrati e follow-up a 6–12 mesi"
    ],
    "tags": [
      "Barcellona",
      "EJUSTA",
      "povertà energetica",
      "comfort termico",
      "consulenza domiciliare",
      "difference-in-differences",
      "IPTW"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-01",
        "note": "Parallel Search; verifica della scheda ASPB, articolo integrale PMC tramite estrazione della fonte originale, Tab. 2 e Fig. 2 come descritta nel testo; confronto con documentazione del gestore PAE (https://ecoserveis.net/en/project/energy-advice-points-bcn/), ARERA e avviso ATS. Deduplica su 77 moduli importati da main e ricerche PR per intervento e DOI. Evidenza moderata, preservati arretrati sfavorevoli e risultati nulli."
      }
    ]
  }
];
