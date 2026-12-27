/**
 * Public structures and named neighbourhoods from already published records.
 * Only explicitly verified landmark points in proposalGeography are copied.
 * A label by itself never supplies coordinates or a census assignment.
 */
import { censusAreas, censusBuildings } from "./geo-census";

export type SiteStreet = { id: string; source: string; url: string };
export const civilProtectionPlan =
  "https://lamezia-terme-api.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf";
const municipalStreet = (number: string, page: number): SiteStreet => ({
  id: "anncsu:" + number,
  source: "Comune · Piano di protezione civile, scheda 6, pag. " + page,
  url: civilProtectionPlan + "#page=" + page,
});
export type NamedPlace = {
  street?: SiteStreet;
  key: string;
  label: string;
  aliases?: string[];
  source: string;
  sourceUrl?: string;
  parentId?: string;
  lat?: number;
  lon?: number;
};

// Source references describe a named site, not its coordinates. Neither a
// generic event nor an institution's name alone locates the subject of an act.
const anac = (cig: string) => ({
  source: "ANAC · oggetto del contratto " + cig,
  sourceUrl:
    "https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=" +
    cig,
});
const cup = (code: string) => ({
  source: "OpenCUP · " + code,
  sourceUrl:
    "https://www.opencup.gov.it/portale/it/web/opencup/home/progetto/-/cup/" +
    code,
});
const agendaOctober = {
  source: "Comune di Lamezia Terme · ordine del giorno del 9 ottobre 2026",
  sourceUrl:
    "https://albo.tinnvision.cloud/allegati/2026_3221_1_X?ente=00301390795",
};
const fiala = {
  source: "il Lametino · tratto del Cottola presso Fialà",
  sourceUrl:
    "https://www.lametino.it/ultimora/detriti-nel-torrente-cottola-i-cittadini-ripulire-al-piu-presto.html",
};
const waterways = {
  source: "City One · corsi d’acqua di Lamezia Terme",
  sourceUrl:
    "https://cityonelamezia.it/2026/10/10/pulizia-dei-fiumi-in-citta-soddisfatti-per-lavvio-degli-interventi/",
};
const hamlets = {
  source: "il Lametino · viabilità delle contrade",
  sourceUrl:
    "https://www.lametino.it/ultime/lamezia-cristiano-e-villella-su-criticita-della-viabilita-nelle-frazioni-necessari-interventi.html",
};

const polling = {
  source: "Comune di Lamezia Terme · sedi scolastiche nel prospetto seggi 2021",
  sourceUrl:
    "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/elezioni%20REGIONALI%202021/prospetto-ubicazione-seggi.pdf",
};
const project = (id: number) => ({
  source: "Comune di Lamezia Terme · scheda PNRR " + id,
  sourceUrl:
    "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/" + id,
});
const sportsGrounds = {
  source: "Comune di Lamezia Terme · inventario immobili, impianti sportivi",
  sourceUrl:
    "https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2017/533/DOC_2017_533_Elenco_beni_immobili_al_18-09-2013.pdf#page=1",
};
const proposal = {
  source: "Lamezia Trasparente · ambiti descrittivi delle proposte",
  sourceUrl:
    "https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/proposal-geography-provenance.md",
};

// The three historical labels are for navigation only. Point coordinates are
// from quartieriGeoJson in artifacts/api-server/src/data/gis.ts.
export const neighbourhoods: NamedPlace[] = [
  {
    key: "nicastro",
    label: "Nicastro",
    lat: 38.9758,
    lon: 16.3185,
    parentId: "loc:07916010008",
    ...proposal,
  },
  {
    key: "sambiase",
    label: "Sambiase",
    lat: 38.9653632,
    lon: 16.2847257,
    parentId: "loc:07916010008",
    ...proposal,
  },
  { key: "bella", label: "Bella", ...polling },
  { key: "capizzaglie", label: "Capizzaglie", ...proposal },
  { key: "savutano", label: "Savutano", ...proposal },
  {
    key: "san-teodoro",
    label: "San Teodoro",
    aliases: ["S. Teodoro"],
    ...project(3295),
  },
  {
    key: "cafaldo",
    label: "Cafaldo",
    parentId: "quartiere:sambiase",
    source: "il Lametino · rione Cafaldo, Sambiase",
    sourceUrl:
      "https://www.lametino.it/ultime/lamezia-strade-dissestate-nel-rione-cafaldo-cristiano-e-villella-chiedono-rifacimento-del-manto-stradale.html",
  },
  ...["Creparizza", "Patelli"].map((name) => ({
    key: name.toLowerCase(),
    label: (name === "Patelli" ? "Quartiere " : "Rione ") + name,
    source:
      "Comune di Lamezia Terme · Piano strutturale comunale, rapporto ambientale, pagina 92",
    sourceUrl:
      "https://www.comune.lamezia-terme.cz.it/s3prod/uploads/ckeditor/attachments/9/3/8/1/3/1_rapporto_ambientale_ai_fini_della_VAS.pdf#page=92",
  })),
  { key: "timpone", label: "Timpone", ...project(3295) },
  { key: "anzaro", label: "Anzaro", ...project(3283) },
  {
    key: "santa-lucia",
    label: "Rione Santa Lucia",
    source: "CNR GNDCI · catalogo AVI, località Rione Santa Lucia",
    sourceUrl:
      "https://www.sici.gndci.cnr.it/php2/avi/catalogo_f_riassunto_d.php?comune=Lamezia+Terme&lingua=it",
  },
  {
    key: "caruso",
    label: "Rione Caruso",
    source: "Comune di Lamezia Terme · stradario elettorale",
    sourceUrl:
      "https://lamezia-terme-api.municipiumapp.it/system/attachments/attachment/attachment/1/8/6/7/8/1/Stradario_elettorale.pdf#page=12",
  },
  {
    key: "pietraliscia",
    label: "Quartiere Pietraliscia",
    source: "OpenStreetMap · toponimo tramite Mapcarta (non perimetro)",
    sourceUrl: "https://mapcarta.com/it/N10006197878",
  },
  {
    key: "orto-di-renda",
    label: "Quartiere Orto di Renda",
    source: "OpenStreetMap · toponimo tramite Mapcarta (non perimetro)",
    sourceUrl: "https://mapcarta.com/N8541228735",
  },
];

// School names must include the school type. In particular, "Fiorentino"
// alone does not distinguish the classical senior school and middle school.
const schoolNames: [string, string, string?, string?][] = [
  ["maggiore-perri", "Maggiore Perri"],
  ["pitagora", "Pitagora"],
  ["manzoni", "A. Manzoni", undefined, "Manzoni"],
  ["nicotera", "G. Nicotera"],
  ["bella", "Bella", "quartiere:bella"],
  ["san-teodoro", "San Teodoro", "quartiere:san-teodoro", "S. Teodoro"],
  ["zangarona", "Zangarona", "loc:07916010014"],
  ["fronti", "Fronti", "loc:07916010005"],
  ["canneto", "Canneto"],
  ["acquafredda", "Acquafredda", "loc:07916010002"],
  ["caronte", "Caronte", "loc:07916010004"],
  ["viale-nazioni", "Viale delle Nazioni", "loc:07916010011"],
  [
    "san-pietro",
    "San Pietro Lametino",
    "loc:07916010010",
    "S. Pietro Lametino",
  ],
  ["mancuso", "Mancuso"],
  ["scina", "Scinà"],
  ["tripodi", "Tripodi"],
  ["barbuto", "Barbuto"],
];

const sportsCentre = {
  source: "LameziaInforma · 17 maggio 2026",
  sourceUrl:
    "https://www.lameziainforma.it/sport/2026/05/17/una-cittadella-dello-sport-paraolimpico-allingresso-di-lamezia-terme-la-proposta-della-regione/67336/",
};

// Only exact road names in published night dossiers. The observation
// coordinates belong to surveyed sections, never to the road as a whole.
const nightRoads: [string, string, string, string[]?][] = [
  ["sp-73", "SP 73", "01_SP_73_Sambiase_Martirano", ["Strada provinciale 73"]],
  [
    "ss-280",
    "SS 280",
    "03_SS_280_dei_Due_Mari",
    ["Strada statale 280 dei Due Mari", "Strada statale 280"],
  ],
  ["sp-76", "SP 76", "04_SP_76"],
  ["sp-77", "SP 77", "05_SP_77"],
  ["sp-79", "SP 79", "06_SP_79"],
  ["sp-109", "SP 109", "07_SP_109"],
  ["sp-78", "SP 78", "08_SP_78"],
  ["sp-163", "SP 163", "14_SP_163"],
  [
    "via-teresa-calcutta",
    "Via Madre Teresa di Calcutta",
    "15_Via_Madre_Teresa_di_Calcutta",
  ],
  ["sp-159-1", "SP 159/1", "16_SP_159_1"],
  ["via-felice-scalzo", "Via Felice Scalzo", "20_Via_Felice_Scalzo"],
  ["via-pigna", "Via Pigna", "25_Via_Pigna"],
  [
    "viale-fortunato-damico",
    "Viale Fortunato D’Amico",
    "27_Viale_Fortunato_D_Amico",
  ],
  ["sp-169-1", "SP 169/1", "29_SP_169_1"],
  ["sp-110", "SP 110", "30_SP_110"],
];

// Local text references outside the pinned gazetteers have no map coordinates.
export const otherPlaces: (NamedPlace & { kind: "microarea" | "strada" })[] = [
  ...nightRoads.map(([key, label, file, aliases]) => ({
    key,
    label,
    aliases,
    kind: "strada" as const,
    source: "Lamezia di notte · dossier " + Number(file.split("_")[0]),
    sourceUrl: "/notte/dossier/" + file + ".pdf",
  })),
  {
    key: "piazza-5-dicembre",
    label: "Piazza 5 Dicembre",
    aliases: ["Piazza Cinque Dicembre"],
    kind: "strada",
    parentId: "quartiere:sambiase",
    source: "Lameziaterme.it · Piazza 5 Dicembre a Sambiase",
    sourceUrl:
      "https://www.lameziaterme.it/natale-lamezia-isa-muraca-festa-per-tutti-anche-sambiase/",
  },
  {
    key: "litorale-lametino",
    label: "Litorale lametino",
    kind: "microarea",
    aliases: ["Fascia costiera di Lamezia Terme", "Litorale di Lamezia Terme"],
    source: "Programma elettorale 2025 · mare e costa, pagina 17",
    sourceUrl:
      "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/elettorale/bilanci-preventivi-candidati-2025/programma-elettorale-mario-murone-e-liste-collegate-con-firme-omissate.pdf#page=17",
  },
  {
    key: "industriale-papa",
    label: "Area produttiva Papa Benedetto XVI",
    aliases: [
      "Area industriale Papa Benedetto XVI",
      "Zona ex Sir",
      "Area ex Sir",
      "Area industriale ex Sir",
    ],
    kind: "microarea",
    source:
      "Regione Calabria · Valutazione del rumore ambientale, pagina 4, denominazione precedente e attuale",
    sourceUrl:
      "https://www.regione.calabria.it/wp-content/uploads/2026/04/Valutazione_rumore_ambientale_2022.pdf#page=4",
  },
  {
    key: "piano-api",
    label: "Piano A.P.I.",
    aliases: ["Piano API"],
    kind: "microarea",
    ...cup("C85E22000130006"),
  },
  {
    key: "calvario",
    label: "Località Calvario",
    kind: "microarea",
    source: "Comune di Lamezia Terme · avviso ai creditori",
    sourceUrl: "https://comune.lamezia-terme.cz.it/it/news/2027584",
  },
  {
    key: "discarica-bagni",
    label: "Ex discarica di località Bagni",
    aliases: ["discarica di località Bagni", "discarica in località Bagni"],
    kind: "microarea",
    ...cup("C84J18000000002"),
  },
  { key: "cottola", label: "Torrente Cottola", kind: "microarea", ...fiala },
  {
    key: "fiala",
    label: "Località Fialà",
    aliases: ["ponte di Fialà", "presso Fialà"],
    kind: "microarea",
    ...fiala,
  },
  {
    key: "fiume-amato",
    label: "Fiume Amato",
    kind: "microarea",
    ...anac("B506125DA1"),
  },
  {
    key: "niola",
    label: "Torrente Niola/Piedichiusa",
    aliases: ["torrente Niola", "torrente Piedichiusa"],
    kind: "microarea",
    ...agendaOctober,
  },
  ...["Canne", "Piazza", "Cantagalli", "Fella", "Gabella"].map((name) => ({
    key: "torrente-" + name.toLowerCase(),
    label: "Torrente " + name,
    kind: "microarea" as const,
    ...waterways,
  })),
  { key: "filicioni", label: "Filicioni", kind: "microarea", ...hamlets },
  {
    key: "cubiti",
    label: "Località Cubiti",
    aliases: ["contrada Cubiti"],
    kind: "microarea",
    ...hamlets,
  },
  {
    key: "parco-impastato",
    label: "Parco Peppino Impastato",
    aliases: ["Parco Impastato"],
    kind: "microarea",
    parentId: "anncsu:1245808",
    source:
      "Comune di Lamezia Terme · Parco Peppino Impastato, via Roberto il Guiscardo",
    sourceUrl:
      "https://www.comune.lamezia-terme.cz.it/it/vivere/parco-peppino-impastato",
  },
  {
    key: "parco-xxv-aprile",
    label: "Parco XXV Aprile",
    aliases: ["Parco 25 Aprile"],
    kind: "microarea",
    parentId: "anncsu:1245400",
    source: "Comune di Lamezia Terme · Parco XXV Aprile, via Gioacchino Murat",
    sourceUrl: "https://comune.lamezia-terme.cz.it/it/vivere/702734",
  },
  {
    key: "parco-mastroianni",
    label: "Parco fluviale Felice Mastroianni",
    aliases: [
      "Parco Mastroianni",
      "Parco fluviale Mastroianni",
      "Parco Felice Mastroianni",
    ],
    kind: "microarea",
    parentId: "anncsu:1245346",
    source:
      "Comune di Lamezia Terme · Parco fluviale Felice Mastroianni, via Francesco Ferlaino",
    sourceUrl: "https://www.comune.lamezia-terme.cz.it/it/vivere/702735",
  },
  {
    key: "parco-barisco",
    label: "Parco Barisco",
    aliases: ["Parco comunale Barisco"],
    kind: "microarea",
    parentId: "anncsu:1245513",
    source:
      "Regione Calabria · decreto 18585 del 4 dicembre 2025, pagina 8, vico II Garibaldi",
    sourceUrl:
      "https://calabriaeuropa.regione.calabria.it/wp-content/uploads/2025/12/AAO-Lamezia-Tereme-decreto-di-approvazione-n.-18585_del_04-12-2025.pdf#page=8",
  },
  {
    key: "parco-gancia",
    label: "Parco Gancia",
    kind: "microarea",
    source: "Comune di Lamezia Terme · Albo 2026/2849, pagina 6",
    sourceUrl: "https://albo.tinnvision.cloud/?ente=00301390795",
  },
  {
    key: "parco-argada",
    street: {
      id: "anncsu:1245871",
      source:
        "LameziaInforma · parco in via Santa Bernardette, 8 novembre 2026",
      url: "https://www.lameziainforma.it/istituzione/2026/11/08/passi-in-avanti-per-la-realizzazione-di-un-playground-in-una-porzione-del-parco-adelchi-argada/70172/",
    },
    label: "Parco Adelchi Argada",
    aliases: ["Parco Argada"],
    kind: "microarea",
    source: "LameziaInforma · area per cani nel parco Argada",
    sourceUrl:
      "https://www.lameziainforma.it/istituzione/2026/11/19/area-cani-nel-parco-argada-interamente-a-spese-dei-privati-che-vorranno-sponsorizzarla/70354/",
  },
  {
    key: "villetta-reillo",
    label: "Villetta Reillo",
    kind: "microarea",
    parentId: "quartiere:bella",
    source: "Lameziaterme.it · villetta Reillo",
    sourceUrl:
      "https://www.lameziaterme.it/quartiere-bella-masi-pd-lamezia-albero-di-20-metri-sui-tetti-delle-case/",
  },
  {
    key: "parco-itali",
    label: "Parco giochi di via degli Itali",
    aliases: ["parco di via degli Itali"],
    kind: "microarea",
    parentId: "anncsu:1245219",
    source: "City One · parco di via degli Itali",
    sourceUrl:
      "https://www.cityonelamezia.it/degrado-al-parco-di-via-degli-itali-branca-sicurezza-e-manutenzione-lamministrazione-continua-a-non-intervenire/",
  },
  {
    key: "mercato-cosentino",
    label: "Area mercatale Pino Cosentino",
    aliases: ["Mercato settimanale Pino Cosentino", "mercato Pino Cosentino"],
    kind: "microarea",
    parentId: "quartiere:sambiase",
    source: "Comune di Lamezia Terme · ordinanza di spostamento del mercato",
    sourceUrl:
      "https://cloud.municipiumapp.it/s3/3458/allegati/ordinanza-spostamento-mercato.pdf",
  },
  {
    key: "ponte-sant-antonio",
    label: "Ponte Sant’Antonio",
    aliases: ["Ponte S. Antonio"],
    kind: "microarea",
    parentId: "quartiere:nicastro",
    source: "Corriere di Lamezia · zona Ponte S. Antonio",
    sourceUrl:
      "https://www.corrieredilamezia.it/attualita/2026_05_29/lamezia-petizione-dei-cittadini-per-rilancio-zona-ponte-s-antonio_63249/",
  },
  {
    key: "ciclabile-tre-borghi",
    label: "Pista ciclabile Via dei Tre Borghi",
    kind: "microarea",
    ...project(3289),
  },
  {
    key: "ciclabile-mare",
    label: "Pista ciclabile Via del Mare",
    kind: "microarea",
    ...project(3289),
  },
  {
    key: "ciclabile-ulivi",
    label: "Pista ciclabile Via degli Ulivi",
    kind: "microarea",
    ...project(3289),
  },
  {
    key: "ciclabile-scavi-terme",
    label: "Pista ciclabile Via degli Scavi e delle Terme",
    kind: "microarea",
    ...project(3289),
  },
  {
    key: "cimitero-sambiase",
    label: "Cimitero di Sambiase",
    kind: "microarea",
    parentId: "quartiere:sambiase",
    ...agendaOctober,
  },
  {
    key: "cimitero-nicastro",
    label: "Cimitero di Nicastro",
    kind: "microarea",
    parentId: "quartiere:nicastro",
    ...agendaOctober,
  },
  {
    key: "cimitero-sant-eufemia",
    label: "Cimitero di Sant’Eufemia Lamezia",
    aliases: ["Cimitero di Sant’Eufemia"],
    kind: "microarea",
    parentId: "loc:07916010011",
    ...agendaOctober,
  },
  {
    key: "stretto",
    label: "Località Stretto",
    kind: "microarea",
    ...sportsCentre,
  },
  { key: "mitoio", label: "Parco Mitoio", kind: "microarea", ...project(3279) },
  {
    key: "bagni",
    label: "Fiume Bagni",
    aliases: ["Torrente Bagni", "foce del Bagni"],
    kind: "microarea",
    ...project(3279),
  },
  {
    key: "via-mennea",
    label: "Via Pietro Mennea",
    kind: "strada",
    source: "il Lametino · tratto fra via del Progresso e il palazzetto",
    sourceUrl:
      "https://www.lametino.it/ultimora/lamezia-lallarme-dei-residenti-senza-illuminazione-tratto-via-del-progresso-nuovo-palazzetto-pronti-a-lanciare-petizione.html",
  },
  ...censusAreas,
];

export const landmarks: NamedPlace[] = [
  {
    key: "santa-maria-goretti",
    label: "Chiesa di Santa Maria Goretti",
    source: "Diocesi di Lamezia Terme · Santa Maria Goretti",
    sourceUrl:
      "https://www.diocesidilameziaterme.it/san-giovanni-calabria/s-maria-goretti-in-lamezia-terme",
  },
  {
    key: "redentore",
    label: "Parrocchia del Santissimo Redentore",
    source: "Diocesi di Lamezia Terme · Santissimo Redentore",
    sourceUrl:
      "https://www.diocesidilameziaterme.it/san-giovanni-calabria/ss-redentore-in-lamezia-terme",
  },
  {
    key: "museo-archeologico",
    label: "Museo archeologico lametino",
    source: "Comune di Lamezia Terme · Museo archeologico lametino",
    sourceUrl: "https://comune.lamezia-terme.cz.it/it/vivere/702726",
  },
  {
    key: "san-domenico",
    label: "Complesso monumentale di San Domenico",
    source: "Comune di Lamezia Terme · Complesso monumentale di San Domenico",
    sourceUrl: "https://comune.lamezia-terme.cz.it/it/vivere/702726",
  },
  {
    key: "chiostro-san-domenico",
    label: "Chiostro di San Domenico",
    source: "Comune di Lamezia Terme · Chiostro di San Domenico",
    sourceUrl:
      "https://www.comune.lamezia-terme.cz.it/it/vivere/chiostro-ex-convento-san-domenico",
  },
  {
    key: "palazzo-nicotera",
    label: "Palazzo Nicotera-Severisio",
    source: "Comune di Lamezia Terme · Palazzo Nicotera-Severisio",
    sourceUrl: "https://comune.lamezia-terme.cz.it/it/vivere/751221",
    parentId: "quartiere:nicastro",
  },
  {
    key: "casa-cultura",
    label: "Hub Casa della cultura",
    aliases: ["Casa della cultura"],
    source: "Comune di Lamezia Terme · Hub · Casa della cultura",
    sourceUrl: "https://comune.lamezia-terme.cz.it/it/vivere/760958",
  },
  {
    key: "abbazia-santa-maria",
    label: "Abbazia benedettina di Santa Maria",
    source: "Comune di Lamezia Terme · Abbazia benedettina di Santa Maria",
    sourceUrl: "https://comune.lamezia-terme.cz.it/it/vivere/702724",
  },
  {
    key: "palazzo-citta",
    label: "Palazzo di Città",
    aliases: [
      "Palazzo comunale",
      "Sede comunale via Senatore Arturo Perugini",
      "Municipio di Lamezia Terme",
    ],
    parentId: "anncsu:1245923",
    source:
      "Comune di Lamezia Terme · Palazzo di Città, via Perugini · opere pubbliche 2026–2028, pagina 4",
    sourceUrl:
      "https://cloud.municipiumapp.it/s3/3458/allegati/lavori-pubblici/lp003013907952026001.pdf#page=4",
  },
  {
    key: "calabria-food",
    label: "Calabria Food & Tourism Academy",
    aliases: [
      "Calabria Food and Tourism Academy",
      "Centro servizi per le imprese nell’area industriale Papa",
      "Centro servizi polifunzionale per le imprese sito nell’area produttiva Papa Benedetto XVI",
    ],
    parentId: "area:industriale-papa",
    source: "Calabria Food & Tourism Academy · sede dell’Academy",
    sourceUrl:
      "https://www.calabriafoodtourismacademy.it/lacademy-apre-le-porte-calabria-foodtourism-academy-e-realta/",
  },
  {
    key: "scuola-borrello",
    label: "Scuola E. Borrello",
    aliases: [
      "scuola Borrello",
      "scuola primaria Borrello",
      "scuola elementare Borrello",
      "scuola primaria E. Borrello",
      "scuola elementare E. Borrello",
      "edificio scolastico E. Borrello",
      // The polling directory lists this same building by its square.
      "scuola Piazza 5 Dicembre",
      "scuola elementare Piazza 5 Dicembre",
      "scuola primaria Piazza 5 Dicembre",
      "plesso Piazza 5 Dicembre",
      "plesso scolastico Piazza 5 Dicembre",
      "edificio scolastico Piazza 5 Dicembre",
    ],
    parentId: "area:piazza-5-dicembre",
    source:
      "I.C. Borrello/Fiorentino · plesso Borrello, piazza 5 Dicembre, pagina 14",
    sourceUrl:
      "https://vecchiosito.icborrellofiorentino.edu.it/wp-content/uploads/sites/720/vecchiosito/www.icborrellofiorentino.edu.it/attachments/article/1099/piano%20di%20emergenza%20e%20di%20evacuazione.pdf#page=14",
  },
  {
    key: "scuola-nicholas-green",
    street: municipalStreet("1245871", 78),
    label: "Scuola Nicholas Green",
    aliases: [
      "Scuola dell’infanzia Nicholas Green",
      "scuola materna Nicholas Green",
      "plesso Nicholas Green",
    ],
    parentId: "quartiere:nicastro",
    source:
      "Comune di Lamezia Terme · Piano di protezione civile, scuole, voce 30",
    sourceUrl:
      "https://lamezia-terme-api.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf",
  },
  {
    key: "concattedrale-san-benedetto",
    label: "Concattedrale di San Benedetto",
    aliases: ["Concattedrale San Benedetto"],
    ...cup("C88I21000370001"),
  },
  {
    key: "comando-polizia-locale",
    label: "Sala operativa del Comando di Polizia locale",
    aliases: [
      "sala operativa del comando della polizia locale",
      "sede del comando della polizia locale",
    ],
    parentId: "anncsu:1245923",
    source:
      "Comune di Lamezia Terme · sede del comando di Polizia locale, via Perugini",
    sourceUrl: "https://comune.lamezia-terme.cz.it/it/vivere/702723",
  },
  {
    key: "nuovo-palazzetto",
    label: "Nuovo Palazzetto dello Sport",
    aliases: [
      "nuovo palazzetto",
      "palazzetto dello sport in località Stretto",
      "palazzetto dello sport località Stretto",
      "palazzetto di via Pietro Mennea",
    ],
    parentId: "area:stretto",
    ...anac("BCD358274C"),
  },
  {
    key: "stadio-dippolito",
    label: "Stadio G. D’Ippolito",
    aliases: [
      "Stadio G. Dippolito",
      "Stadio D’Ippolito",
      "Stadio Dippolito",
      "Stadio comunale G. D’Ippolito",
      "Stadio Guido D’Ippolito",
      "Campo sportivo G. D’Ippolito",
    ],
    parentId: "anncsu:1245459",
    ...sportsGrounds,
  },
  {
    key: "stadio-provenzano",
    label: "Stadio Provenzano",
    aliases: [
      "Stadio R. Provenzano",
      "Campo sportivo Provenzano",
      "Campo sportivo R. Provenzano",
    ],
    parentId: "anncsu:1245409",
    ...sportsGrounds,
  },
  {
    key: "impianto-fronti",
    label: "Impianto sportivo Fronti",
    aliases: [
      "Impianto sportivo di Fronti",
      "Campo sportivo Fronti",
      "Campo sportivo di Fronti",
    ],
    parentId: "loc:07916010005",
    ...anac("B559863E11"),
  },
  {
    key: "biblioteca-comunale",
    label: "Biblioteca comunale",
    aliases: [
      "Biblioteca comunale di Lamezia Terme",
      "Biblioteca comunale Oreste Borrello",
      "Biblioteca Oreste Borrello",
    ],
    parentId: "quartiere:nicastro",
    source:
      "Comune di Lamezia Terme · Biblioteca comunale Oreste Borrello, Nicastro",
    sourceUrl:
      "https://www.comune.lamezia-terme.cz.it/it/vivere/biblioteca-comunale-oreste-borrello",
  },
  {
    key: "teatro-umberto",
    label: "Teatro Umberto",
    aliases: ["Teatro Umberto I"],
    parentId: "anncsu:1245837",
    source: "Comune di Lamezia Terme · Teatro Umberto, piazzetta San Domenico",
    sourceUrl: "https://comune.lamezia-terme.cz.it/it/vivere/702714",
  },
  {
    key: "palestra-gatti",
    label: "Palestra S. Gatti",
    aliases: ["palestra comunale Gatti", "palestra Gatti"],
    parentId: "anncsu:1245223",
    source: "Lameziaterme.it · palestra comunale Gatti",
    sourceUrl:
      "https://www.lameziaterme.it/palestra-comunale-gatti-asd-cestistica-lamezia-2018-igiene-responsabilita/",
  },
  {
    key: "polo-campanella-fiorentino",
    label: "Polo liceale Campanella-Fiorentino",
    parentId: "quartiere:nicastro",
    source: "Lameziaterme.it · polo liceale a Nicastro",
    sourceUrl:
      "https://www.lameziaterme.it/polo-liceale-freddo-studenti-costretti-portare-coperte/",
  },
  {
    key: "isola-ecologica-rotoli",
    label: "Isola ecologica di Rotoli",
    aliases: ["centro comunale di raccolta rifiuti contrada Rotoli"],
    parentId: "anncsu:1245815",
    source: "Lameziaterme.it · isola ecologica di Rotoli",
    sourceUrl:
      "https://www.lameziaterme.it/rotoli-masi-chiarezza-su-code-attese-isola-ecologica/",
  },
  {
    key: "nido-conforti",
    label: "Nido di via Conforti",
    parentId: "anncsu:1245178",
    ...anac("BAB04D8A03"),
  },
  {
    key: "nido-spartivento",
    label: "Nido di via Spartivento",
    parentId: "anncsu:1245942",
    ...anac("BAB04D9AD6"),
  },
  {
    key: "nido-giovanni-xxiii",
    label: "Nido di via Giovanni XXIII",
    parentId: "anncsu:1245423",
    ...anac("BAB04DABA9"),
  },
  {
    key: "media-sant-eufemia",
    label: "Scuola media di Sant’Eufemia",
    parentId: "loc:07916010011",
    ...anac("80442759B9"),
  },
  {
    key: "scuola-capizzaglie",
    street: municipalStreet("1245827", 78),
    label: "Scuola dell’infanzia e primaria Capizzaglie",
    parentId: "quartiere:capizzaglie",
    ...anac("7959659665"),
  },
  {
    key: "scuola-don-milani-san-teodoro",
    label: "Edificio scolastico Don Milani – San Teodoro",
    aliases: ["scuola Don Milani San Teodoro"],
    parentId: "quartiere:san-teodoro",
    ...anac("B5C106C88E"),
  },
  {
    key: "ex-zuccherificio",
    label: "Ex Zuccherificio",
    parentId: "loc:07916010011",
    source: "il Lametino · area dell’ex Zuccherificio ed ex Opificio",
    sourceUrl:
      "https://www.lametino.it/ultime/lamezia-forza-italia-rilancia-la-rigenerazione-dellarea-ex-zuccherificio-ed-ex-opificio.html",
  },
  {
    key: "ex-opificio",
    label: "Ex Opificio di Sant’Eufemia",
    aliases: ["ex Opificio area Sant’Eufemia"],
    parentId: "loc:07916010011",
    source: "il Lametino · area dell’ex Zuccherificio ed ex Opificio",
    sourceUrl:
      "https://www.lametino.it/ultime/lamezia-forza-italia-rilancia-la-rigenerazione-dellarea-ex-zuccherificio-ed-ex-opificio.html",
  },

  ...schoolNames.map(([key, name, parentId, alias]) => ({
    key: "scuola-" + key,
    label: "Scuola " + name,
    parentId,
    aliases: [
      "edificio scolastico",
      "plesso",
      "plesso scolastico",
      "scuola",
      "scuola elementare",
      "scuola primaria",
      "scuola media",
      "scuola media statale",
      "scuola materna",
    ].flatMap((prefix) =>
      [name, ...(alias ? [alias] : [])].map((n) => prefix + " " + n),
    ),
    ...polling,
  })),
  {
    key: "stadio-carlei",
    label: "Stadio Carlei",
    parentId: "area:stretto",
    ...sportsCentre,
  },
  {
    key: "mensa-ardito-don-bosco",
    label: "Mensa presso l’Istituto Comprensivo Ardito – Don Bosco",
    aliases: [
      "mensa scolastica Ardito Don Bosco",
      "mensa dell’Istituto Comprensivo Ardito Don Bosco",
      "mensa Ardito Don Bosco",
    ],
    parentId: "anncsu:1245808",
    ...cup("C85E24000220006"),
  },
  {
    key: "rambaldi-de-fazio",
    label: "Polo tecnologico professionale Rambaldi-De Fazio",
    aliases: ["polo Rambaldi-De Fazio", "istituto Rambaldi-De Fazio"],
    source: "il Lametino · accesso al polo scolastico",
    sourceUrl:
      "https://www.lametino.it/ultimora/lamezia-nuovo-cdu-provincia-intervenga-per-migliorare-laccesso-al-polo-rambaldi-de-fazio.html",
  },
  { key: "liceo-fiorentino", label: "Liceo classico Fiorentino", ...polling },
  {
    key: "media-fiorentino",
    label: "Scuola media Fiorentino",
    aliases: ["Scuola media statale Fiorentino"],
    ...polling,
  },
  {
    key: "plesso-rose",
    label: "Plesso scolastico di via delle Rose",
    aliases: [
      "plesso scolastico ubicato in via delle Rose",
      "plesso scolastico via delle Rose",
      "plesso di via delle Rose",
      "plesso via delle Rose",
      "scuola di via delle Rose",
    ],
    parentId: "anncsu:1245266",
    ...project(3310),
  },
  // Comune, atto 205/2025 (Nike–Estia external works) expressly names
  // both nurseries on via della Vittoria, independent of their public CUPs.
  // See pnrrRelatedMunicipalAttachments.ts for the attachment identifiers.
  {
    key: "nido-estia",
    label: "Asilo nido Estia",
    aliases: ["nido Estia", "nido d'infanzia Estia"],
    parentId: "anncsu:1245261",
    ...project(3304),
  },
  {
    key: "nido-nike",
    label: "Asilo nido Nike",
    aliases: ["nido Nike", "nido d'infanzia Nike"],
    parentId: "anncsu:1245261",
    ...project(3302),
  },
  {
    key: "nido-ligea",
    label: "Nido d’infanzia Ligea",
    aliases: ["nido Ligea", "asilo nido Ligea"],
    parentId: "area:piano-api",
    ...cup("C85E22000130006"),
  },
  {
    key: "stadio-renda",
    label: "Stadio Gianni Renda",
    aliases: [
      "stadio Renda",
      "stadio G. Renda",
      "stadio comunale G. Renda",
      "stadio comunale Gianni Renda",
      "campo sportivo G. Renda",
      // ANAC B86BF82999. The same venue for Gioiese–Vibonese, 7 Jan 2024,
      // is reported under both names. Keep these full facility aliases only.
      // https://www.lacnews24.it/sport/serie-d-si-torna-in-campo-dopo-la-pausa-natalizia-a-lamezia-la-sfida-tra-gioiese-e-vibonese-bad0nvhi
      // https://vibosport.it/vibonese-busce-pensa-alla-gioiese-e-al-futuro-daremo-sempre-il-massimo/
      "campo sportivo comunale Giovanni Renda",
      "stadio Giovanni Renda",
    ],
    parentId: "quartiere:sambiase",
    ...project(3238),
  },
  {
    key: "stadio-riga",
    label: "Stadio Rocco Riga",
    aliases: [
      "stadio Riga",
      "stadio R. Riga",
      "stadio comunale Rocco Riga",
      "campo sportivo R. Riga",
    ],
    parentId: "loc:07916010011",
    ...project(3237),
  },
  {
    key: "castello-normanno-svevo",
    label: "Castello Normanno-Svevo",
    aliases: ["Castello Normanno"],
    parentId: "quartiere:san-teodoro",
    source:
      "Comune di Lamezia Terme · Castello Normanno sulla collina di San Teodoro",
    sourceUrl: "https://www.comune.lamezia-terme.cz.it/it/vivere/702728",
  },
  {
    key: "teatro-grandinetti",
    label: "Teatro comunale Grandinetti",
    aliases: [
      "teatro Grandinetti",
      "Cinema Grandinetti di Nicastro",
      "Cinema Teatro Grandinetti Nicastro",
    ],
    parentId: "anncsu:1245169",
    source:
      "Comune di Lamezia Terme · Teatro Grandinetti, via Colonnello Cassoli",
    sourceUrl:
      "https://www.comune.lamezia-terme.cz.it/it/vivere/teatro-grandinettit",
  },
  {
    key: "teatro-costabile",
    street: municipalStreet("1245442", 81),
    label: "Teatro Politeama Franco Costabile",
    aliases: [
      "Teatro Politeama",
      "teatro Franco Costabile",
      "teatro Costabile",
      "Politeama Franco Costabile",
      "Politeama Costabile",
    ],
    parentId: "quartiere:sambiase",
    source: "Corriere di Lamezia · 17 novembre 2026",
    sourceUrl:
      "https://www.corrieredilamezia.it/politica/2026_11_17/lamezia-progetto-civico-italia-dove-finito-il-teatro-costabile_68412/",
  },
  {
    key: "ex-cinema-grandinetti",
    label: "Ex Cinema Grandinetti",
    aliases: [
      "ex Cinema Teatro Grandinetti",
      "Cinema Teatro Grandinetti di Sambiase",
      "cinema Grandinetti",
      // PN Metro Plus LAM6.4.3.1.a (C82H24000150006) names the former
      // cinema in via Vittorio Veneto, distinct from the municipal theatre.
      // https://pnmetroplus.gov.it/progetto/?id=LAM6.4.3.1.a
      "recupero del cinema teatro Grandinetti",
      "Teatro Grandinetti sito in via Vittorio Veneto",
      "Teatro Grandinetti in via Vittorio Veneto",
    ],
    lat: 38.96586,
    lon: 16.27891,
    parentId: "anncsu:1246056",
    source: "OpenStreetMap / Mapcarta · way 596701561",
    sourceUrl: "https://mapcarta.com/W596701561",
  },
  {
    key: "palasparti",
    label: "Palazzetto dello Sport Alfio Sparti",
    aliases: ["PalaSparti", "Pala Sparti"],
    lat: 38.96492,
    lon: 16.2959,
    parentId: "quartiere:sambiase",
    source: "OpenStreetMap / Mapcarta · way 303144181",
    sourceUrl: "https://mapcarta.com/W303144181",
  },
  {
    key: "ospedale-giovanni-paolo-ii",
    label: "Presidio ospedaliero Giovanni Paolo II",
    aliases: [
      "Area ospedaliera Giovanni Paolo II",
      "Ospedale Giovanni Paolo II",
      "P.O. Giovanni Paolo II",
      "Ospedale Giovanni Paolo Secondo",
      "Presidio ospedaliero Giovanni Paolo Secondo",
    ],
    // The proposals disagree on the quarter. Keep the official point only.
    lat: 38.9583756,
    lon: 16.3001498,
    source: "Regione Calabria · DGR 720/2023, strutture ospedaliere",
    sourceUrl:
      "https://www.regione.calabria.it/wp-content/uploads/2023/12/dgr--720----del-15.12.2023-_.pdf",
  },
  ...censusBuildings,
];
