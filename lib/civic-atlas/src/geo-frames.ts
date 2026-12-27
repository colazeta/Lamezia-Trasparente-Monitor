import {
  locations,
  odonyms,
  provenance,
  type GeoBounds,
} from "./geo-data.generated";
import {
  cellDate,
  supplementaryFrames,
  nightSegments,
} from "./geo-frames.generated";
import { censusSites } from "./geo-census";
import { civilProtectionPlan } from "./geo-landmarks";
import type { GeoMatch } from "./geography";

type Frame = {
  bounds: GeoBounds;
  frameSource: string;
  frameSourceUrl: string;
};

const documentation =
  "https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/";

// Only named public amenities. © OpenStreetMap contributors, ODbL 1.0
// https://www.openstreetmap.org/copyright. Object IDs and representative
// positions checked via Mapcarta on 2026-12-13, or read from OpenStreetMap
// on the date given with the site. Stored in millidegrees.
// This is an indicative map window, never a footprint or intervention point.
type PublicSite = [
  osm: string,
  latitude: number,
  longitude: number,
  read?: string,
];
const sites: Record<string, PublicSite> = {
  "edificio:stadio-renda": ["way/342312780", 38952, 16288],
  "edificio:stadio-riga": ["way/597158051", 38918, 16251],
  "edificio:palestra-gatti": ["way/338143717", 38958, 16310],
  "edificio:stadio-provenzano": ["way/338143718", 38959, 16311],
  "edificio:stadio-dippolito": ["way/338161326", 38968, 16305],
  "edificio:palazzo-citta": ["way/263837093", 38960, 16295],
  "edificio:concattedrale-san-benedetto": ["way/1318124966", 38959, 16295],
  "edificio:castello-normanno-svevo": ["way/264774159", 38982, 16324],
  "edificio:biblioteca-comunale": ["node/2695189434", 38974, 16319],
  "edificio:teatro-umberto": ["way/263859775", 38975, 16319],
  "edificio:teatro-grandinetti": ["node/3774855966", 38973, 16318],
  "edificio:ex-cinema-grandinetti": ["way/596701561", 38966, 16279],
  "edificio:abbazia-santa-maria": ["way/355283848", 38934, 16234, "2026-12-22"],
  "edificio:san-domenico": ["way/263859773", 38975, 16319, "2026-12-22"],
  "edificio:museo-archeologico": [
    "node/2695349417",
    38975,
    16319,
    "2026-12-22",
  ],
  "edificio:palazzo-nicotera": ["way/263849483", 38974, 16320, "2026-12-22"],
  "edificio:ex-zuccherificio": ["way/310661546", 38918, 16259, "2026-12-22"],
  "area:parco-gancia": ["way/916182483", 38971, 16280],
  "area:parco-impastato": ["way/303144750", 38954, 16326],
  "area:parco-xxv-aprile": ["way/372991562", 38957, 16319],
  "area:parco-mastroianni": ["way/262395347", 38974, 16313],
  "area:piazza-5-dicembre": ["way/1004158896", 38967, 16280],
  "area:mercato-cosentino": ["way/548680334", 38967, 16277],
  "area:cimitero-nicastro": ["way/259559431", 38968, 16332],
  "area:cimitero-sambiase": ["way/201248426", 38960, 16262],
  "area:cimitero-sant-eufemia": ["way/151109836", 38924, 16245],
  ...censusSites,
};

// Each reference has an explicit source for the link to the public site.
// No automatic reverse lookup from buildings to roads or nearby areas.
const siteReferences: Record<string, [id: string, reference: string]> = {
  // Comune, https://www.comune.lamezia-terme.cz.it/it/vivere/chiostro-ex-convento-san-domenico
  "edificio:chiostro-san-domenico": [
    "edificio:san-domenico",
    "Chiostro nel complesso di San Domenico",
  ],
  // Comune, https://comune.lamezia-terme.cz.it/it/vivere/702719
  "edificio:casa-libro-antico": [
    "edificio:palazzo-nicotera",
    "Casa del Libro Antico in Palazzo Nicotera",
  ],
  // Comune, https://www.comune.lamezia-terme.cz.it/it/vivere/teatro-grandinettit
  "anncsu:1245169": [
    "edificio:teatro-grandinetti",
    "Tratto presso il Teatro Grandinetti di Nicastro",
  ],
  // Comune, https://comune.lamezia-terme.cz.it/it/vivere/702714
  "anncsu:1245837": [
    "edificio:teatro-umberto",
    "Piazza presso il Teatro Umberto",
  ],
  // Ex cinema on via Vittorio Veneto, see proposalGeographyScouting20261110.ts.
  "anncsu:1246056": [
    "edificio:ex-cinema-grandinetti",
    "Tratto presso l’ex Cinema Grandinetti di Sambiase",
  ],
  // I.C. Borrello-Fiorentino, school site in Piazza 5 Dicembre.
  // https://vecchiosito.icborrellofiorentino.edu.it/wp-content/uploads/sites/720/vecchiosito/www.icborrellofiorentino.edu.it/attachments/article/1099/piano%20di%20emergenza%20e%20di%20evacuazione.pdf#page=14
  "edificio:scuola-borrello": [
    "area:piazza-5-dicembre",
    "Piazza 5 Dicembre · riferimento del plesso scolastico",
  ],
  // Comune, https://www.comune.lamezia-terme.cz.it/it/vivere/702735
  "anncsu:1245346": [
    "area:parco-mastroianni",
    "Via Francesco Ferlaino · tratto presso il Parco Mastroianni",
  ],
  // Comune, https://comune.lamezia-terme.cz.it/it/vivere/702734
  "anncsu:1245400": [
    "area:parco-xxv-aprile",
    "Via Murat · tratto presso il Parco XXV Aprile",
  ],
  // Handover in the API area adjacent to the cathedral, 8 May 2024.
  // https://www.lametino.it/ultimora/lamezia-nuovo-asilo-d-infanzia-ligea-al-via-la-realizzazione.html
  "edificio:nido-ligea": [
    "edificio:concattedrale-san-benedetto",
    "Zona adiacente alla Concattedrale · il Lametino, 8 maggio 2024",
  ],
  "area:piano-api": [
    "edificio:concattedrale-san-benedetto",
    "Settore presso la Concattedrale · il Lametino, 8 maggio 2024",
  ],
};

function publicSiteFrame(id: string): Frame | undefined {
  if (!Object.hasOwn(sites, id) && !Object.hasOwn(siteReferences, id)) return;
  const [siteId, reference] = siteReferences[id] ?? [
    id,
    "Inquadratura del luogo pubblico",
  ];
  const site = sites[siteId];
  if (!site) return;
  const [osm, lat, lon, read] = site;
  const pad = siteId === id ? 2 : 4;
  return {
    bounds: [
      [(lat - pad) / 1000, (lon - pad) / 1000],
      [(lat + pad) / 1000, (lon + pad) / 1000],
    ],
    frameSource:
      reference +
      " · © OpenStreetMap contributors, ODbL 1.0 · " +
      (read ? "lettura " + read : "Mapcarta, verifica 2026-12-13"),
    frameSourceUrl: "https://www.openstreetmap.org/" + osm,
  };
}

// These aggregate frames in the June 2026 street atlas miss documented
// public addresses. Teatro Grandinetti, Parco Mastroianni and the school
// of San Teodoro lie outside their respective cells. Never propagate those cells.
// https://icperripitagoradonmilani.edu.it/wp-content/uploads/2025/09/orario-a.s.-2025-2026.pdf
function staleStreetFrame(id: string, bounds: GeoBounds): boolean {
  const values = bounds.flat().join(",");
  return (
    (id === "anncsu:1245169" && values === "38.956,16.327,38.96,16.331") ||
    (id === "anncsu:1245346" && values === "38.961,16.281,38.967,16.285") ||
    (id === "anncsu:1245595" && values === "38.948,16.322,38.953,16.331")
  );
}

function streetFrame(id: string): Frame | undefined {
  const name =
    id === "area:via-mennea" ? "Via Pietro Mennea" : odonyms[id.slice(7)]?.[0];
  if (!name) return;
  const primary = odonyms[id.slice(7)]?.[2];
  if (primary && !staleStreetFrame(id, primary))
    return {
      bounds: primary,
      frameSource: name + " · " + provenance.anncsu.source,
      frameSourceUrl: provenance.anncsu.sourceUrl,
    };
  const entry = supplementaryFrames[id];
  if (!entry) return;
  const [bounds, dossier] = entry;
  return dossier
    ? {
        bounds,
        frameSource:
          name + " · tratto dell’Atlante notturno, dossier " + dossier,
        frameSourceUrl: "/atlante-notturno#dossier-" + dossier,
      }
    : {
        bounds,
        frameSource: name + " · celle aggregate ANNCSU del " + cellDate,
        frameSourceUrl: documentation + "docs/geo/casa/MICRO.md",
      };
}

// A verified road of reference can orient the viewport, never create a
// parent relationship. Do not copy a neighbourhood frame onto its streets.
// Links for Bella and Capizzaglie are documented in proposalGeographyScouting.
// The meeting agenda of 9 October explicitly cites via SS. Salvatore in the
// San Teodoro–Piedichiusa item. It is not the contour of the neighbourhood.
const orientation: Record<string, string> = {
  // Public office on the surveyed stretch of via Perugini near the town
  // hall, as confirmed by https://mapcarta.com/it/W263837093
  "edificio:comando-polizia-locale": "anncsu:1245923",
  // Regione Calabria, decree 18585 of 4 December 2025, p. 8.
  "area:parco-barisco": "anncsu:1245513",
  // The documented Sambiase project and Contrada Anzaro in ANNCSU.
  "quartiere:anzaro": "anncsu:1245014",
  // Municipal civil protection plan (sheet 6 pp. 24, 33 and 77):
  // orientation by the local road only. Maggiore Perri also has entries
  // on Via Po and Via Adige. Do not select an entrance for this school.
  "quartiere:savutano": "anncsu:1245905",
  "edificio:scuola-maggiore-perri": "anncsu:1245418",
  // Via Mennea is the documented route to both venues in Stretto.
  // https://www.lametino.it/ultimora/lamezia-dalla-regione-altro-tassello-verso-la-realizzazione-del-borgo-antico.html
  "edificio:nuovo-palazzetto": "area:via-mennea",
  "edificio:stadio-carlei": "area:via-mennea",
  "area:stretto": "area:via-mennea",
  "quartiere:bella": "anncsu:1245568",
  "quartiere:capizzaglie": "anncsu:1245219",
  "quartiere:san-teodoro": "anncsu:1245895",
  // Public school premises only. See Comune di Lamezia Terme, published
  // polling premises directory. No electoral boundaries or voting data.
  "edificio:scuola-barbuto": "anncsu:1245561",
  "edificio:scuola-manzoni": "anncsu:1245346",
  "edificio:scuola-pitagora": "anncsu:1245486",
  "edificio:scuola-nicotera": "anncsu:1245010",
  "edificio:scuola-scina": "anncsu:1245808",
  "edificio:liceo-fiorentino": "anncsu:1245572",
};

/** Viewport only. No point, census cell, inferred address or new membership. */
export function withGeoFrame(place: GeoMatch): GeoMatch {
  if (place.lat != null || place.lon != null) return place;
  if (place.bounds) {
    if (!staleStreetFrame(place.id, place.bounds)) return place;
    const { bounds: _bounds, precision: _precision, ...unlocated } = place;
    place = unlocated;
  }
  const site = publicSiteFrame(place.id);
  if (site) return { ...place, ...site, precision: "inquadratura" };
  if (
    place.kind === "strada" &&
    place.sourceUrl &&
    Object.hasOwn(nightSegments, place.sourceUrl)
  ) {
    const [bounds, dossier] = nightSegments[place.sourceUrl];
    return {
      ...place,
      precision: "inquadratura",
      bounds,
      frameSource: "Tratto dell’Atlante notturno, dossier " + dossier,
      frameSourceUrl: "/atlante-notturno#dossier-" + dossier,
    };
  }
  if (place.id === "anncsu:1245871" || place.street?.id === "anncsu:1245871") {
    // Reference on the same road only. Plan, sheet 6, AAP1. PROJ from
    // EPSG:32633 (614024.1 E, 4313879.5 N) to EPSG:4326 (38.96647, 16.31616).
    return {
      ...place,
      precision: "inquadratura",
      bounds: [
        [38.963, 16.313],
        [38.97, 16.32],
      ],
      frameSource:
        "Via Santa Bernardette · area verde di riferimento, Piano comunale di protezione civile, scheda 6, pag. 19",
      frameSourceUrl: civilProtectionPlan + "#page=19",
    };
  }
  if (place.id === "area:litorale-lametino") {
    // The western, coastal arc of the municipal boundary in the repository,
    // from the northernmost coastal vertex to the bend inland in the south.
    // Includes margins for the sand strip, never a project boundary.
    return {
      ...place,
      precision: "inquadratura",
      bounds: [
        [38.847, 16.212],
        [38.93, 16.225],
      ],
      frameSource:
        "Costa · tratto occidentale del confine comunale dell’Atlante · © OpenStreetMap contributors, ODbL 1.0 · verifica 2026-12-13",
      frameSourceUrl:
        documentation +
        "data/processed/territorio/lamezia_confine_comunale.geojson",
    };
  }
  if (
    place.id === "area:industriale-papa" ||
    place.id === "edificio:calabria-food"
  ) {
    // The municipal DUP identifies the Academy in the former SIR complex.
    // https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/dup-2023-2025/dup-2023-2025-allegato-delibera.pdf#page=41
    // Regione Calabria confirms the renaming of the industrial district.
    // https://www.regione.calabria.it/wp-content/uploads/2026/04/Valutazione_rumore_ambientale_2022.pdf#page=4
    const [[, a], [, b]] = [locations["07916030001"], locations["07916030002"]];
    return {
      ...place,
      precision: "inquadratura",
      bounds: [
        [Math.min(a[0][0], b[0][0]), Math.min(a[0][1], b[0][1])],
        [Math.max(a[1][0], b[1][0]), Math.max(a[1][1], b[1][1])],
      ],
      frameSource:
        "Contesto dell’area ex SIR · Zone Industriali I e II · " +
        provenance.istat.source,
      frameSourceUrl: provenance.istat.sourceUrl,
    };
  }
  if (place.id === "area:mitoio") {
    // GeoNames distinguishes the park from the larger woodland of Mitoio.
    return {
      ...place,
      precision: "inquadratura",
      bounds: [
        [38.98, 16.254],
        [38.988, 16.262],
      ],
      frameSource:
        "Parco Mitoio · GeoNames 10629854, CC BY 4.0 · Mapcarta, verifica 2026-12-13",
      frameSourceUrl: "https://www.geonames.org/10629854/",
    };
  }
  if (place.id === "anncsu:1245395") {
    // Pineta Ginepri–Marinella, as in proposalGeographyCore.ts. This
    // representative point is generalised to a coastal navigation frame.
    return {
      ...place,
      precision: "inquadratura",
      bounds: [
        [38.897, 16.218],
        [38.904, 16.225],
      ],
      frameSource:
        "Lungomare Ginepri · riferimento dell’area costiera, OpenStreetMap / Mapcarta",
      frameSourceUrl: "https://mapcarta.com/W588618092",
    };
  }
  const road =
    place.kind === "edificio" &&
    (place.parentId?.startsWith("anncsu:") ||
      place.parentId === "area:via-mennea")
      ? place.parentId
      : (orientation[place.id] ?? place.street?.id ?? place.id);
  if (!road.startsWith("anncsu:") && road !== "area:via-mennea") return place;
  // An isolated night survey segment does not locate every building on
  // that road. Only the explicit access routes above can use one.
  if (
    road !== place.id &&
    orientation[place.id] !== road &&
    supplementaryFrames[road]?.[1]
  )
    return place;
  const frame =
    streetFrame(road) ??
    (orientation[place.id] === road ? publicSiteFrame(road) : undefined);
  if (!frame) return place;
  return {
    ...place,
    ...frame,
    precision: "inquadratura",
    frameSource:
      (road === place.id
        ? ""
        : place.id === "quartiere:anzaro"
          ? "Riferimento della contrada · "
          : "Inquadratura stradale · ") + frame.frameSource,
  };
}
