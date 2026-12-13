import assert from "node:assert/strict";
import test from "node:test";
import { assertCivicPublicSnapshot } from "@workspace/publication-standardisation/canonical-public";
import snapshot from "../../../data/public/canonical/civic-snapshot.json";
import {
  geoEntity,
  resolveGeography,
} from "../../../lib/civic-atlas/src/geography";
import { civicPublications } from "./civic-publications";

function read(data: unknown) {
  assertCivicPublicSnapshot(data);
  const items = civicPublications(data);
  return (cup: string) => items.find((i) => i.id === "progetto:" + cup)!;
}
const current = read(snapshot);
function places(cup: string) {
  return current(cup).geoHints?.flatMap((h) =>
    h.placeId
      ? [geoEntity(h.placeId)?.id]
      : resolveGeography(h.text).map((g) => g.id),
  );
}

test("OpenCUP uses reviewed public works locations only, keeping administrative addresses out", () => {
  assert.deepEqual(places("C81B21003520001"), ["quartiere:sambiase"]);
  assert.deepEqual(places("C88I21000370001"), [
    "anncsu:1245923",
    "edificio:concattedrale-san-benedetto",
  ]);
  assert.deepEqual(places("C86F24000150006"), ["anncsu:1245261"]);
  assert.deepEqual(places("C86F24000180006"), ["anncsu:1245261"]);
  assert.deepEqual(places("C83I22000170006"), ["anncsu:1246007"]);
  assert.deepEqual(places("C85E22000130006"), ["area:piano-api"]);
  assert.deepEqual(places("C81F22000650006"), []);
  assert.deepEqual(places("C83J23000100006"), [
    "anncsu:1245416",
    "anncsu:1245020",
    "anncsu:1245064",
    "edificio:ospedale-giovanni-paolo-ii",
  ]);
  assert.ok(
    current("C83J23000100006").geoHints?.every((h) =>
      h.source.url.startsWith("https://www.regione.calabria.it/"),
    ),
  );
  assert.equal(current("C81F22000650006").citywide, true);
  assert.equal(current("C51F24004830006").citywide, true);
  assert.deepEqual(places("C34H22000300006"), []);
  assert.equal(current("C81C22001090006").citywide, true);
  assert.equal(current("C81E23000070006").citywide, true);
  assert.doesNotMatch(
    JSON.stringify(current("C83I22000170006").geoHints),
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
  project.attachments = project.attachments.filter(
    (a) => !a.url.includes("_693_"),
  );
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
