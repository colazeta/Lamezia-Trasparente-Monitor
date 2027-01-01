import type { EvidenceIntervention } from "./evidenceInterventions";

export const EVIDENCE_INTERVENTIONS_2027_01_01_DENVER_RENTAL_OUTREACH = [
  {
    "id": "denver-rental-assistance-outreach-2020",
    "title": "Denver — comunicazione e accesso agli aiuti per l'affitto",
    "authority": "City and County of Denver — Department of Housing Stability e Office of Social Equity and Innovation, con The People Lab",
    "territory": "Denver, Colorado",
    "country": "Stati Uniti",
    "implementationYear": "Dicembre 2020; osservazione delle richieste per otto settimane",
    "problem": "Mancato accesso agli aiuti emergenziali per l'affitto anche in presenza di possibili beneficiari.",
    "measure": "Invio casuale di cartoline informative, con o senza formulazione volta a ridurre lo stigma, rispetto al normale accesso senza invio sperimentale.",
    "mechanism": "Ridurre i costi informativi e psicologici dell'accesso; il contributo incrementale della formulazione antistigma non è statisticamente distinto dall'informazione semplice a Denver.",
    "population": "62.529 indirizzi nell'analisi delle richieste; 25.229 nel sottoinsieme per le domande completate.",
    "primaryArea": "welfare_inclusione_servizi_sociali",
    "secondaryAreas": [
      "housing_politiche_abitative",
      "capacita_amministrativa_personale"
    ],
    "interventionTypes": [
      "nudging_comunicazione",
      "informazione_trasparenza"
    ],
    "tools": [
      "Cartoline postali",
      "Informazioni sul beneficio e modalità di accesso",
      "Registri amministrativi"
    ],
    "territorialScale": "Comunale",
    "interventionStatus": "Sperimentazione effettivamente realizzata nel 2020; non si assume che il programma emergenziale sia ancora attivo.",
    "evaluationMethod": "RCT su indirizzi, tre bracci; stime OLS, tabella 2 della pubblicazione originale; risultati amministrativi.",
    "comparator": "Nessuna cartolina sperimentale; normale accesso al servizio.",
    "outcomes": [
      "Richiesta di assistenza",
      "Domanda completata",
      "Ricezione del beneficio (analisi esplorativa)"
    ],
    "results": "Informazione semplice: +0,47 punti percentuali di richieste (52% relativo; p=0,008). Informazione con messaggio antistigma: +0,72 punti (79%; p<0,001). Domande completate: +0,13 punti (p=0,13) e +0,20 punti (p=0,02), rispettivamente. Il confronto diretto fra messaggi per le richieste (+0,25 punti; p=0,15) non dimostra un vantaggio incrementale antistigma.",
    "effectSize": "Controllo: 0,914% richieste, 0,530% domande completate. IC 95% richieste: informazione [0,12; 0,82] pp, antistigma [0,36; 1,08] pp. Domande completate con antistigma: IC [0,03; 0,36] pp. Ricezione (esplorativa): +0,19 e +0,23 pp rispetto al controllo; differenza fra messaggi non significativa.",
    "evidenceStrength": "forte",
    "costsRequirements": "Stampa, spedizione, anagrafe dei contatti legittimamente utilizzabile e registrazione degli esiti. Costo unitario non acquisito; nessun rapporto costo-efficacia stimato qui.",
    "limitations": [
      "Contesto emergenziale COVID-19; trasferibilità non automatica.",
      "Effetti assoluti piccoli; richieste e domande non equivalgono a pagamento o prevenzione degli sfratti.",
      "Confronto incrementale fra messaggi non significativo a Denver.",
      "Ricezione del beneficio analizzata esplorativamente, non esito preregistrato; nessuna replica indipendente dei microdati in questa acquisizione."
    ],
    "unintendedEffects": "Non verificati esiti su sfratti, morosità, equità distributiva o carico amministrativo; non inferire assenza di effetti indesiderati.",
    "primarySource": {
      "label": "The People Lab — progetto con la città di Denver",
      "url": "https://peoplelab.hks.harvard.edu/project/does-reducing-stigma-increase-the-take-up-of-rental-assistance/"
    },
    "evaluationStudies": [
      {
        "label": "Articolo peer-reviewed, tabella 2",
        "url": "https://doi.org/10.1093/jopart/muad021",
        "doi": "10.1093/jopart/muad021",
        "citation": "Lasky-Fink, J. & Linos, E. (2024). Improving Delivery of the Social Safety Net: The Role of Stigma. Journal of Public Administration Research and Theory, 34(2), 270–283."
      }
    ],
    "lastVerifiedAt": "2027-01-01",
    "transferabilityItaly": "Buona per la comunicazione di prestazioni esistenti, subordinata a requisiti locali, base giuridica dei contatti, accessibilità e capacità di presa in carico; non trasferire le stime numeriche.",
    "lameziaAdaptation": "Sperimentare avvisi chiari su contributi abitativi e servizi sociali, preservando accesso ordinario e parità di trattamento; misurare separatamente richieste, domande, ammissioni ed erogazioni.",
    "implementability": "quick_win",
    "capacityDataNeeds": [
      "Registro delle campagne e dei canali",
      "Definizione di eleggibilità e basi giuridiche",
      "Esiti aggregati per fase",
      "Disegno di valutazione preregistrato e verifica carichi"
    ],
    "tags": [
      "RCT",
      "take-up",
      "affitto",
      "comunicazione",
      "stigma"
    ],
    "revisionHistory": [
      {
        "date": "2027-01-01",
        "note": "Prima acquisizione; verifica diretta studio originale e fonte del partner di attuazione. Distinto da Denver Housing First; nessun duplicato identificato nei moduli importati e PR ricercate."
      }
    ]
  }
] as const satisfies readonly EvidenceIntervention[];
