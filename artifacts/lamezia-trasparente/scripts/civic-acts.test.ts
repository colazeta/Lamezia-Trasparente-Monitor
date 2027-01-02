import assert from "node:assert/strict";
import test from "node:test";
import { assertCivicPublicSnapshot } from "@workspace/publication-standardisation/canonical-public";
import snapshot from "../../../data/public/canonical/civic-snapshot.json";
import { buildCivicIndex } from "../../../lib/civic-atlas/src/index";
import { identity, linkedRecords } from "../../../lib/civic-atlas/src/query";
import { civicPublications } from "./civic-publications";
import { civicOtherActs, sectionOfPoint, sheetOfPoint } from "./civic-acts";
import { proposteMandato } from "../src/data/programmaMandato";
import roads from "../src/components/notte/tratti.json";

const edition: unknown = snapshot;
assertCivicPublicSnapshot(edition);
const inputs = [...civicPublications(edition), ...civicOtherActs()];
const { records } = buildCivicIndex(inputs, snapshot.body_hash);
const byKey = new Map(
  records.flatMap((row) => identity(row).map((key) => [key, row] as const)),
);

test("the archive, current Albo and PNRR evidence resolve to one reference per act", () => {
  for (const row of [...snapshot.albo.items, ...snapshot.alboArchive.items]) {
    const record = byKey.get("albo:" + row.id);
    assert.ok(record, row.id);
    if (row.public_visibility === "metadata_only") {
      assert.equal(record.placeIds.length, 0);
      assert.match(record.title, /Oggetto non riprodotto/);
      assert.equal(record.relations?.length, 0);
    }
  }
  assert.equal(
    byKey.get("delibera:albo-2026-2830"),
    byKey.get("albo:albo-2026-2830"),
  );
  for (const row of records)
    for (const source of row.sources)
      assert.doesNotMatch(
        source.url,
        /\/papca\/display\/|\/data\/public\/albo\/documents\/|tinnvision\.cloud\/allegati\//,
      );
  for (const project of snapshot.pnrr.projects) {
    const row = byKey.get("progetto:pnrr:" + project.source_id);
    assert.ok(row);
    for (const id of project.albo_evidence_ids) {
      assert.ok(byKey.has("albo:" + id));
      assert.ok(row.relations?.includes("albo:" + id));
    }
  }
});

test("a completed lot, an exterior project and a liquidation do not complete the entire nursery", () => {
  const project = "progetto:C86F24000150006";
  const works = byKey.get("contratto:B63A87D3EA");
  assert.equal(works?.phase, "realizzato");
  assert.match(works!.phaseEvidence, /Solo per il contratto B63A87D3EA/);
  assert.ok(linkedRecords(records, project).includes(works!));
  assert.notEqual(byKey.get(project)?.phase, "realizzato");
  const exterior = byKey.get("progetto:C85E26000580004");
  assert.equal(exterior?.phase, "deliberato");
  assert.ok(exterior?.relations?.includes(project));
  const liquidation = records.filter((r) => r.id === "albo:albo-2026-4080");
  assert.equal(liquidation.length, 1);
  assert.ok(liquidation[0].relations?.includes(project));
  assert.ok(liquidation[0].relations?.includes("contratto:B4A8CE6CE1"));
  assert.equal(liquidation[0].phase, "menzione");
  assert.notEqual(byKey.get("contratto:A01D5289C5")?.phase, "realizzato");
});

test("the programme and night dossiers preserve their documentary scope", () => {
  for (const p of proposteMandato) {
    const promise = byKey.get("programma:" + p.id);
    assert.equal(promise?.phase, "proposto");
    for (const link of promise?.relations ?? [])
      if (link.startsWith("albo:") || link.startsWith("delibera:"))
        assert.ok(byKey.has(link), link);
  }
  for (const road of roads) {
    const dossier = byKey.get("segnalazione:notte:" + road.posizione);
    assert.equal(dossier?.phase, "menzione");
    assert.ok(dossier?.placeIds.some((id) => id.startsWith("sez:")));
    assert.ok(!dossier.date);
  }
});

test("programme sites stay within the paragraph and citywide plans have no invented address", () => {
  const promise = (id: string) => byKey.get("programma:murone-2025-" + id)!;
  for (const id of ["17-03", "17-06", "17-12"]) {
    assert.deepEqual(promise(id).placeIds, ["area:litorale-lametino"]);
    assert.match(
      promise(id).placeEvidence!["area:litorale-lametino"].source.label,
      /pag. 17/,
    );
  }
  for (const id of ["17-07", "17-08", "21-07"])
    assert.deepEqual(promise(id).placeIds, []);
  for (const id of ["19-04", "19-05", "19-06"])
    assert.ok(promise(id).placeIds.includes("edificio:nuovo-palazzetto"));
  assert.deepEqual(
    new Set(promise("04-11").placeIds),
    new Set([
      "edificio:teatro-grandinetti",
      "edificio:teatro-costabile",
      "edificio:teatro-umberto",
    ]),
  );
  assert.ok(promise("21-06").placeIds.includes("loc:07916030011"));
  assert.equal(promise("03-07").geoScope, "comunale");
  assert.deepEqual(promise("03-07").placeIds, []);
  assert.notEqual(promise("03-08").geoScope, "comunale");
});

test("geographic evidence cites only the reviewed act or exact lot", () => {
  const act = byKey.get("albo:albo-2026-2849")!;
  for (const id of ["area:parco-gancia", "anncsu:1245431"]) {
    const evidence = act.placeEvidence![id];
    assert.equal(evidence.method, "documento");
    assert.equal(evidence.source.label, "Albo 2026/2849 · pag. 6");
    assert.equal(
      evidence.source.url,
      "https://albo.tinnvision.cloud/?ente=00301390795",
    );
  }
  assert.ok(
    !inputs
      .find((r) => r.id === "albo:albo-2026-2731")
      ?.geoHints?.some((hint) => /Parco Gancia/.test(hint.text)),
  );

  assert.match(
    byKey.get("contratto:A015882CCD")!.placeEvidence!["loc:07916010010"].source
      .label,
    /176\/2023 · pag. 5/,
  );
  assert.match(
    byKey.get("contratto:B6E1E25FE4")!.placeEvidence!["edificio:stadio-riga"]
      .source.label,
    /340\/2026 · pag. 3/,
  );
  const lot = inputs.find((r) => r.id === "contratto:BAB04DABA9")!;
  assert.ok(lot.geoHints?.some((h) => /Giovanni XXIII/.test(h.text)));
  assert.ok(!lot.geoHints?.some((h) => /Conforti|Spartivento/.test(h.text)));
  for (const row of inputs.filter((r) => r.noGeo && r.kind === "contratto"))
    assert.deepEqual(row.geoHints, []);
});

test("short ANAC headings are resolved from each notice and the school annex", () => {
  const stadium = byKey.get("contratto:BD3715C785")!;
  assert.deepEqual(stadium.placeIds, ["edificio:stadio-dippolito"]);
  const school = byKey.get("contratto:8854501560")!;
  assert.deepEqual(school.placeIds, ["edificio:scuola-maggiore-perri"]);
  const parks = byKey.get("contratto:8262800643")!;
  assert.deepEqual(
    new Set(parks.placeIds),
    new Set([
      "area:parco-impastato",
      "area:parco-xxv-aprile",
      "area:parco-mastroianni",
    ]),
  );
  const meals = byKey.get("contratto:B312BA58C7")!;
  assert.ok(meals.placeIds.includes("edificio:scuola-bella"));
  assert.ok(meals.placeIds.includes("edificio:scuola-fronti"));
  assert.ok(!meals.placeIds.includes("edificio:scuola-nicotera"));
  for (const row of [stadium, school, parks, meals]) {
    for (const place of row.placeIds) {
      const citation = row.placeEvidence![place];
      assert.equal(citation.method, "documento");
      assert.ok(
        citation.source.label.includes(row.id.slice("contratto:".length)),
      );
    }
  }
});

test("section containment rejects boundaries, holes and overlapping features", () => {
  const section: Parameters<typeof sectionOfPoint>[1][number] = {
    properties: { sezione_censimento_id: "0791600000001" },
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [0, 0],
          [5, 0],
          [5, 5],
          [0, 5],
          [0, 0],
        ],
        [
          [2, 2],
          [4, 2],
          [4, 4],
          [2, 4],
          [2, 2],
        ],
      ],
    },
  };
  assert.deepEqual(sectionOfPoint([1, 1], [section]), ["sez:0791600000001"]);
  assert.deepEqual(sectionOfPoint([1, 1], [section, section]), []);
  assert.deepEqual(sectionOfPoint([3, 3], [section]), []);
  assert.deepEqual(sectionOfPoint([5, 2], [section]), []);
  assert.deepEqual(sectionOfPoint([6, 3], [section]), []);
});

test("sheet membership excludes holes, overlaps and a 10 m strip on either side of every ring", () => {
  type Point = [number, number];
  function square(x: number, y: number, d: number): Point[] {
    return [
      [x, y],
      [x + d, y],
      [x + d, y + d],
      [x, y + d],
      [x, y],
    ];
  }
  const outer = square(16.2, 38.9, 0.01);
  const polygon = {
    geometry: {
      type: "Polygon" as const,
      coordinates: [outer, square(16.203, 38.903, 0.001)],
    },
  };
  const sheets = { "A-1": polygon };
  assert.equal(sheetOfPoint([16.202, 38.902], sheets), "A-1");
  assert.equal(sheetOfPoint([16.20005, 38.902], sheets), undefined);
  assert.equal(sheetOfPoint([16.2035, 38.9035], sheets), undefined);
  assert.equal(sheetOfPoint([16.20294, 38.9035], sheets), undefined);
  assert.equal(
    sheetOfPoint([16.202, 38.902], { ...sheets, "A-1_Z": polygon }),
    undefined,
  );
  const neighbour = {
    geometry: {
      type: "MultiPolygon" as const,
      coordinates: [
        [square(16.20206, 38.901, 0.001)],
        [square(16.22, 38.92, 0.005)],
      ],
    },
  };
  assert.equal(
    sheetOfPoint([16.202, 38.9015], { ...sheets, "B-1": neighbour }),
    undefined,
  );
  assert.equal(
    sheetOfPoint([16.222, 38.922], { ...sheets, "B-1": neighbour }),
    "B-1",
  );
  assert.equal(sheetOfPoint([Number.NaN, 38.922], sheets), undefined);
});
test("the public night survey attributes distinct sheets only from unambiguous observation points", () => {
  let mapped = 0;
  for (const road of roads) {
    const ids = new Set(
      road.cuts
        .map((p) => sheetOfPoint([p.lon, p.lat]))
        .filter(Boolean)
        .map((id) => "foglio:" + id),
    );
    const record = byKey.get("segnalazione:notte:" + road.posizione)!;
    assert.deepEqual(
      new Set(record.placeIds.filter((id) => id.startsWith("foglio:"))),
      ids,
    );
    for (const id of ids) {
      mapped++;
      assert.equal(record.placeConfidence[id], "media");
      assert.equal(record.placeEvidence?.[id]?.method, "intersezione");
      assert.match(record.placeEvidence![id].source.url, /dati\.gov\.it/);
    }
  }
  assert.ok(mapped > 0);
});

test("Studios remains an external regional project mapped to the area, not a PNRR payment or completed work", () => {
  const id = "progetto:F81B21005660002";
  const record = byKey.get(id);
  assert.ok(record);
  assert.equal(records.filter((row) => row.id === id).length, 1);
  assert.equal(record.kind, "progetto");
  assert.equal(record.phase, "finanziato");
  assert.equal(record.funding, undefined);
  assert.match(record.body ?? "", /non un nuovo finanziamento né un pagamento verificato/);
  assert.match(record.body ?? "", /Collaudo e apertura non sono attestati/);
  assert.deepEqual(record.placeIds, ["area:industriale-papa"]);
  assert.match(record.placeEvidence?.["area:industriale-papa"].source.url ?? "", /opencup\.gov\.it.*F81B21005660002/);
  assert.ok(record.relations?.includes("contratto:935705560E"));
  assert.ok(record.sources.some(({ label, url }) =>
    label.includes("CIG 935705560E") && url === "https://www.calabriafilmcommission.it/bandi-avvisi/appalto-integrato-studios/"
  ));
  assert.ok(!record.sources.some(({ url }) => url.includes("B43A3A975A")));
  assert.ok(record.sources.some(({ url }) => url.endsWith("Atto_numero_21670_del_10-12-2026.pdf#page=10")));
});

test("the regional airport maintenance project is linked by the exact CUP and CIG, not counted as PNRR", () => {
  const project = byKey.get("progetto:C82D26000140004");
  const contract = byKey.get("contratto:BD80348ABC");
  assert.ok(project && contract);
  assert.equal(project.phase, "finanziato");
  assert.match(project.phaseEvidence, /non PNRR/);
  assert.equal(project.funding, undefined);
  assert.equal(project.href, "https://www.regione.calabria.it/wp-content/uploads/2026/12/Decreto-21881_2026.pdf");
  assert.ok(project.relations?.includes(contract.id));
  assert.ok(contract.relations?.includes(project.id));
  assert.notEqual(contract.phase, "realizzato");
  assert.ok(contract.relations?.includes("albo:albo-2026-4370"));
});
