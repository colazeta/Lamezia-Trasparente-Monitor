import { describe, expect, it } from "vitest";
import snapshot from "../../../../data/public/canonical/civic-snapshot.json";
import { priorActs } from "./contractPriorActs";

const cases = [
  "A015882CCD",
  "A0187A63A4",
  "A01D5289C5",
  "B5172DCE0C",
  "B6E1E25FE4",
  "B315DC888E",
  "B64F689DF0",
  "B5E1FED7EA",
  "B4A8CE6CE1",
  "B63A87D3EA",
  "BCBA630FB9",
];

describe("richiami puntuali negli atti comunali", () => {
  it("richiede il CIG specifico e non estende le prove al CUP, all’accordo o a un altro lotto", () => {
    expect(priorActs(" a015882ccd ")).toEqual(priorActs("A015882CCD"));
    for (const id of [
      "C81B21003550001",
      "91813376F9",
      "B8F31A5A06",
      "A015882CCD0",
      "A015882CC",
      "",
    ]) {
      expect(priorActs(id)).toEqual([]);
    }
  });

  it("rimanda alla pagina di ciascun passaggio in un allegato comunale", () => {
    const paths = new Set(
      snapshot.pnrr.projects.flatMap((project) =>
        project.attachments.map((item) => new URL(item.url).pathname),
      ),
    );
    paths.add(
      "/s3/3458/allegati/lavori-pubblici/avviso-ai-creditori-san-pietro-lametino_signed.pdf",
    );
    paths.add(
      "/s3/3458/allegati/dorota/avviso-pubblico-lam5-4-8-1-a-citta-culturale-e-digitale.pdf",
    );
    for (const cig of cases) {
      const events = priorActs(cig);
      expect(events.length).toBeGreaterThan(0);
      const dates = events.map((e) => e.date);
      expect(dates).toEqual([...dates].sort());
      const unique = new Set(
        events.map((e) => JSON.stringify([e.date, e.kinds])),
      );
      expect(unique.size).toBe(events.length);
      for (const event of events) {
        const url = new URL(event.url!);
        expect(url.protocol).toBe("https:");
        expect([
          "www.comune.lamezia-terme.cz.it",
          "lamezia-terme-api.municipiumapp.it",
          "municipium-images-production.s3-eu-west-1.amazonaws.com",
        ]).toContain(url.host);
        expect(paths.has(url.pathname)).toBe(true);
        expect(url.hash).toMatch(/^#page=[1-9]\d*$/);
        expect(event.source).toContain(`pag. ${url.hash.split("=")[1]}`);
        expect(new Date(event.date!).toISOString().slice(0, 10)).toBe(
          event.date,
        );
      }
    }
  });

  it("riferisce gli atti di programma all’investimento e la sostituzione al contratto specifico", () => {
    const acts = priorActs("A015882CCD");
    expect(acts.filter((e) => e.context).map((e) => e.date)).toEqual([
      "2021-04-15",
      "2023-08-04",
    ]);
    expect(acts.find((e) => e.kinds.includes("change"))).toMatchObject({
      date: "2025-09-12",
      note: expect.stringContaining("esclude i lavori della categoria OG2"),
    });
    expect(
      priorActs("B63A87D3EA").find((e) => e.kinds.includes("start")),
    ).toMatchObject({
      dateLabel: "Dichiarazione della direzione lavori",
      note: expect.stringContaining("non precisa il giorno"),
    });
  });

  it("distingue la progettazione urgente, i lavori e la pubblicazione dell’avviso ai creditori", () => {
    const acts = priorActs("A015882CCD");
    expect(acts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kinds: ["urgent"],
          date: "2023-12-14",
          label: expect.stringContaining("progettazione"),
        }),
        expect.objectContaining({ kinds: ["delivery"], date: "2025-08-27" }),
        expect.objectContaining({
          kinds: ["completion"],
          date: "2026-11-04",
          dateLabel: "Pubblicato avviso ai creditori",
          note: expect.stringContaining("non precisa la data"),
        }),
      ]),
    );
    expect(acts.flatMap((e) => e.kinds)).not.toContain("signature");
    expect(
      priorActs("A0187A63A4").find((e) => e.kinds.includes("subcontract"))
        ?.date,
    ).toBe("2024-07-24");
  });

  it("separa la direzione lavori e il collaudo dello stadio dalle opere e dagli effettivi pagamenti", () => {
    const direction = priorActs("B5172DCE0C");
    const inspection = priorActs("B6E1E25FE4");
    expect(direction[0]?.note).toContain("4982684");
    expect(inspection[0]?.label).toContain("collaudo");
    for (const events of [direction, inspection]) {
      const kinds = events.flatMap((e) => e.kinds);
      expect(kinds.filter((kind) => kind === "liquidation")).toHaveLength(3);
      for (const kind of ["payment", "inspection", "progress"])
        expect(kinds).not.toContain(kind);
    }
  });

  it("mantiene distinti le verifiche, i verbali di gara e la pubblicazione degli avvisi", () => {
    expect(priorActs("B5E1FED7EA")[0]).toMatchObject({
      date: "2025-03-20",
      dateLabel: "Verbale di gara n. 1",
    });
    expect(priorActs("B4A8CE6CE1")[0]).toMatchObject({
      date: "2026-04-09",
      kinds: ["checks"],
    });
    expect(priorActs("B64F689DF0")[0]).toMatchObject({
      date: "2025-05-06",
      dateLabel: "Data della determina",
    });
    expect(priorActs("BCBA630FB9")[0]).toMatchObject({
      date: "2026-05-07",
      context: true,
    });
    expect(priorActs("BCBA630FB9")[1]).toMatchObject({
      date: "2026-09-03",
      dateLabel: "Pubblicazione sul sito comunale",
    });
  });
});
