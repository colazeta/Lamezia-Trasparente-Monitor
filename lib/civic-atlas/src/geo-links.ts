import type {
  CivicRecord,
  CivicSource,
  GeographicScope,
  PlaceEvidence,
} from "./types";
import { geoEntity } from "./geography";

function scopePattern(entries: RegExp[]) {
  return new RegExp(
    String.raw`(?:^|[^\p{L}\p{N}])(?:` +
      entries.map((e) => e.source).join("|") +
      String.raw`)(?![\p{L}\p{N}])`,
    "u",
  );
}

const municipalMeasures = scopePattern([
  /regolamento (?:comunale|per la disciplina delle arti di strada|per l installazione e la gestione di infrastrutture di ricarica|per la monetizzazione sostitutiva|per l applicazione delle sanzioni pecuniarie amministrative in materia edilizia|per l istituzione della figura del|sulla gestione e valorizzazione dei beni comunali|tari|taxi comunale)/u,
  /disciplinare per interventi sulla rete stradale/u,
  /denominazione comunale d origine/u,
  /piano urbano della mobilità sostenibile/u,
  /piano comunale del verde/u,
  /piano comunale di protezione civile/u,
  /piano strutturale comunale/u,
  /piano comunale per la gestione del rischio/u,
  /(?:piano|procedura) di riequilibrio finanziario pluriennale/u,
  /catasto comunale delle aree percorse dal fuoco/u,
  /piano di riordino del demanio cimiteriale comunale/u,
  /adesione alla definizione agevolata/u,
  /misure in favore dei contribuenti/u,
  /esercizio provvisorio del bilancio/u,
  /assestamento generale di bilancio/u,
  /piano delle alienazioni e valorizzazioni immobiliari/u,
  /adeguamento delle tariffe dei servizi a domanda individuale/u,
  /bilancio di previsione/u,
  /bilancio consolidato/u,
  /variazione (?:urgente |d urgenza )?(?:al|del) bilancio/u,
  /addizionale comunale irpef/u,
  /imposta di soggiorno/u,
  /canone unico patrimoniale/u,
  /tariffe (?:della |per la )?tari/u,
  /tari 20\d\d/u,
  /imu, proposta/u,
  /calendario annuale cittadino/u,
]);

const administrativeSubjects = scopePattern([
  /nomina (?:del collegio|responsabile)/u,
  /verbal[ei] delle sedute/u,
  /programmazione lavori/u,
  /elezione del presidente/u,
  /regolamento (?:sui )?controlli interni/u,
  /debiti? fuori bilancio/u,
  /debito fuori bilancio/u,
  /fabbisogni di personale/u,
  /piano (?:integrato di attività e organizzazione|esecutivo di gestione)/u,
  /rendiconto della gestione/u,
  /riallocazione di risorse/u,
  /relazione sulla performance/u,
  /riaccertamento ordinario dei residui/u,
  /trattamento economico/u,
  /assunzione di personale/u,
  /buoni pasto/u,
  /spese postali/u,
  /copertura assicurativa/u,
  /servizi assicurativi/u,
  /polizza (?:integrativa|assicurativa)/u,
  /pagamento dei premi/u,
  /servizio di tesoreria/u,
  /servizi di tesoreria/u,
  /canoni voip/u,
  /organico della polizia locale/u,
  /mobilità per agenti/u,
  /fornitura di carburante/u,
  /acquisto carburante/u,
  /automezzi comunali/u,
  /acquisto piattaforma software/u,
  /abbonamento per la gestione delle violazioni/u,
  /gestione delle sanzioni della polizia locale/u,
  /quantificazione somme impignorabili/u,
  /relazione sulla gestione/u,
  /cessazione dalla carica/u,
  /rimborso delle spese legali degli amministratori/u,
  /carta dei servizi del settore/u,
  /supporto all ufficio tributi/u,
  /servizio di redazione e trasmissione telematica/u,
  /surroga (?:del|di un) consigliere/u,
  /riconoscimento (?:della )?legittimità (?:del |di )?debit[oi] fuori bilancio/u,
]);

// These describe the scope of the cited municipal instrument. An issuer,
// office address or reference to Lamezia alone never locates an intervention.
export function territorialScope(
  title: string,
  citywide: boolean,
  noGeo: boolean,
): { geoScope: GeographicScope; scopeEvidence: string } {
  if (noGeo)
    return {
      geoScope: "limitato",
      scopeEvidence:
        "Localizzazione esclusa per i limiti di pubblicazione della scheda.",
    };
  if (citywide)
    return {
      geoScope: "comunale",
      scopeEvidence: "La scheda di origine indica un ambito cittadino.",
    };
  const subject = title
    .toLowerCase()
    .replace(/[’']/g, " ")
    .replace(/\s+/gu, " ");
  if (
    /\bcomune di (?:borgosesia|vercelli|scandicci|castelnuovo berardenga|modigliana)\b/.test(
      subject,
    ) &&
    /cimiterial/.test(subject)
  )
    return {
      geoScope: "generale",
      scopeEvidence:
        "Avviso cimiteriale di un altro Comune, senza localizzazione nel territorio lametino.",
    };
  if (
    /\b(?:inter[oa] (?:il territorio comunale|territorio (?:comunale|cittadino)|città)|(?:sul|nel|su tutto il) territorio comunale|tutta la città|tutt[ei] (?:le frazioni|i quartieri)|intero comune)(?![\p{L}\p{N}])/u.test(
      subject,
    )
  )
    return {
      geoScope: "comunale",
      scopeEvidence:
        "Il testo indica un ambito comunale senza precisare il sito.",
    };
  if (municipalMeasures.test(subject))
    return {
      geoScope: "comunale",
      scopeEvidence:
        "Strumento di programmazione, tariffa o disciplina generale del Comune.",
    };
  if (administrativeSubjects.test(subject))
    return {
      geoScope: "generale",
      scopeEvidence:
        "Oggetto amministrativo o gestionale privo di una sede di intervento specifica.",
    };
  return {
    geoScope: "da_verificare",
    scopeEvidence:
      "Le informazioni pubbliche disponibili non consentono di individuare un luogo.",
  };
}

// Independently documented public infrastructure outside the PNRR project
// register. Codes identify a project, not the contractor's registered address.
// These entries must never be extended to arbitrary lots of a multi-site tender.
const projectSites = new Map<string, [string, CivicSource]>([
  [
    "C86F22000170009",
    [
      "anncsu:1245701",
      {
        label:
          "Comune · Palazzo ex Servizi sociali, corso Numistrano, determina 2155/2025",
        url: "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/dorota/palazzo-ex-servsoc/dd-indizione-gara.pdf#page=1",
      },
    ],
  ],
  [
    "C82H24000150006",
    [
      "edificio:ex-cinema-grandinetti",
      {
        label: "PN Metro Plus · recupero dell’ex cinema di Sambiase",
        url: "https://pnmetroplus.gov.it/progetto/?id=LAM6.4.3.1.a",
      },
    ],
  ],
  [
    "C87B22000120009",
    [
      "edificio:castello-normanno-svevo",
      {
        label:
          "Comune · Castello normanno-svevo, determina 2292/2025, copia su Il Lametino",
        url: "https://www.lametino.it/images/copia_AttoEsecutivo_n_2292_Prop_2025_3653_3-1_dc75c.pdf#page=1",
      },
    ],
  ],
  [
    "C88E18000170005",
    [
      "edificio:scuola-bella",
      {
        label: "Gazzetta Ufficiale · 5 agosto 2022, n. 91 · scuola di Bella",
        url: "https://www.gazzettaufficiale.it/atto/contratti/caricaDettaglioAtto/originario?atto.codiceRedazionale=TX22BGA17096&atto.dataPubblicazioneGazzetta=2022-08-05",
      },
    ],
  ],
  [
    "C81E17000060006",
    [
      "edificio:scuola-borrello",
      {
        label: "Gazzetta Ufficiale · 5 agosto 2022, n. 91 · sezione II",
        url: "https://www.gazzettaufficiale.it/do/atto/vediRettifica?codiceRedazionale=TX19BFF22604&codiceRedazionaleRett=TX22BGA17104&dataPubblicazione=2019-10-09&dataPubblicazioneRett=2022-08-05&tipoSerie=contratti&tiporettifica=rettificato&tipovigenza=originario",
      },
    ],
  ],
  [
    "C86C22000070009",
    [
      "edificio:teatro-costabile",
      {
        label:
          "Comune · recupero del Teatro Politeama, determina del 26 novembre 2025",
        url: "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/dorota/teatro-politeama-costabile/determinazione-dirigenziale-n-445-del-26-11-2025.pdf#page=1",
      },
    ],
  ],
  [
    "C86C22000080009",
    [
      "edificio:teatro-umberto",
      {
        label:
          "Comune · recupero del Teatro Umberto, determina del 18 dicembre 2025",
        url: "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/dorota/teatro-umberto-lavori/dd-n-rs-503-del-18-12-2025-aggiudicazione-efficace.pdf#page=1",
      },
    ],
  ],
  [
    "C84J22000090009",
    [
      "edificio:palazzo-citta",
      {
        label:
          "Comune · programma triennale dei lavori pubblici 2026–2028, Palazzo di Città",
        url: "https://cloud.municipiumapp.it/s3/3458/allegati/lavori-pubblici/lp003013907952026001.pdf#page=4",
      },
    ],
  ],
  [
    "C84J18000000002",
    [
      "area:discarica-bagni",
      {
        label: "OpenCUP · bonifica dell’ex discarica di Bagni",
        url: "https://www.opencup.gov.it/portale/web/opencup/home/progetto/-/cup/C84J18000000002",
      },
    ],
  ],
]);

const related = (e?: PlaceEvidence) =>
  e?.method === "CIG" || e?.method === "CUP";

// Recompute one hop from primary evidence only. Reapplying after a live
// replacement drops links to withdrawn evidence and cannot spread geography
// between sibling contracts or between items on a shared agenda.
export function linkGeography(records: CivicRecord[]): CivicRecord[] {
  const clean = records.map((r) => {
    if (!r.placeIds.some((id) => related(r.placeEvidence?.[id]))) return r;
    const ids = r.placeIds.filter((id) => !related(r.placeEvidence?.[id]));
    return {
      ...r,
      placeIds: ids,
      placeConfidence: Object.fromEntries(
        ids.map((id) => [id, r.placeConfidence[id]]),
      ),
      placeEvidence: Object.fromEntries(
        ids.flatMap((id) =>
          r.placeEvidence?.[id] ? [[id, r.placeEvidence[id]]] : [],
        ),
      ),
      ...territorialScope(r.title, false, false),
    };
  });
  const targets = new Map(
    clean
      .filter(
        (r) =>
          r.geoScope === "locale" &&
          r.placeIds.length &&
          (r.kind === "contratto" || r.kind === "progetto"),
      )
      .map((r) => [r.id, r]),
  );
  return clean.map((r) => {
    if (
      r.placeIds.length ||
      r.geoScope !== "da_verificare" ||
      ![
        "delibera",
        "determina",
        "atto",
        "intervento",
        "contratto",
        "monitoraggio",
      ].includes(r.kind)
    )
      return r;
    const cigs = (r.relations ?? []).filter((k) =>
      /^contratto:(?!0{10}$)(?=.*\d)[A-Z0-9]{10}$/.test(k),
    );
    const cups = (r.relations ?? []).filter((k) =>
      /^progetto:[A-Z]\d\d[A-Z]\d{11}$/.test(k),
    );
    if (cigs.length > 1 || cups.length > 1) return r;
    // A framework covering different schools, parks or desks cannot
    // attribute every site to an individual order or invoice.
    if (
      cigs.some(
        (id) => id === "contratto:B312BA58C7" || id === "contratto:8262800643",
      ) ||
      cups.includes("progetto:C83J23000100006")
    )
      return r;
    const contract = cigs.length ? targets.get(cigs[0]) : undefined;
    const project = cups.length ? targets.get(cups[0]) : undefined;
    if (
      contract &&
      cups.length &&
      contract.relations?.some(
        (k) => k.startsWith("progetto:") && k !== cups[0],
      )
    )
      return r;
    const target = contract || project;
    const via = target?.id ?? cups[0];
    if (!via) return r;
    const method = via.startsWith("contratto:") ? "CIG" : "CUP";
    const placeEvidence: Record<string, PlaceEvidence> = {};
    const placeConfidence: CivicRecord["placeConfidence"] = {};
    function add(id: string, source: CivicSource) {
      if (!geoEntity(id) || id.startsWith("sez:") || id.startsWith("foglio:"))
        return;
      placeEvidence[id] = { method, source, via };
      placeConfidence[id] = "media";
    }
    if (target) {
      for (const id of target.placeIds) {
        if (target.placeConfidence[id] === "bassa") continue;
        add(id, target.placeEvidence?.[id]?.source ?? target.sources[0]);
      }
    } else {
      const known = projectSites.get(via.slice(9));
      if (known) add(...known);
    }
    const ids = Object.keys(placeEvidence);
    if (!ids.length) return r;
    return {
      ...r,
      placeIds: ids,
      geoScope: "locale",
      placeEvidence,
      placeConfidence,
      scopeEvidence:
        method === "CUP"
          ? "Ambito del progetto collegato. L’atto può riguardare solo una parte delle opere."
          : "Ambito del contratto identificato dal CIG.",
    };
  });
}
