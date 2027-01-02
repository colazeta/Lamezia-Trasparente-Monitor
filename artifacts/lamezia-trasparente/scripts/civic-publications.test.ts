import assert from "node:assert/strict";
import test from "node:test";
import { assertCivicPublicSnapshot } from "@workspace/publication-standardisation/canonical-public";
import snapshot from "../../../data/public/canonical/civic-snapshot.json";
import {
  geoEntity,
  resolveGeography,
} from "../../../lib/civic-atlas/src/geography";
import payments from "../src/data/generated/pnrrPagamenti.json";
import { civicPublications, projectFunding } from "./civic-publications";

function publications(data: unknown) {
  assertCivicPublicSnapshot(data);
  return civicPublications(data);
}

function read(data: unknown) {
  const items = publications(data);
  return (cup: string) => items.find((i) => i.id === "progetto:" + cup)!;
}
const current = read(snapshot);
function places(cup: string, from = current) {
  return from(cup).geoHints?.flatMap((h) =>
    h.placeId
      ? [geoEntity(h.placeId)?.id]
      : resolveGeography(h.text).map((g) => g.id),
  );
}

test("OpenCUP uses reviewed public works locations only, keeping administrative addresses out", () => {
  // Exercise the fresh-data policy independently of the current production edition.
  const fixture = structuredClone(snapshot);
  for (const project of fixture.pnrr.projects) {
    if (project.opencup && project.opencup_acquisition) {
      project.opencup_acquisition.status = "fresh";
      project.opencup_acquisition.fallback_used = false;
    }
  }
  const reviewed = read(fixture);
  const reviewedPlaces = (cup: string) => places(cup, reviewed);
  assert.deepEqual(reviewedPlaces("C81B21003520001"), ["quartiere:sambiase"]);
  assert.deepEqual(reviewedPlaces("C88I21000370001"), [
    "anncsu:1245923",
    "edificio:concattedrale-san-benedetto",
  ]);
  assert.deepEqual(reviewedPlaces("C86F24000150006"), ["anncsu:1245261"]);
  assert.deepEqual(reviewedPlaces("C86F24000180006"), ["anncsu:1245261"]);
  assert.deepEqual(reviewedPlaces("C83I22000170006"), ["anncsu:1246007"]);
  assert.deepEqual(reviewedPlaces("C85E22000130006"), ["area:piano-api"]);
  assert.deepEqual(reviewedPlaces("C81F22000650006"), []);
  assert.deepEqual(reviewedPlaces("C83J23000100006"), [
    "anncsu:1245416",
    "anncsu:1245020",
    "anncsu:1245064",
    "edificio:ospedale-giovanni-paolo-ii",
  ]);
  assert.ok(
    reviewed("C83J23000100006").geoHints?.every((h) =>
      h.source.url.startsWith("https://www.regione.calabria.it/"),
    ),
  );
  assert.equal(reviewed("C81F22000650006").citywide, true);
  assert.equal(reviewed("C51F24004830006").citywide, true);
  assert.deepEqual(reviewedPlaces("C34H22000300006"), []);
  assert.equal(reviewed("C81C22001090006").citywide, true);
  assert.equal(reviewed("C81E23000070006").citywide, true);
  assert.doesNotMatch(
    JSON.stringify(reviewed("C83I22000170006").geoHints),
    /SNC|88046/,
  );
});

test("cycle-route labels are independent from street names and tied to the exact municipal decisions", () => {
  const cup = "C81B21003540001";
  assert.deepEqual(places(cup), [
    "area:ciclabile-tre-borghi",
    "area:ciclabile-mare",
    "area:ciclabile-ulivi",
    "area:ciclabile-scavi-terme",
  ]);
  const edited = structuredClone(snapshot);
  const project = edited.pnrr.projects.find((p) => p.cup === cup)!;
  const withdrawn = project.attachments.findIndex((a) =>
    a.url.includes("_693_"),
  );
  assert.ok(withdrawn >= 0);
  project.attachments.splice(withdrawn, 1);
  assert.deepEqual(read(edited)(cup).geoHints, current(cup).geoHints!.slice(1));
});

test("discard OpenCUP hints for a stale source, mismatched CUP, different municipality or changed address", () => {
  const edited = structuredClone(snapshot);
  const cup = "C86F24000150006";
  const project = edited.pnrr.projects.find((p) => p.cup === cup)!;
  project.opencup_acquisition.status = "stale";
  assert.deepEqual(read(edited)(cup).geoHints, []);
  project.opencup_acquisition.status = "fresh";
  project.opencup.cup = "C86F24000180006";
  assert.deepEqual(read(edited)(cup).geoHints, []);
  project.opencup.cup = cup;
  project.opencup.location.municipality = "ROMA";
  assert.deepEqual(read(edited)(cup).geoHints, []);
  project.opencup.location.municipality = "LAMEZIA TERME";
  project.opencup.reference_address = "Via della Vittoria 31";
  assert.deepEqual(read(edited)(cup).geoHints, []);
});

test("the municipal cloud act establishes functional scope without reusing a stale OpenCUP address", () => {
  const cup = "C81C22001090006";
  const act = "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/digitale/attopubblicato_2023_3_1159.pdf";
  const fixture = structuredClone(snapshot);
  const project = fixture.pnrr.projects.find((p) => p.cup === cup)!;
  project.opencup_acquisition.status = "stale";
  project.opencup_acquisition.fallback_used = true;
  const row = read(fixture)(cup);
  assert.equal(row.citywide, true);
  assert.deepEqual(row.geoHints, []);
  assert.ok(row.sources.some((s) => s.url === act + "#page=1" && s.label.includes("1159")));
  assert.ok(!row.sources.some((s) => s.label.startsWith("OpenCUP")));
  assert.deepEqual(row.funding, projectFunding(project));
  assert.equal(row.phase, "finanziato");
  // With the independent act withdrawn, only the ordinary fresh source gate applies.
  project.attachments = project.attachments.filter((a) => a.url !== act);
  const missing = read(fixture)(cup);
  assert.equal(missing.citywide, undefined);
  assert.deepEqual(missing.geoHints, []);
  assert.ok(!missing.sources.some((s) => s.url === act + "#page=1" || s.label.startsWith("OpenCUP")));
  project.opencup_acquisition.status = "fresh";
  project.opencup_acquisition.fallback_used = false;
  const fresh = read(fixture)(cup);
  assert.equal(fresh.citywide, true);
  assert.ok(fresh.sources.some((s) => s.label.startsWith("OpenCUP")));
  assert.deepEqual(fresh.geoHints, []);
});

test("the approved waste-service network has documented municipal scope, not individual installation sites", () => {
  const cup = "C81E23000070006";
  const act = "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/pnrr/miglioramento-raccolta-differenziata-citt-di-lamezia-terme-attraverso-strutture-intelligenti/copia_delibera_n_190_prop_2025_1657_1.pdf";
  const fixture = structuredClone(snapshot);
  const project = fixture.pnrr.projects.find((p) => p.cup === cup)!;
  project.opencup_acquisition.status = "stale";
  project.opencup_acquisition.fallback_used = true;
  const row = read(fixture)(cup);
  assert.equal(row.citywide, true);
  assert.deepEqual(row.geoHints, []);
  assert.ok(row.sources.some((s) => s.url === act + "#page=2" && s.label.includes("CUP a pag. 4") && s.label.includes("siti puntuali non attestati")));
  assert.ok(!row.sources.some((s) => s.label.startsWith("OpenCUP")));
  assert.deepEqual(row.funding, projectFunding(project));
  const originalAttachments = project.attachments;
  project.attachments = originalAttachments.filter((a) => a.url !== act);
  assert.equal(read(fixture)(cup).citywide, undefined);
  assert.ok(!read(fixture)(cup).sources.some((s) => s.url === act + "#page=2"));
  project.attachments = originalAttachments;
  const originalTitle = project.title;
  project.title = "Fornitura non corrispondente";
  assert.equal(read(fixture)(cup).citywide, undefined);
  project.title = originalTitle;
  project.attuatore = "Regione Calabria";
  assert.equal(read(fixture)(cup).citywide, undefined);
});

test("only primary CUP records carry the PNRR shares and the dated Italia Domani source", () => {
  const rows = publications(snapshot);
  const funded = rows.filter((row) => row.funding);
  assert.equal(funded.length, payments.projects.length);
  assert.equal(new Set(funded.map((r) => r.funding!.cup)).size, funded.length);
  for (const row of funded) {
    const f = row.funding!;
    assert.equal(row.kind, "progetto");
    assert.equal(row.id, "progetto:" + f.cup);
    assert.equal(row.phase, "finanziato");
    assert.equal(f.asOf, payments.referenceDate);
    assert.equal(f.source.url, payments.sourceUrl);
    assert.ok(row.sources.includes(f.source));
  }
  // The full payment includes other funding sources.
  const mixed = current("C88I21000370001").funding!;
  assert.equal(mixed.funded, 5823116.15);
  assert.equal(mixed.paid, 1592509.44);
  assert.notEqual(
    mixed.paid,
    payments.projects.find((p) => p.cup === mixed.cup)!.paidTotal,
  );
});

test("case and whitespace do not change the implementer, missing payment never becomes zero", () => {
  const cup = "C34H22000300006";
  const project = snapshot.pnrr.projects.find((p) => p.cup === cup)!;
  const payment = payments.projects.find((p) => p.cup === cup)!;
  const row = current(cup);
  assert.equal(row.phase, "finanziato");
  assert.equal(row.funding?.funded, 332423.76);
  assert.ok(!("paid" in row.funding!));
  const upper = { ...project, attuatore: " COMUNE DI LAMEZIA TERME " };
  assert.deepEqual(projectFunding(upper), row.funding);
  const paid = (paidPnrr: number | null) =>
    projectFunding(project, [{ ...payment, paidPnrr }])?.paid;
  assert.equal(paid(0), 0);
  for (const missing of [null, -1, NaN, Infinity, payment.fundedPnrr + 1])
    assert.equal(paid(missing), undefined);
});

test("reject funding for ambiguous codes, unverified projects or different implementers", () => {
  const cup = "C83J23000100006";
  const project = snapshot.pnrr.projects.find((p) => p.cup === cup)!;
  const payment = payments.projects.find((p) => p.cup === cup)!;
  assert.equal(current(cup).body, "Regione Calabria");
  assert.equal(current(cup).funding?.paid, 51160.35);
  assert.equal(
    projectFunding({ ...project, attuatore: "Comune di Lamezia Terme" }),
    undefined,
  );
  assert.equal(
    projectFunding({ ...project, verification_status: "pending" }),
    undefined,
  );
  assert.equal(
    projectFunding(project, [payment, { ...payment, cup: cup.toLowerCase() }]),
    undefined,
  );
  const duplicate = structuredClone(snapshot);
  duplicate.pnrr.projects.find((p) => p.cup !== cup)!.cup = cup;
  const rows = publications(duplicate);
  assert.equal(
    rows.some((r) => r.funding?.cup === cup),
    false,
  );
});
