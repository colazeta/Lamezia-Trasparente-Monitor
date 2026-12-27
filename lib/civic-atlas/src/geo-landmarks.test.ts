import { strict as assert } from "node:assert";
import { existsSync } from "node:fs";
import test from "node:test";
import { landmarks, neighbourhoods, otherPlaces } from "./geo-landmarks";
import { geoEntity, resolveGeography } from "./geography";

const ids = (text: string) => resolveGeography(text).map(({ id }) => id);

test("the public directory round-trips each qualified label and alias to one sourced place", () => {
  for (const [prefix, places] of [
    ["quartiere:", neighbourhoods],
    ["edificio:", landmarks],
    ["area:", otherPlaces],
  ] as const) {
    for (const place of places) {
      const id = prefix + place.key;
      assert.ok(place.source && place.sourceUrl, id);
      assert.match(place.sourceUrl, /^(https:\/\/|\/notte\/dossier\/)/, id);
      if (place.sourceUrl.startsWith("/")) {
        const file = new URL(
          "../../../artifacts/lamezia-trasparente/public" + place.sourceUrl,
          import.meta.url,
        );
        assert.ok(existsSync(file), place.sourceUrl);
        assert.equal(place.lat, undefined);
        assert.equal(place.lon, undefined);
      }
      for (const name of [place.label, ...(place.aliases ?? [])]) {
        const label = name === "Bella" ? "quartiere Bella" : name;
        assert.deepEqual(ids(label), [id], label);
      }
    }
  }
});

test("separates roads, areas and works that share the same name", () => {
  assert.deepEqual(
    ids("Via Cafaldo e rione Cafaldo, via Calvario e località Calvario"),
    ["anncsu:1245076", "quartiere:cafaldo", "anncsu:1245093", "area:calvario"],
  );
  assert.deepEqual(ids("Ponte Sant’Antonio, Via Ponte Sant’Antonio"), [
    "area:ponte-sant-antonio",
    "anncsu:1245771",
  ]);
  assert.deepEqual(
    ids(
      "Bonifica dell’ex discarica di località Bagni e lavori lungo il fiume Bagni",
    ),
    ["area:discarica-bagni", "area:bagni"],
  );
  assert.deepEqual(ids("Via del Mare"), ["anncsu:1245249"]);
  assert.deepEqual(ids("Pista ciclabile via del Mare"), [
    "area:ciclabile-mare",
  ]);
  assert.deepEqual(ids("SP 159 e SP 169"), []);
  assert.deepEqual(ids("Parco 25 Aprile e via XXV Aprile"), [
    "area:parco-xxv-aprile",
    "anncsu:1246070",
  ]);
  assert.deepEqual(
    ids("Parco comunale Barisco, Parco Mastroianni e Parco Impastato"),
    ["area:parco-barisco", "area:parco-mastroianni", "area:parco-impastato"],
  );
  assert.deepEqual(ids("S.P. 159/1, SS280 dei Due Mari e SP 73"), [
    "area:sp-159-1",
    "area:ss-280",
    "area:sp-73",
  ]);
});

test("keeps the two Grandinetti venues separate and merges variants of the same facility", () => {
  assert.deepEqual(ids("Recupero del cinema teatro Grandinetti"), [
    "edificio:ex-cinema-grandinetti",
  ]);
  assert.deepEqual(ids("Teatro Grandinetti sito in via Vittorio Veneto"), [
    "edificio:ex-cinema-grandinetti",
  ]);
  assert.equal(
    geoEntity("edificio:ex-cinema-grandinetti")?.parentId,
    "anncsu:1246056",
  );
  assert.equal(
    geoEntity("edificio:teatro-grandinetti")?.parentId,
    "anncsu:1245169",
  );
  assert.deepEqual(
    ids("Teatro Politeama, Teatro Franco Costabile e Teatro Umberto"),
    ["edificio:teatro-costabile", "edificio:teatro-umberto"],
  );
  assert.deepEqual(ids("Stadio G.DIPPOLITO e stadio G. D Ippolito"), [
    "edificio:stadio-dippolito",
  ]);
  const [field] = resolveGeography(
    "Torri faro del campo sportivo comunale Giovanni Renda",
  );
  assert.equal(field.id, "edificio:stadio-renda");
  assert.equal(field.confidence, "media");
  assert.deepEqual(ids("Intervento di Giovanni Renda"), []);
  assert.deepEqual(ids("Nuovo palazzetto e PalaSparti"), [
    "edificio:nuovo-palazzetto",
    "edificio:palasparti",
  ]);
});

test("links named structures only to their documented public address or area", () => {
  for (const [id, parent] of [
    ["mensa-ardito-don-bosco", "anncsu:1245808"],
    ["nido-estia", "anncsu:1245261"],
    ["nido-nike", "anncsu:1245261"],
    ["nido-ligea", "area:piano-api"],
    ["calabria-food", "area:industriale-papa"],
    ["palazzo-citta", "anncsu:1245923"],
    ["impianto-fronti", "loc:07916010005"],
    ["scuola-borrello", "area:piazza-5-dicembre"],
  ]) {
    const site = geoEntity("edificio:" + id);
    assert.equal(site?.parentId, parent, id);
    assert.equal(site?.sectionId, undefined, id);
  }
  assert.deepEqual(ids("Mensa scolastica Ardito – Don Bosco"), [
    "edificio:mensa-ardito-don-bosco",
  ]);
  assert.deepEqual(
    ids(
      "Scuola E. Borrello, scuola Piazza 5 Dicembre e Biblioteca Oreste Borrello",
    ),
    ["edificio:scuola-borrello", "edificio:biblioteca-comunale"],
  );
  assert.deepEqual(
    ids(
      "Istituto comprensivo Ardito Don Bosco, I.C. Perri Pitagora Don Milani",
    ),
    [],
  );
  assert.deepEqual(
    ids(
      "Organico della Polizia locale e del Commissariato di Lamezia, sentenze del Tribunale di Lamezia",
    ),
    [],
  );
  assert.deepEqual(
    ids(
      "Renda, Umberto, Grandinetti, bagni chimici, due cubiti, uffici comunali e gestione del palazzetto",
    ),
    [],
  );
});
