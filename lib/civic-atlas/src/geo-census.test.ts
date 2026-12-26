import { strict as assert } from "node:assert";
import test from "node:test";
import { censusAreas, censusBuildings, censusSites } from "./geo-census";
import { withGeoFrame } from "./geo-frames";
import { geoEntity, resolveGeography } from "./geography";

const ids = (text: string) => resolveGeography(text).map(({ id }) => id);
const census = [
  ...censusAreas.map(({ key }) => "area:" + key),
  ...censusBuildings.map(({ key }) => "edificio:" + key),
];

test("every census place has a source, no point and a dated window only when an object is documented", () => {
  assert.equal(new Set(census).size, census.length);
  for (const id of census) {
    const place = geoEntity(id);
    assert(place?.sourceUrl?.startsWith("https://"), id);
    assert.equal(place.lat, undefined, id);
    assert.equal(place.sectionId, undefined, id);
    if (place.street) {
      assert.equal(geoEntity(place.street.id)?.kind, "strada", id);
      assert.match(place.street.url, /^https:/, id);
    }
  }
  for (const id of Object.keys(censusSites)) {
    assert.ok(census.includes(id), id);
    const frame = withGeoFrame(geoEntity(id)!);
    assert.equal(frame.precision, "inquadratura", id);
    assert.match(frame.frameSource!, /ODbL 1\.0 · lettura 2026-12-2[23]$/, id);
  }
});

test("keeps homonyms apart and never expands a bare name", () => {
  assert.deepEqual(
    ids("Palazzo Giovanni Nicotera e Palazzo Nicotera-Severisio"),
    ["edificio:casa-giovanni-nicotera", "edificio:palazzo-nicotera"],
  );
  assert.deepEqual(ids("Terme di Caronte e località Caronte"), [
    "edificio:terme-caronte",
    "loc:07916010004",
  ]);
  assert.deepEqual(ids("Statua di Federico II in via Garibaldi").slice(0, 1), [
    "edificio:statua-federico-ii",
  ]);
  for (const text of [
    "Chiesa di San Giovanni Battista",
    "Chiesa di San Francesco di Paola",
    "Federico II, Ligea, Capitol, la cattedrale e il seminario di studi",
    "campetto, piscina e palestra",
  ])
    assert.deepEqual(ids(text), [], text);
});
