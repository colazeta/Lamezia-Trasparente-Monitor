import { strict as assert } from "node:assert";
import test from "node:test";
import { odonyms } from "./geo-data.generated";
import { supplementaryFrames } from "./geo-frames.generated";
import { withGeoFrame } from "./geo-frames";
import { geoEntity, type GeoMatch } from "./geography";

function get(id: string) {
  const match = geoEntity(id);
  assert(match, id);
  return withGeoFrame(match);
}

test("supplementary frames are bounded, rounded, unique to one street, and carry no individual points or census associations", () => {
  const counts = new Map<string, number>();
  for (const [name] of Object.values(odonyms))
    counts.set(name, (counts.get(name) ?? 0) + 1);
  assert(Object.keys(supplementaryFrames).length > 200);
  for (const id of Object.keys(supplementaryFrames)) {
    const place = get(id);
    assert.equal(place.precision, "inquadratura");
    assert(place.frameSource && place.frameSourceUrl);
    assert.equal(place.sectionId, undefined);
    assert.equal(place.lat, undefined);
    assert.equal(place.lon, undefined);
    if (id.startsWith("anncsu:")) {
      assert.equal(counts.get(place.label), 1);
      assert.equal(odonyms[id.slice(7)][2], undefined);
    }
    const [[south, west], [north, east]] = place.bounds!;
    assert(
      south < north &&
        west < east &&
        south > 38.8 &&
        north < 39.1 &&
        west > 16.1 &&
        east < 16.5,
    );
    for (const value of [south, west, north, east])
      assert.equal(Number(value.toFixed(3)), value);
  }
});

test("rejects the distant cell of via Giovanni XXIII and preserves stronger coordinates", () => {
  const frame = get("anncsu:1245423");
  assert(frame.bounds![1][0] < 38.93);
  assert.match(frame.frameSource!, /celle aggregate ANNCSU/);
  const known = get("edificio:ospedale-giovanni-paolo-ii");
  assert.equal(known.precision, "punto");
  assert.equal(withGeoFrame(known), known);
  assert.equal(get("anncsu:1245918").bounds, undefined);
});

test("a documented road gives an approximate viewport only, never a civic address or a census assignment", () => {
  const school = get("edificio:plesso-rose");
  assert.equal(school.precision, "inquadratura");
  assert.match(school.frameSource!, /VIA DELLE ROSE/);
  assert.equal(school.lat, undefined);
  assert.equal(school.sectionId, undefined);
  assert.equal(
    get("area:via-mennea").frameSourceUrl,
    "/atlante-notturno#dossier-24",
  );
  const segment = get("area:sp-73");
  assert.equal(segment.precision, "inquadratura");
  assert.equal(segment.frameSourceUrl, "/atlante-notturno#dossier-1");
  assert.equal(segment.sectionId, undefined);
  const area = get("quartiere:bella");
  assert.match(area.frameSource!, /VIA LAZIO/);
  assert.notEqual(area.parentId, "anncsu:1245568");
  const street: GeoMatch = {
    id: "anncsu:9999999",
    kind: "strada",
    label: "Via di prova",
    source: "Prova",
    confidence: "alta",
    parentId: area.id,
  };
  assert.equal(withGeoFrame(street), street);
});

test("public landmarks have traceable generalised frames and retain the documentary source", () => {
  const ids = [
    "edificio:stadio-renda",
    "edificio:stadio-riga",
    "edificio:stadio-dippolito",
    "edificio:stadio-provenzano",
    "edificio:palestra-gatti",
    "edificio:palazzo-citta",
    "edificio:castello-normanno-svevo",
    "edificio:concattedrale-san-benedetto",
    "edificio:biblioteca-comunale",
    "edificio:teatro-umberto",
    "edificio:teatro-grandinetti",
    "area:parco-gancia",
    "area:parco-impastato",
    "area:parco-mastroianni",
    "area:parco-xxv-aprile",
    "area:piazza-5-dicembre",
    "area:mercato-cosentino",
    "area:cimitero-nicastro",
    "area:cimitero-sambiase",
    "area:cimitero-sant-eufemia",
  ];
  const objects = new Set<string>();
  for (const id of ids) {
    const place = get(id);
    assert.equal(place.precision, "inquadratura", id);
    assert.match(
      place.frameSource!,
      /OpenStreetMap contributors.*ODbL.*2026-12-13/,
    );
    assert.match(
      place.frameSourceUrl!,
      /^https:\/\/www\.openstreetmap\.org\/(node|way)\/\d+$/,
    );
    assert.notEqual(place.frameSourceUrl, place.sourceUrl);
    objects.add(place.frameSourceUrl!);
    assert.equal(place.lat, undefined);
    assert.equal(place.lon, undefined);
    assert.equal(place.sectionId, undefined);
    assert.equal(withGeoFrame(place), place);
    const [[south, west], [north, east]] = place.bounds!;
    assert(
      south < north &&
        west < east &&
        south > 38.8 &&
        north < 39.1 &&
        west > 16.1 &&
        east < 16.5,
    );
  }
  assert.equal(objects.size, ids.length);
  for (const id of [
    "edificio:abbazia-santa-maria",
    "edificio:san-domenico",
    "edificio:chiostro-san-domenico",
    "edificio:museo-archeologico",
    "edificio:palazzo-nicotera",
    "edificio:casa-libro-antico",
    "edificio:ex-zuccherificio",
  ]) {
    const place = get(id);
    assert.equal(place.precision, "inquadratura", id);
    assert.match(
      place.frameSource!,
      /OpenStreetMap contributors.*ODbL.*lettura 2026-12-22$/,
    );
    assert.equal(place.lat, undefined);
  }
  assert.match(get("anncsu:1245169").frameSource!, /Grandinetti di Nicastro/);
  assert.match(get("anncsu:1246056").frameSource!, /Grandinetti di Sambiase/);
  assert.notDeepEqual(
    get("anncsu:1245169").bounds,
    get("anncsu:1246056").bounds,
  );
  assert.equal(get("anncsu:1245595").bounds, undefined);
  const corrected: GeoMatch = {
    ...get("anncsu:1245169"),
    bounds: [
      [38.969, 16.317],
      [38.975, 16.321],
    ],
  };
  assert.equal(withGeoFrame(corrected), corrected);
});

test("contextual frames identify only the documented street or nearby public site", () => {
  assert.match(
    get("edificio:scuola-borrello").frameSource!,
    /Piazza 5 Dicembre/,
  );
  const nido = get("edificio:nido-ligea");
  assert.match(nido.frameSource!, /Zona adiacente alla Concattedrale/);
  assert.notDeepEqual(
    nido.bounds,
    get("edificio:concattedrale-san-benedetto").bounds,
  );
  assert.equal(nido.parentId, "area:piano-api");
  for (const id of [
    "edificio:nido-nike",
    "edificio:nido-estia",
    "edificio:mensa-ardito-don-bosco",
    "edificio:stadio-carlei",
    "edificio:nuovo-palazzetto",
    "edificio:comando-polizia-locale",
  ]) {
    const place = get(id);
    assert.match(place.frameSource!, /Inquadratura stradale/);
    assert.equal(place.precision, "inquadratura");
    assert.equal(place.lat, undefined);
    assert.equal(place.sectionId, undefined);
  }
  const building: GeoMatch = {
    id: "edificio:prova",
    label: "Prova",
    kind: "edificio",
    confidence: "alta",
    source: "Prova",
    parentId: "anncsu:1245923",
  };
  assert.equal(withGeoFrame(building), building);
  assert.equal(
    withGeoFrame({ ...building, parentId: "anncsu:1245595" }).bounds,
    undefined,
  );
});

test("coastal and industrial frames retain the scope of the source and avoid point assignments", () => {
  const coast = get("area:litorale-lametino");
  assert.match(coast.frameSource!, /confine comunale/);
  const [[south, west], [north, east]] = coast.bounds!;
  assert(south < 38.85 && north > 38.926 && west < 16.216 && east > 16.221);
  const academy = get("edificio:calabria-food");
  assert.deepEqual(academy.bounds, get("area:industriale-papa").bounds);
  assert.match(academy.frameSource!, /Zone Industriali I e II/);
  assert.equal(academy.loc21, undefined);
  assert.equal(academy.sectionId, undefined);
  assert.equal(academy.lat, undefined);
  assert.match(get("area:mitoio").frameSource!, /GeoNames/);
  assert.match(get("quartiere:anzaro").frameSource!, /CONTRADA ANZARO/);
  assert.match(get("area:parco-barisco").frameSource!, /GARIBALDI/);
  assert.match(get("anncsu:1245346").frameSource!, /Parco Mastroianni/);
});
