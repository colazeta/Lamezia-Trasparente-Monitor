import { strict as assert } from "node:assert";
import test from "node:test";
import { geoEntity, resolveGeography, sectionAreas } from "./geography";
import { locations, odonyms, sections, sheets } from "./geo-data.generated";

const ids = (text: string) => resolveGeography(text).map((match) => match.id);

test("preserves historical quarters, the shared statistical area and distinct Sant’Eufemia names", () => {
  assert.deepEqual(
    ids("Nicastro-Sambiase, Nicastro, S. Eufemia e Sant’Eufemia Vetere"),
    [
      "quartiere:nicastro",
      "quartiere:sambiase",
      "loc:07916010011",
      "loc:07916010012",
    ],
  );
  assert.equal(geoEntity("quartiere:nicastro")?.parentId, "loc:07916010008");
  assert.equal(geoEntity("quartiere:sambiase")?.parentId, "loc:07916010008");
  assert.equal(geoEntity("quartiere:nicastro")?.precision, "centroide");
  assert.deepEqual(ids("Santa Eufemia Lamezia e Sant'Eufemia"), [
    "loc:07916010011",
  ]);
  assert.deepEqual(ids("frazione di Fronti, Zangarona e San Minà"), [
    "loc:07916010005",
    "loc:07916010014",
    "loc:07916010009",
  ]);
  assert.deepEqual(ids("Bonifica nelle località Serra e Annunziata"), [
    "loc:07916026646",
    "loc:07916026602",
  ]);
  assert.equal(resolveGeography("Zangarona")[0].kind, "frazione");
});

test("resolves each verified section, leaving case sparse unassigned and electoral references untouched", () => {
  assert.equal(Object.keys(sections).length, 317);
  assert.equal(Object.keys(locations).length, 69);
  assert.equal(Object.values(sections).filter(([id]) => !id).length, 99);
  assert.deepEqual(sectionAreas("0791600000001"), [
    "sez:0791600000001",
    "loc:07916010008",
  ]);
  assert.deepEqual(sectionAreas("0791600000078"), ["sez:0791600000078"]);
  assert.deepEqual(sectionAreas("0791608888888"), []);
  assert.deepEqual(
    ids("sezione elettorale 1, sezione 2, seggio 4, sezione censuaria 8888888"),
    [],
  );
  for (const [section, [location]] of Object.entries(sections)) {
    const [entity] = resolveGeography("Sezione censuaria " + section);
    assert.equal(entity.sectionId, section);
    assert.equal(entity.loc21, location ?? undefined);
    assert.equal(entity.parentId, location ? "loc:" + location : undefined);
  }
  assert.deepEqual(ids("sezione di censimento n. 1"), ["sez:0791600000001"]);
});

test("keeps qualified cadastral sheets separate from census sections and unqualified parcels", () => {
  assert.equal(Object.keys(sheets).length, 237);
  assert.deepEqual(ids("foglio 9, particella 100, sezione A"), []);
  for (const sheet of Object.keys(sheets)) {
    assert.deepEqual(ids("Foglio catastale " + sheet), ["foglio:" + sheet]);
    assert.equal(geoEntity("foglio:" + sheet)?.sectionId, undefined);
  }
});

test("recognises exact odonyms and refuses arbitrary assignments for homonyms", () => {
  assert.equal(Object.keys(odonyms).length, 1320);
  const ambiguous = new Set([
    "VIA CALIA",
    "PIAZZA STOCCO",
    "CONTRADA ANNUNZIATA",
  ]);
  for (const [code, [label]] of Object.entries(odonyms)) {
    const hits = ids(label);
    if (ambiguous.has(label)) assert.deepEqual(hits, []);
    else if (label.startsWith("LOCALITA' ") && hits[0]?.startsWith("loc:")) {
      assert.equal(hits.length, 1); // coalesced with the corresponding ISTAT name
      assert.equal(geoEntity(hits[0])?.label.toUpperCase(), label.slice(10));
    } else assert.deepEqual(hits, ["anncsu:" + code], label);
  }
  assert.deepEqual(ids("VIA SAMBIASE"), ["anncsu:1245835"]);
  assert.deepEqual(ids("Località Marinella, loc. Marinella, Marinella"), [
    "loc:07916010007",
  ]);
});

test("deduplicates street aliases, preserving strongest attestation and public provenance", () => {
  const [short] = resolveGeography("Via G. Garibaldi");
  assert.equal(short.confidence, "media");
  const matches = resolveGeography(
    "Via Garibaldi, via Giuseppe Garibaldi, via G. Garibaldi",
  );
  assert.equal(matches.length, 1);
  assert.equal(matches[0].id, short.id);
  assert.equal(matches[0].confidence, "alta");
  assert.match(matches[0].source, /ANNCSU/);
  assert.match(matches[0].sourceUrl!, /^https:/);
  assert.deepEqual(ids("C.so G. Nicotera e Piazza Italia"), [
    "anncsu:1245418",
    "anncsu:1245549",
  ]);
  assert.deepEqual(ids("Via B. Musolino e via Giovanni XXIII"), [
    "anncsu:1245050",
    "anncsu:1245423",
  ]);
  assert.equal(geoEntity("anncsu:1245638")?.parentId, "quartiere:nicastro");
});

test("uses named public buildings only and keeps homonymous sites distinct", () => {
  assert.deepEqual(
    ids(
      "Ex Cinema Teatro Grandinetti di Sambiase e Teatro comunale Grandinetti",
    ),
    [
      "edificio:ex-cinema-grandinetti",
      "quartiere:sambiase",
      "edificio:teatro-grandinetti",
    ],
  );
  assert.deepEqual(ids("Scuola media Fiorentino e liceo classico Fiorentino"), [
    "edificio:media-fiorentino",
    "edificio:liceo-fiorentino",
  ]);
  assert.deepEqual(ids("scuola Fiorentino e futuro edificio scolastico"), []);
  const [hospital] = resolveGeography("Ospedale Giovanni Paolo II");
  assert.equal(hospital.precision, "punto");
  assert.equal(hospital.lat, 38.9583756);
  assert.equal(hospital.sectionId, undefined);
  assert.equal(hospital.parentId, undefined);
  assert.deepEqual(ids("Stadio G. Renda e stadio R.Riga"), [
    "edificio:stadio-renda",
    "edificio:stadio-riga",
  ]);
  assert.equal(resolveGeography("Teatro Costabile")[0].lat, undefined);
  assert.equal(resolveGeography("Scordovillo")[0].bounds, undefined);
});

test("does not turn common words, URLs, cross-field fragments or private addresses into map pins", () => {
  assert.deepEqual(
    ids(
      "Una bella iniziativa agli studenti su pane, difesa, un seminario, due fronti e la serra.",
    ),
    [],
  );
  assert.deepEqual(
    ids(
      "Via · Roma | Sant’ · Eufemia | https://example.org/Nicastro | annasambiase@example.org",
    ),
    [],
  );
  assert.deepEqual(ids("Residente in via Roma 3, Nicastro"), []);
  assert.deepEqual(ids("Contrada inesistente e via non censita"), []);
  const [street] = resolveGeography("Rifacimento via Roma, civico 1357");
  assert.equal(street.label, "VIA ROMA");
  assert.equal(street.lat, undefined);
  assert.equal(street.sectionId, undefined);
  assert.ok(!JSON.stringify(street).includes("1357"));
});
