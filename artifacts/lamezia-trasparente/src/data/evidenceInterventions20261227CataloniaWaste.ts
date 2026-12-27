import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2026_12_27_CATALONIA_WASTE = [
  {
    "id": "catalonia-door-to-door-waste-collection-2010-2019-airef",
    "title": "Raccolta differenziata porta a porta: adozione progressiva nei comuni catalani",
    "authority": "Comuni della Catalogna; Agència de Residus de Catalunya (dati); AIReF (valutazione)",
    "territory": "Catalogna",
    "country": "Spagna",
    "implementationYear": "2010–2019 (coorti di adozione valutate)",
    "problem": "Elevata produzione di rifiuti urbani e raccolta separata insufficiente.",
    "measure": "Passaggio alla raccolta domiciliare per frazioni con giorni e orari prestabiliti; comuni trattati con copertura superiore al 50% della popolazione.",
    "mechanism": "La maggiore prossimità e la separazione alla fonte facilitano il conferimento selettivo e possono ridurre il residuo; il disegno non isola i singoli meccanismi.",
    "population": "Popolazione dei comuni catalani inclusi nell'analisi AIReF.",
    "primaryArea": "rifiuti_pulizia_urbana",
    "secondaryAreas": [
      "ambiente_clima_energia",
      "capacita_amministrativa_personale"
    ],
    "interventionTypes": [
      "servizio_diretto",
      "modifica_organizzativa_processo",
      "nudging_comunicazione"
    ],
    "tools": [
      "calendari per frazione",
      "contenitori o sacchi",
      "campagna informativa",
      "dati per comune e frazione"
    ],
    "territorialScale": "Comuni, valutazione su coorti municipali",
    "interventionStatus": "Modello adottato in più comuni e documentato dall'agenzia regionale; analisi storica 2010–2019.",
    "evaluationMethod": "Staggered difference-in-differences con effetti fissi comunali e interazioni territorio×anno; event study e stimatori TWFE, de Chaisemartin–D’Haultfoeuille, Callaway–Sant’Anna, Borusyak–Jaravel–Spiess e Sun–Abraham (AIReF 2023, pp. 37–38, 135–137).",
    "comparator": "Comuni che non avevano introdotto il sistema nel confronto, prima e dopo l'adozione; trattamento definito da copertura superiore al 50% della popolazione.",
    "outcomes": [
      "kg di rifiuti totali per abitante",
      "kg di raccolta separata per abitante",
      "quota di raccolta separata",
      "impurità nella frazione organica"
    ],
    "results": "Riduzione dei rifiuti totali raccolti per abitante e aumento della raccolta separata, persistenti fino al quarto anno osservato. Nessuna riduzione statisticamente significativa delle impurità organiche con gli stimatori robusti all'eterogeneità.",
    "effectSize": "Circa −20% rifiuti totali per abitante, +30% kg di raccolta separata per abitante, fino a quasi +30 punti percentuali di quota differenziata; valori arrotondati dal rapporto, non intervalli di confidenza. Figure 32–33: gli effetti variano per anno e stimatore.",
    "evidenceStrength": "forte",
    "costsRequirements": "Riorganizzazione turni e mezzi, contenitori, comunicazione, personale e sistemi di pesatura; costo incrementale e rapporto costi-benefici del trattamento non verificati.",
    "limitations": [
      "Adozione non randomizzata: identificazione condizionata alle ipotesi DiD, possibili interventi concomitanti e selezione.",
      "Rifiuti registrati dal servizio non equivalgono necessariamente a produzione fisica totale: monitorare conferimenti esterni e abbandoni.",
      "Raccolta separata non equivale al riciclo effettivo; effetto sulle impurità non robusto.",
      "Nessuna replica sui microdati eseguita; numerosità esatta del campione non verificata."
    ],
    "unintendedEffects": "Nessun effetto avverso quantificato nella valutazione citata; verificare abbandoni, conferimenti fuori area, accessibilità per utenti fragili e costi.",
    "primarySource": {
      "label": "Agència de Residus de Catalunya — Porta a porta",
      "url": "https://residus.gencat.cat/ca/ambits_dactuacio/recollida_selectiva/models_de_recollida/segons_sistema_de_recollida/recollida_selectiva_porta_a_porta/"
    },
    "evaluationStudies": [
      {
        "label": "AIReF — Municipal Waste Management",
        "url": "https://www.airef.es/wp-content/uploads/2023/07/SR_FASE3/Municipal_waste_management.pdf",
        "citation": "AIReF (giugno 2023), Municipal Waste Management, Spending Review, pp. 37–38, 135–140, figure 32–36."
      }
    ],
    "lastVerifiedAt": "2026-12-27",
    "transferabilityItaly": "Elevata per il modello di servizio già diffuso in Italia; non trasferire automaticamente le dimensioni dell'effetto a sistemi maturi.",
    "lameziaAdaptation": "Il PTE comunale 2025, p. 14, documenta il porta a porta a Nicastro, Sambiase, Sant’Eufemia, Fronti, San Pietro Lametino, Caronte e Zangarona. Mappare copertura e date di attivazione, misurare risultati per zona e valutare eventuali estensioni o modifiche operative con confronto scaglionato; fonte del gestore: https://www.lameziamultiservizi.it/ambiente/raccolta-differenziata/ .",
    "implementability": "medio_termine",
    "capacityDataNeeds": [
      "pesature per frazione e giro",
      "popolazione/utenze servite per zona",
      "date di avvio e modifiche del servizio",
      "costi per tonnellata e utenza",
      "impurità, abbandoni e reclami"
    ],
    "tags": [
      "porta a porta",
      "rifiuti",
      "Catalogna",
      "difference-in-differences",
      "raccolta differenziata"
    ],
    "revisionHistory": [
      {
        "date": "2026-12-27",
        "note": "Prima verifica: discovery Parallel Search; confronto con rapporto originale AIReF, figure 32–33, fonte regionale e PTE lametino. Deduplica mirata, non esaustiva delle PR pendenti."
      }
    ]
  }
] satisfies readonly EvidenceIntervention[];
