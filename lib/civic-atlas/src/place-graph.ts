import { locations, provenance, sheets } from "./geo-data.generated";
import type { GeoMatch } from "./geography";
import { publicPlace } from "./place-names";
import { cadastralContexts } from "./street-areas";

export const pollingSource =
  "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/elettorale/2025-comunali/prospetto-sezioni-elettorali-lamezia-terme_con_variazioni-e-seggi-disabili.pdf";
const city = "comune:079160";
const plan =
  "https://www.comune.lamezia-terme.cz.it/s3prod/uploads/ckeditor/attachments/9/3/8/1/3/1_rapporto_ambientale_ai_fini_della_VAS.pdf#page=";
const schools =
  "https://www.regione.calabria.it/website/organizzazione/dipartimento6/subsite/edilizia/scuole/anagrafeediliziascolastica/cz/";
const dunant =
  "https://www.ic-gatti-manzoni-augruso.edu.it/luogo/via-jean-henry-dunant/";
const perri =
  "https://icperripitagoradonmilani.edu.it/wp-content/uploads/2025/03/1-DVR_IC_PERRI-PITAGORA_2024-25-AGGIORNAMENTO-4-GENNAIO.pdf#page=5";
const schoolRegister = "Regione Calabria · Anagrafe edilizia scolastica, voce ";
const sites: [string, string, string, string, string][] = [
  [
    "scuola-nicotera",
    "1245010",
    "VIA ANTONIO GRAMSCI",
    "Comune · accesso elettorale alla scuola Giovanni Nicotera, sezioni 42 e 43 nel 2025",
    pollingSource + "#page=1",
  ],
  [
    "scuola-canneto",
    "1245958",
    "VIA TALETE",
    "Comune · accesso elettorale della sezione 31, ex contrada Canneto, 2025",
    pollingSource + "#page=1",
  ],
  [
    "san-domenico",
    "1245838",
    "VIA SAN DOMENICO",
    "Ministero della cultura · Complesso monumentale di San Domenico, dicembre 2019",
    "https://cultura.gov.it/articolo/1-dicembre-2019-tornano-le-domeniche-gratuite",
  ],
  [
    "ospedale-giovanni-paolo-ii",
    "1245923",
    "VIA SENATORE ARTURO PERUGINI",
    "Azienda sanitaria provinciale di Catanzaro · presidio ospedaliero di Lamezia Terme",
    "https://www.asp.cz.it/presidi-ospedalieri/presidio-ospedaliero-lamezia-terme/",
  ],
  [
    "santa-maria-goretti",
    "1245044",
    "VIA BEATO ANGELICO",
    "Diocesi di Lamezia Terme · Santa Maria Goretti",
    "https://www.diocesidilameziaterme.it/san-giovanni-calabria/s-maria-goretti-in-lamezia-terme",
  ],
  [
    "rambaldi-de-fazio",
    "1245828",
    "VIA SALVATORE MICELI",
    "Polo Rambaldi-De Fazio · una delle sedi",
    "https://ptprambaldidefazio.edu.it/luogo/",
  ],
  [
    "biblioteca-comunale",
    "1245974",
    "PIAZZA TOMMASO CAMPANELLA",
    "Comune · Biblioteca Oreste Borrello",
    "https://comune.lamezia-terme.cz.it/it/vivere/702718",
  ],
  [
    "casa-cultura",
    "1245256",
    "VIA DELLA QUERCIA ANTICA",
    "Comune · Casa della cultura",
    "https://comune.lamezia-terme.cz.it/it/vivere/760958",
  ],
  [
    "scuola-maggiore-perri",
    "1245418",
    "CORSO GIOVANNI NICOTERA",
    "Istituto Perri Pitagora · sede del plesso 2024–2025",
    perri,
  ],
  [
    "scuola-pitagora",
    "1245486",
    "VIALE PRIMO MAGGIO",
    "Istituto Perri Pitagora · sede del plesso 2024–2025",
    perri,
  ],
  [
    "scuola-manzoni",
    "1245346",
    "VIA FRANCESCO FERLAINO",
    "Istituto Gatti Manzoni Augruso · sede di via Francesco Ferlaino",
    "https://www.ic-gatti-manzoni-augruso.edu.it/luogo/via-francesco-ferlaino-lamezia-terme/",
  ],
  [
    "scuola-scina",
    "1245808",
    "VIA ROBERTO IL GUISCARDO",
    schoolRegister + "406 · Scinà Romeo",
    schools,
  ],
  [
    "liceo-fiorentino",
    "1245572",
    "VIA LEONARDO DA VINCI",
    schoolRegister + "425 · liceo classico",
    schools,
  ],
  [
    "scuola-mancuso",
    "1245561",
    "VIA JEAN HENRY DUNANT",
    "Istituto Gatti Manzoni Augruso · primaria Francesca Mancuso",
    dunant,
  ],
  [
    "scuola-tripodi",
    "1245561",
    "VIA JEAN HENRY DUNANT",
    "Istituto Gatti Manzoni Augruso · infanzia Rosa Tripodi",
    dunant,
  ],
  [
    "scuola-barbuto",
    "1245561",
    "VIA JEAN HENRY DUNANT",
    schoolRegister + "438 · denominazione storica",
    schools,
  ],
  [
    "concattedrale-san-benedetto",
    "1245923",
    "VIA SENATORE ARTURO PERUGINI",
    "Calabria Turistica · Chiesa interparrocchiale di San Benedetto",
    "https://www.calabriaturistica.it/posti/chiesa-interparrocchiale-di-san-benedetto-lamezia-terme/",
  ],
];

export type PlaceLink = {
  from: string;
  to: string;
  type:
    | "districtContext"
    | "parkAccess"
    | "districtService"
    | "disputedDistrict"
    | "streetGroup"
    | "directory"
    | "municipality"
    | "register"
    | "gazetteer"
    | "census"
    | "sheet"
    | "historic"
    | "statistical"
    | "area"
    | "housedIn"
    | "address"
    | "pointSection"
    | "pointSheet"
    | "formerName"
    | "cadastralName";
  source: string;
  url: string;
};
export function isContainment(type: PlaceLink["type"]) {
  return (
    type === "municipality" ||
    type === "census" ||
    type === "sheet" ||
    type === "historic"
  );
}

export function checkLinks(
  places: Record<string, GeoMatch>,
  links: PlaceLink[],
) {
  const seen = new Set<string>(),
    parents = new Map<string, string[]>();
  for (const { from, to, type, source, url } of links) {
    const key = [from, type, to].join("|");
    if (
      !places[from] ||
      !places[to] ||
      from === to ||
      !source.trim() ||
      !/^https:\/\/|^\/[^/]/.test(url) ||
      seen.has(key)
    )
      throw Error("Invalid place link " + key);
    seen.add(key);
    if (type === "address" && places[to].kind !== "strada")
      throw Error("Invalid street " + key);
    if (isContainment(type)) {
      if (places[to].kind === "strada")
        throw Error("Street as container " + key);
      parents.set(from, [...(parents.get(from) ?? []), to]);
    }
  }
  const active = new Set<string>(),
    done = new Set<string>();
  function visit(id: string) {
    if (active.has(id)) throw Error("Place cycle " + id);
    if (done.has(id)) return;
    active.add(id);
    for (const to of parents.get(id) ?? []) visit(to);
    active.delete(id);
    done.add(id);
  }
  for (const id of parents.keys()) visit(id);
}

// Every profile can reach the municipality. These links state which register
// names the place, never membership: only documented links enter dct:isPartOf.
function withRegisters(
  places: Record<string, GeoMatch>,
  documented: PlaceLink[],
  associated: ReadonlySet<string>,
) {
  const linked = new Set(documented.map((e) => e.from));
  const links = [...documented];
  for (const p of Object.values(places)) {
    if (p.id === city || linked.has(p.id) || associated.has(p.id)) continue;
    links.push({
      from: p.id,
      to: city,
      type: p.id.startsWith("anncsu:") ? "register" : "gazetteer",
      source: p.source,
      url: p.sourceUrl!,
    });
  }
  checkLinks(places, links);
  return links;
}

// Projection after register reconciliation. Never add ancestors to record.placeIds.
// The existing analytical roll-ups in query.ts remain independent of these edges.
// `associated` holds the odonyms that already have a documented area elsewhere.
export function buildPlaceGraph(
  raw: Record<string, GeoMatch>,
  associated: ReadonlySet<string> = new Set(),
) {
  const places: Record<string, GeoMatch> = {},
    placeLinks: PlaceLink[] = [];
  if (raw[city]) throw Error("Municipality already present");
  places[city] = {
    id: city,
    label: "Comune di Lamezia Terme",
    kind: "comune",
    confidence: "alta",
    ...provenance.istat,
  };
  for (const entry of Object.values(raw)) {
    const p = publicPlace(entry);
    if (p.id.startsWith("loc:") && p.loc21) {
      const original = locations[p.loc21][0];
      if (original !== p.label) p.sourceLabel = original;
    }
    if (places[p.id] || raw[p.id] !== entry)
      throw Error("Duplicate or mismatched place " + p.id);
    places[p.id] = p;
    function link(
      type: PlaceLink["type"],
      to: string,
      source = p.source,
      url = p.sourceUrl!,
    ) {
      placeLinks.push({ from: p.id, to, type, source, url });
    }
    if (p.parentId) {
      const id = p.parentId;
      if (raw[id]?.kind === "strada") {
        if (p.street) throw Error("Duplicate site street " + p.id);
        p.street = { id, source: p.source, url: p.sourceUrl! };
        delete p.parentId;
      } else if (
        p.id.startsWith("anncsu:") ||
        (p.id.startsWith("quartiere:") && id.startsWith("loc:"))
      ) {
        // ANNCSU has its own N:M assertion and inverse, with dated evidence.
        if (!p.id.startsWith("anncsu:")) link("statistical", id);
        p.contextId = id;
        delete p.parentId;
      } else if (p.id.startsWith("sez:")) link("census", id);
      else if (p.id !== "quartiere:cafaldo") link("area", id);
    }
    if (p.street) link("address", p.street.id, p.street.source, p.street.url);
    if (p.kind === "edificio" && p.precision === "punto") {
      for (const [type, target] of [
        ["pointSection", p.sectionId && "sez:" + p.sectionId],
        ["pointSheet", p.sheetId && "foglio:" + p.sheetId],
      ] as const)
        if (target)
          link(type, target, raw[target].source, raw[target].sourceUrl);
    }
    if (p.id.startsWith("foglio:")) {
      const section = /^foglio:([ABC])-/.exec(p.id);
      if (!section || !Object.hasOwn(sheets, p.id.slice(7)))
        throw Error("Invalid sheet " + p.id);
      link(
        "sheet",
        "catasto:" + section[1],
        "Agenzia delle Entrate · prefisso del foglio catastale",
      );
    }
    if (p.id.startsWith("catasto:")) {
      const c = cadastralContexts[p.id as keyof typeof cadastralContexts];
      link("cadastralName", c.historicalArea, p.source, c.reference);
    }
    if (
      p.id.startsWith("loc:") ||
      (p.id.startsWith("sez:") && !p.parentId) ||
      p.id.startsWith("catasto:")
    )
      link(
        "municipality",
        city,
        p.id.startsWith("catasto:") ? provenance.sheets.source : p.source,
        p.id.startsWith("catasto:") ? provenance.sheets.sourceUrl : p.sourceUrl,
      );
  }
  for (const [parent, page, wards] of [
    ["nicastro", 88, ["san-teodoro", "santa-lucia", "timpone"]],
    ["sambiase", 92, ["cafaldo", "creparizza", "patelli"]],
  ] as const) {
    const to = "quartiere:" + parent;
    const source =
      "Comune di Lamezia Terme · Piano strutturale comunale, rapporto ambientale, pagina " +
      page;
    placeLinks.push({
      from: to,
      to: city,
      type: "municipality",
      source,
      url: plan + page,
    });
    for (const name of wards)
      placeLinks.push({
        from: "quartiere:" + name,
        to,
        type: "historic",
        source,
        url: plan + page,
      });
  }
  placeLinks.push(...districtLinks);
  // Registry scope is weaker than territorial membership. Expose rioni
  // with no documented intermediate parent, without fabricating one.
  for (const p of Object.values(places)) {
    if (
      p.kind === "quartiere" &&
      !placeLinks.some((e) => e.from === p.id && isContainment(e.type))
    )
      placeLinks.push({
        from: p.id,
        to: city,
        type: "directory",
        source: p.source,
        url: p.sourceUrl!,
      });
  }
  for (const [key, code, label, source, url] of sites) {
    const to = "anncsu:" + code;
    if (raw[to]?.label !== label)
      throw Error("Changed school or facility street " + to);
    placeLinks.push({
      from: "edificio:" + key,
      to,
      type: "address",
      source,
      url,
    });
  }
  for (const name of ["tripodi", "mancuso"])
    placeLinks.push({
      from: "edificio:scuola-" + name,
      to: "edificio:scuola-barbuto",
      type: "formerName",
      source: "Istituto Gatti Manzoni Augruso · due plessi già Barbuto",
      url: dunant,
    });

  // The third key is the place whose record documents the premises.
  for (const [from, to, record] of [
    ["biblioteca-comunale", "palazzo-nicotera", "palazzo-nicotera"],
    ["museo-archeologico", "san-domenico", "san-domenico"],
    ["chiostro-san-domenico", "san-domenico", "chiostro-san-domenico"],
    ["casa-libro-antico", "palazzo-nicotera", "casa-libro-antico"],
    ["museo-diocesano", "seminario-vescovile", "museo-diocesano"],
  ]) {
    const site = places["edificio:" + record];
    placeLinks.push({
      from: "edificio:" + from,
      to: "edificio:" + to,
      type: "housedIn",
      source: site.source,
      url: site.sourceUrl!,
    });
  }
  placeLinks.push({
    from: "edificio:media-fiorentino",
    to: "quartiere:sambiase",
    type: "area",
    source:
      "Istituto Borrello Fiorentino · Piano triennale 2022–2025, pagina 4",
    url: "https://nuvola.madisoft.it/file/api/public-file-preview/CZIC868008/f27870cf-aff9-4c68-93d0-2f1d38f6491f#page=4",
  });
  placeLinks.push({
    from: "edificio:redentore",
    to: "anncsu:1245125",
    type: "area",
    source: "Diocesi di Lamezia Terme · contrada Carrà Cosentino",
    url: places["edificio:redentore"].sourceUrl!,
  });
  placeLinks.push({
    from: "edificio:abbazia-santa-maria",
    to: "loc:07916010012",
    type: "area",
    source:
      "LameziaTerme.it · Abbazia di Sant’Eufemia Vetere, contesto storico",
    url: "https://www.lameziaterme.it/abbazia-benedettina-sant-eufemia-vetere/",
  });
  checkLinks(places, placeLinks);
  return {
    places,
    placeLinks: withRegisters(places, placeLinks, associated),
  };
}

// Keep service zones, plans and contested identifications out of isPartOf.
const districtLinks: PlaceLink[] = [
  {
    from: "quartiere:pietraliscia",
    to: "quartiere:sambiase",
    type: "historic",
    source:
      "Sambiase.com · Case palazziate nel centro storico, rione Pietraliscia",
    url: "https://www.sambiase.com/index.php?Itemid=15&catid=53&id=66%3Atra-alcune-delle-famiglie-notabili-case-palazziate-e-casali-di-sambiase&option=com_content&view=article",
  },
  {
    from: "quartiere:orto-di-renda",
    to: "quartiere:sambiase",
    type: "historic",
    source: "LameziaTerme.it · itinerario nel centro storico di Sambiase",
    url: "https://www.lameziaterme.it/escursione-centro-storico-di-sambiase-luogo-riappropriarsi/",
  },
  {
    from: "quartiere:bella",
    to: "quartiere:nicastro",
    type: "districtContext",
    source: "Piano tecnico economico 2016 · zona 3, pagina 19",
    url: "https://www.lametino.it/images/Piano_tecnico_economico_2016.pdf#page=19",
  },
  {
    from: "quartiere:anzaro",
    to: "quartiere:sambiase",
    type: "districtContext",
    source: "OpenCUP · progetto C81B21003510001, ex comune di Sambiase",
    url: "https://www.opencup.gov.it/portale/web/opencup/home/progetto/-/cup/C81B21003510001",
  },
  {
    from: "quartiere:savutano",
    to: "quartiere:sambiase",
    type: "districtContext",
    source: "Italiani.it · Savutano, zona sud di Sambiase",
    url: "https://www.italiani.it/il-quartiere-savutano-da-vigneto-della-citta-a-zona-residenziale-di-prestigio/",
  },
  {
    from: "anncsu:1245709",
    to: "quartiere:sambiase",
    type: "districtContext",
    source: "Il Lametino · viabilità del rione Ospedale a Sambiase",
    url: "https://www.lametino.it/ultimora/lamezia-buche-e-strade-colabrodo-a-sambiase-l-appello-dei-cittadini-per-una-viabilita-piu-sicura.html",
  },
  {
    from: "quartiere:capizzaglie",
    to: "area:parco-mastroianni",
    type: "parkAccess",
    source: "Comune · percorsi trasversali previsti tra Scinà e Capizzaglie",
    url: "https://www.comune.lamezia-terme.cz.it/it/page/parco-fluviale-area-sud",
  },
  {
    from: "quartiere:caruso",
    to: "loc:07916010014",
    type: "districtService",
    source: "Comune · Strade con presenza di verde, pagina 3",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
  },
  {
    from: "anncsu:1245139",
    to: "loc:07916010005",
    type: "districtService",
    source: "Comune · Strade con presenza di verde, pagina 3",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
  },
  {
    from: "anncsu:1245082",
    to: "loc:07916010005",
    type: "districtService",
    source: "Comune · Strade con presenza di verde, pagina 4",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=4",
  },
  {
    from: "anncsu:1245449",
    to: "loc:07916010005",
    type: "districtService",
    source: "Comune · Strade con presenza di verde, pagina 4",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=4",
  },
  {
    from: "anncsu:1245138",
    to: "loc:07916010005",
    type: "disputedDistrict",
    source:
      "Comune · Strade con presenza di verde, pagina 3 · grafia «Case Nove» da verificare",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
  },
  {
    from: "anncsu:1245604",
    to: "loc:07916010005",
    type: "disputedDistrict",
    source:
      "Comune · Strade con presenza di verde, pagina 3 · accessi associati ad Acquafredda",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
  },
  {
    from: "anncsu:1245962",
    to: "loc:07916010014",
    type: "disputedDistrict",
    source:
      "Comune · Strade con presenza di verde, pagina 3 · accessi associati ad Acquafredda",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
  },
  {
    from: "anncsu:1246133",
    to: "anncsu:1244992",
    type: "disputedDistrict",
    source:
      "Comune · Strade con presenza di verde, pagina 2 · zona di servizio di Via Aldo Moro, accessi associati ad Acquafredda",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=2",
  },
  {
    from: "anncsu:1245484",
    to: "loc:07916010014",
    type: "streetGroup",
    source:
      "Comune · Strade con presenza di verde, pagina 3 · numero progressivo assente",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
  },
  {
    from: "anncsu:1245491",
    to: "loc:07916010014",
    type: "streetGroup",
    source:
      "Comune · Strade con presenza di verde, pagina 3 · numero progressivo assente",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
  },
  {
    from: "anncsu:1245496",
    to: "loc:07916010014",
    type: "streetGroup",
    source:
      "Comune · Strade con presenza di verde, pagina 3 · numero progressivo assente",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
  },
  {
    from: "anncsu:1245515",
    to: "loc:07916010014",
    type: "streetGroup",
    source:
      "Comune · Strade con presenza di verde, pagina 3 · numero progressivo assente",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
  },
  {
    from: "anncsu:1245516",
    to: "loc:07916010014",
    type: "streetGroup",
    source:
      "Comune · Strade con presenza di verde, pagina 3 · numero progressivo assente",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
  },
  {
    from: "anncsu:1245530",
    to: "loc:07916010014",
    type: "streetGroup",
    source:
      "Comune · Strade con presenza di verde, pagina 3 · numero progressivo assente",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
  },
  {
    from: "anncsu:1245557",
    to: "loc:07916010014",
    type: "streetGroup",
    source:
      "Comune · Strade con presenza di verde, pagina 3 · numero progressivo assente",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
  },
  {
    from: "anncsu:1245526",
    to: "loc:07916010014",
    type: "streetGroup",
    source:
      "Comune · Strade con presenza di verde, pagina 3 · numero progressivo assente",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=3",
  },
  {
    from: "anncsu:1245528",
    to: "quartiere:san-teodoro",
    type: "streetGroup",
    source:
      "Comune · Strade con presenza di verde, pagina 2 · numero progressivo assente",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=2",
  },
  {
    from: "anncsu:1245523",
    to: "anncsu:1245036",
    type: "streetGroup",
    source:
      "Comune · Strade con presenza di verde, pagina 9 · numero progressivo assente",
    url: "https://www.lametino.it/images/1-_Stradario_Verde_Pubblico_3_VER1.pdf#page=9",
  },
];
