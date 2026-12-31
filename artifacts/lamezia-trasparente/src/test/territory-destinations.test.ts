import { describe, expect, it } from "vitest";
import { readView, areaIds } from "@/components/atlas/housing/changeModel";
import { readAtlasView } from "@/lib/spatial/atlasView";
import { territoryDestinations } from "@/lib/territoryDestinations";
import { buildCivicIndex } from "../../../../lib/civic-atlas/src";
import { geoEntity } from "../../../../lib/civic-atlas/src/geography";
import {
  sections,
  sheets,
  odonyms,
} from "../../../../lib/civic-atlas/src/geo-data.generated";
import { filterAtlas } from "../../../../lib/civic-atlas/src/query";

const url = (href: string) => new URL(href, "https://example.test");
const details = (id: string) => territoryDestinations(geoEntity(id)!);
const area = (id: string) =>
  readView(
    url(details(id).find((link) => link.label === "Mercato immobiliare")!.href)
      .searchParams,
  );

describe("Collegamenti della memoria territoriale", () => {
  it("riapre la stessa sezione nel profilo ISTAT e nella serie immobiliare", () => {
    const [demo, housing] = details("sez:0791600000001");
    expect(readAtlasView(url(demo.href).search)).toMatchObject({
      section: "0791600000001",
      detailOpen: true,
      indicator: "variazione-residenti",
    });
    expect(housing.href).toContain("tema=casa&scala=variazioni");
    for (const id of Object.keys(sections)) {
      expect(area("sez:" + id)).toMatchObject({ layer: "sezioni", id });
    }
    for (const id of Object.keys(sheets)) {
      expect(area("foglio:" + id)).toMatchObject({ layer: "fogli", id });
    }
  });

  it("esplicita l'unità statistica comune e non assegna sezioni dai quartieri o dalle sole inquadrature", () => {
    // Sambiase intera sta in più zone: nessuna la rappresenta.
    expect(details("quartiere:sambiase").map((l) => l.label)).not.toContain(
      "Popolazione",
    );
    const capizzaglie = details("quartiere:capizzaglie");
    expect(capizzaglie[0].detail).toBe("Zona · Capizzaglie");
    expect(readAtlasView(url(capizzaglie[0].href).search)).toMatchObject({
      unit: "zone",
      place: null,
      section: "zona:capizzaglie",
    });
    expect(capizzaglie.map((l) => l.label)).not.toContain("Calendario civico");
    const library = details("edificio:biblioteca-comunale").find(
      (l) => l.label === "Calendario civico",
    );
    expect(url(library!.href).searchParams.get("sito")).toBe(
      "edificio:biblioteca-comunale",
    );
    const p = {
      ...geoEntity("edificio:ex-cinema-grandinetti")!,
      sectionId: "0791600000154",
    };
    expect(territoryDestinations(p)[0].detail).toContain("sezione ISTAT 154");
    expect(
      territoryDestinations({ ...p, precision: "inquadratura" }).some((l) =>
        l.href.includes("sezione"),
      ),
    ).toBe(false);
    expect(
      territoryDestinations({
        ...p,
        id: "foglio:constructor",
        kind: "microarea",
      }).some((l) => l.href.includes("tema=casa")),
    ).toBe(false);
  });

  it("apre le quotazioni per via soltanto dopo la verifica della chiave ANNCSU univoca", () => {
    const road = geoEntity("anncsu:1245418")!;
    expect(
      territoryDestinations(road).some((l) => l.href.includes("tema=casa")),
    ).toBe(false);
    const link = territoryDestinations({ ...road, housingStreet: true }).find(
      (l) => l.href.includes("tema=casa"),
    )!;
    expect(readView(url(link.href).searchParams)).toMatchObject({
      layer: "vie",
      id: road.label,
    });
  });

  it("conserva il nome ufficiale anche se l’odonimo contiene apostrofi o abbreviazioni", () => {
    const streets = new Map<string, string | null>();
    for (const [code, [name]] of Object.entries(odonyms))
      streets.set(name, streets.has(name) ? null : "anncsu:" + code);
    for (const name of areaIds.vie) {
      const key = streets.get(name);
      if (!key) continue;
      const link = territoryDestinations({
        ...geoEntity(key)!,
        housingStreet: true,
      }).find((l) => l.href.includes("tema=casa"))!;
      expect(readView(url(link.href).searchParams)).toMatchObject({
        layer: "vie",
        id: name,
      });
    }
  });

  it("conserva il luogo nei filtri per i servizi e le infrastrutture, compresi più dossier stradali", () => {
    const id = "anncsu:1246082";
    const index = buildCivicIndex(
      [12, 13].map((n) => ({
        kind: "segnalazione" as const,
        id: "segnalazione:notte:" + n,
        geoIds: [id],
        title: "Illuminazione e traffico",
        body: "Lamezia di notte",
        href: "/atlante-notturno#dossier-" + n,
        themeIds: ["lavori_infrastrutture", "servizi_civici"],
        sources: [{ label: "Tratto", url: "/atlante-notturno" }],
      })),
      "test",
    );
    const road = index.places[id];
    const links = territoryDestinations(road, index.records);
    expect(links.map((l) => l.label)).toEqual(
      expect.arrayContaining([
        "Servizi civici",
        "Opere e infrastrutture",
        "Luce e traffico",
      ]),
    );
    for (const link of links.filter((l) => l.href.startsWith("/temi?"))) {
      const params = url(link.href).searchParams;
      expect(params.get("luogo")).toBe(id);
      expect(filterAtlas(index, params)).toHaveLength(2);
    }
    expect(
      territoryDestinations(road, [index.records[0]]).find(
        (l) => l.label === "Luce e traffico",
      )?.href,
    ).toBe(index.records[0].href);
    const building = {
      ...geoEntity("edificio:nuovo-palazzetto")!,
      frameSourceUrl: index.records[0].href,
    };
    expect(
      territoryDestinations(building).some(
        (l) => l.label === "Luce e traffico",
      ),
    ).toBe(false);
    expect(
      territoryDestinations({
        ...road,
        frameSourceUrl: "/atlante-notturno#dossier-99",
      }).some((l) => l.label === "Luce e traffico"),
    ).toBe(false);
  });
});
