import { describe, expect, it } from "vitest";
import { PUBLIC_PROPOSALS } from "@/data/propostePubbliche";

describe("Caro voli: fonti e attribuzioni", () => {
  it("affianca l'interrogazione ufficiale alla proposta senza promuoverne lo stato", () => {
    const matches = PUBLIC_PROPOSALS.filter((entry) => entry.id === "aeroporto-caro-voli-accordi-nucifero-2026");
    expect(matches).toHaveLength(1);
    const [proposal] = matches;
    expect(proposal.status).toBe("proposta_emersa");
    expect(proposal.evidenceLevel).toBe("fonte_stampa");
    expect(proposal.linkedActs).toEqual([]);
    const official = proposal.events.filter((event) => event.evidenceLevel === "fonte_ufficiale");
    expect(official).toHaveLength(1);
    expect(official[0]).toMatchObject({
      date: "2026-11-16",
      type: "aggiornamento",
      title: expect.stringContaining("interrogazione di Greco"),
      summary: expect.stringContaining("non attesta una risposta o misure attuate"),
    });
    const source = new URL(official[0].sourceUrl!);
    expect(source.hostname).toBe("www.consiglioregionale.calabria.it");
    expect(source.searchParams.get("leg")).toBe("13");
    expect(source.searchParams.get("numero")).toBe("245");
    expect(proposal.events.find((event) => event.date === "2026-11-19")?.evidenceLevel).toBe("fonte_stampa");
  });
});
