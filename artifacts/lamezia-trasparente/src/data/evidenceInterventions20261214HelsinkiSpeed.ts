import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_14_HELSINKI_SPEED: readonly EvidenceIntervention[] = [
{
  "id": "helsinki-automatic-speed-enforcement-2021",
  "title": "Helsinki: controllo automatico della velocità sulla rete stradale urbana",
  "authority": "Comune di Helsinki (realizzazione e manutenzione delle postazioni) e polizia finlandese (controlli)",
  "territory": "Helsinki, quattro siti urbani di intervento e quattro siti di confronto",
  "country": "Finlandia",
  "implementationYear": "2021 (prime postazioni attive a febbraio; piano approvato nel 2018)",
  "problem": "Eccessi di velocità sulle arterie urbane e rischio di lesioni stradali.",
  "measure": "Installazione di postazioni fisse per il controllo automatico sulle strade urbane, con vigilanza della polizia. Lo studio misura la velocità, non gli effetti della componente sanzionatoria isolata.",
  "mechanism": "La presenza riconoscibile dei controlli può aumentare la deterrenza e indurre il rispetto dei limiti anche in assenza di controllo attivo al momento della misurazione.",
  "population": "Veicoli osservati in quattro siti trattati e quattro siti di confronto; per le quote di superamento, veicoli in flusso libero (intervallo dal precedente superiore a sei secondi).",
  "primaryArea": "mobilita_spazio_pubblico",
  "secondaryAreas": [
    "sicurezza_urbana_prevenzione",
    "salute_pubblica_locale"
  ],
  "interventionTypes": [
    "enforcement_controllo",
    "infrastruttura_fisica",
    "targeting_data_analytics"
  ],
  "tools": [
    "postazioni di controllo automatico",
    "misurazioni indipendenti della velocità",
    "analisi di incidentalità e dati di traffico",
    "coordinamento con la polizia"
  ],
  "territorialScale": "Comunale, valutazione su siti stradali selezionati; non stima estesa all'intera città.",
  "interventionStatus": "Attuazione documentata nel 2021 e valutazione nel 2022; il piano prevedeva circa 70 postazioni. Numero effettivamente operativo a dicembre 2026 non verificato.",
  "evaluationMethod": "Rapporto VTT commissionato dal Comune, 2023: confronto prima-dopo controllato (autunno 2019 e autunno 2022). Modelli GLMM per le quote di superamento e LMM per velocità media; interazione gruppo × periodo. Non RCT; due soli periodi non consentono verifica di trend paralleli.",
  "comparator": "Quattro siti senza nuovo controllo automatico, due da rilevazioni sul campo e due da misuratori comunali; le analisi sui punti successivi alle postazioni non hanno comparatore.",
  "outcomes": [
    "quota veicoli in flusso libero oltre il limite di più di 10 km/h",
    "quota veicoli in flusso libero oltre il limite",
    "velocità media e 85° percentile di tutti i veicoli",
    "incidenti con lesioni, feriti gravi e decessi soltanto modellizzati"
  ],
  "results": "Figura 5: superamenti >10 km/h nei siti trattati 11,6%→5,2% e nei controlli 7,5%→6,7%; interazione logit −0,86 (SE 0,21; p<0,001, tabella 4). Figura 7: qualsiasi superamento 49,0%→41,2% contro 40,4%→39,8%; interazione −0,40 (SE 0,19; p=0,036, tabella 6). Velocità media 45,7→44,0 km/h contro 43,5 invariato; interazione −1,84 km/h (SE 0,64; p=0,028, tabella 8). Nei punti successivi alle postazioni il calo di qualsiasi superamento non è significativo (p=0,185, tabella 7).",
  "effectSize": "Differenze prima-dopo grezze: −6,4 punti percentuali per superamenti >10 km/h contro −0,8 nei controlli (contrasto descrittivo −5,6 pp); calo relativo riportato dagli autori 56%. Velocità media: −2,1 km/h nelle zone a 40 e −1,1 nelle zone a 50. Tabella 9: incidenti con lesioni −6,3% a −11,8%, feriti gravi −6,8% a −12,8%, morti −8,4% a −15,5% sono proiezioni da modello esponenziale, non esiti osservati.",
  "evidenceStrength": "moderata",
  "costsRequirements": "Decisione comunale del 7 maggio 2021: stima di 200.000 EUR per la relativa tranche di realizzazione, non costo dell'intero piano né costo unitario o analisi costi-benefici. Richiede coordinamento, installazione, manutenzione, misure indipendenti e verifiche legali.",
  "limitations": [
    "Quattro soli siti trattati e pochi comparatori; rischio di spillover e selezione delle strade; due periodi separati da tre anni.",
    "Controlli sul campo limitati ai giorni feriali; due siti di confronto inizialmente considerati esclusi.",
    "La polizia non effettuava controllo attivo durante le misurazioni post, ma aveva svolto attività di controllo dopo l'installazione.",
    "Esiti di incidentalità non misurati direttamente in modo sufficientemente robusto; riduzioni modellizzate non dimostrate.",
    "Rapporto tecnico istituzionale, non pubblicazione peer-reviewed accertata; assenza di replica sui dati grezzi."
  ],
  "unintendedEffects": "Spostamento del traffico, frenate brusche, equità delle sanzioni e costi non valutati in modo specifico. Non usare il gettito o il numero di multe come misura di successo.",
  "primarySource": {
    "label": "Comune di Helsinki — decisione §41, HEL 2021-004070, 7 maggio 2021",
    "url": "https://paatokset.hel.fi/en/case/hel-2021-004070/30fdb439-b219-4df5-ba43-8ab528f2a8f3"
  },
  "evaluationStudies": [
    {
      "label": "VTT / Comune di Helsinki — rapporto originale 2023:17",
      "url": "https://www.hel.fi/static/liitteet/kaupunkiymparisto/julkaisut/julkaisut/julkaisu-17-23.pdf",
      "citation": "Malin, F., Itkonen, T., Innamaa, S. & Lehtonen, E. (2023). Automaattisen liikennevalvonnan nopeusvaikutukset Helsingin katuverkolla. Kaupunkiympäristön julkaisuja 2023:17. ISBN 978-952-386-287-6. Figure 5 e 7, tabelle 4–9, §4.1."
    }
  ],
  "lastVerifiedAt": "2026-12-14",
  "transferabilityItaly": "Trasferibile il protocollo di misurazione e selezione per rischio, non automaticamente le postazioni o i limiti finlandesi. Verificare disciplina vigente, classificazione stradale, competenza prefettizia, requisiti dei dispositivi, segnalazione e protezione dati; riferimento di partenza: https://www.mit.gov.it/node/19742 (DI 105 del 12/04/2024).",
  "lameziaAdaptation": "Integrare nel PGTU in aggiornamento (https://www.comune.lamezia-terme.cz.it/it/page/161099) un inventario georeferenziato di incidenti, flussi, attraversamenti e velocità. Prima sperimentare misurazioni non sanzionatorie e selezionare tratti confrontabili; valutare controlli solo ove giuridicamente ammessi e motivati da sicurezza, insieme a interventi fisici alternativi. Pubblicare risultati aggregati prima/dopo su velocità, superamenti, flussi, incidenti e strade limitrofe. Nessuna arteria lametina è qui dichiarata prioritaria in assenza di dati.",
  "implementability": "medio_termine",
  "capacityDataNeeds": [
    "incidenti georeferenziati, gravità e serie pluriennali",
    "volumi, distribuzione delle velocità, limiti e classificazione delle strade",
    "attraversamenti e utenze vulnerabili",
    "comparatore e misure indipendenti pre/post",
    "atti autorizzativi, costi e verifiche tecniche e privacy"
  ],
  "tags": [
    "Finlandia",
    "Helsinki",
    "sicurezza stradale",
    "velocità",
    "controlli automatici",
    "before-after controllato",
    "PGTU"
  ],
  "revisionHistory": [
    {
      "date": "2026-12-14",
      "note": "Discovery Parallel Search; verifica diretta del rapporto VTT originale (incluse immagini delle figure 5 e 7 e tabelle 4–7 e 9), decisione comunale e PGTU Lamezia. Deduplicazione mirata tramite aggregatore, moduli base e daily, ricerca codice e PR per Helsinki/Malin/Itkonen; non esaustiva. Separati esiti osservati da proiezioni, preservato risultato nullo e classificazione moderata."
    }
  ]
}
];
