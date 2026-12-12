import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import results from "@/data/generated/councilPreferences2025.json";
import { PUBLIC_PROPOSALS } from "@/data/propostePubbliche";
import {
  getStaticOfficial,
  listStaticOfficials,
} from "@/lib/institutionalStaticData";
import { electionFor, sectionResults } from "@/lib/officialElection";
import { proposalsFor } from "@/lib/officialProposals";
import { OfficialMandate } from "@/pages/OfficialMandate";

const lidia = getStaticOfficial("lidia-vescio")!;
const adelaide = getStaticOfficial("adelaide-colosimo")!;

describe("Schede degli amministratori", () => {
  it("riconcilia i risultati con i totali individuali e le candidature note", () => {
    expect(results).toHaveLength(28);
    expect(new Set(results.map((r) => r.slug)).size).toBe(results.length);
    for (const result of results) {
      expect(result.votes).toHaveLength(78);
      expect(result.votes.every((n) => Number.isInteger(n) && n >= 0)).toBe(
        true,
      );
      expect(result.votes.reduce((a, b) => a + b, 0)).toBe(result.total);
      expect(result.sourceUrl).toMatch(
        /^https:\/\/elezionilameziaterme\.maggiolicloud\.it\//,
      );
      expect(electionFor(getStaticOfficial(result.slug)!)).toEqual(result);
    }
    const current = listStaticOfficials({ role: "consigliere" }).filter(
      (p) => p.status === "in_carica",
    );
    expect(current.every((p) => electionFor(p))).toBe(true);
    expect(electionFor({ ...lidia, name: "Salvatore Vescio" })).toBeUndefined();
  });

  it("mostra anche gli zeri, mantiene la scala e apre la sezione nell’atlante", () => {
    const result = electionFor(adelaide)!;
    expect(result.total).toBe(326);
    expect(sectionResults(result, "", false)[0]).toEqual({
      number: 76,
      votes: 16,
    });
    expect(sectionResults(result, "", true)[0]).toEqual({
      number: 1,
      votes: 1,
    });
    render(<OfficialMandate person={adelaide} />);
    const search = screen.getByRole("searchbox", {
      name: "Cerca per numero di sezione",
    });
    fireEvent.change(search, { target: { value: "07" } });
    const section = screen.getByRole("link", { name: /Sezione 7\b/ });
    expect(section).toHaveAttribute(
      "href",
      "/atlante-elettorale?turno=1&sezione=7",
    );
    expect(within(section).getByText("0")).toBeVisible();
    fireEvent.change(search, { target: { value: "79" } });
    expect(screen.getByText("Inserisci una sezione da 1 a 78.")).toBeVisible();
    fireEvent.change(search, { target: { value: "" } });
    fireEvent.change(
      screen.getByRole("combobox", { name: "Ordina le sezioni" }),
      { target: { value: "number" } },
    );
    fireEvent.click(screen.getByRole("button", { name: "Sezioni successive" }));
    expect(screen.getByRole("link", { name: /Sezione 12\b/ })).toBeVisible();
  });

  it("distingue candidatura a sindaco e preferenze personali", () => {
    render(<OfficialMandate person={getStaticOfficial("doris-lo-moro")!} />);
    expect(
      screen.getByRole("heading", {
        name: "Voti per la candidatura a sindaco",
      }),
    ).toBeVisible();
    expect(screen.queryByText("Preferenze per sezione")).toBeNull();
    expect(screen.getByText("11.276")).toBeVisible();
  });

  it("riconosce i co-promotori e i nomi congiunti ed esclude citazioni, gruppi e omonimi", () => {
    const records = proposalsFor(lidia);
    expect(
      records.some(
        ({ proposal }) =>
          proposal.id === "teatro-costabile-cronoprogramma-vescio-2026",
      ),
    ).toBe(true);
    expect(
      records.some(
        ({ proposal, role }) =>
          role === "copromotore" &&
          proposal.id ===
            "stadi-renda-riga-regolarizzazione-apertura-pubblico-2026",
      ),
    ).toBe(true);
    const rotoli = "rotoli-illuminazione-mozione-vescio-muraca-2026";
    expect(
      proposalsFor(getStaticOfficial("fabrizio-muraca")!).some(
        ({ proposal, role }) =>
          proposal.id === rotoli && role === "copromotore",
      ),
    ).toBe(true);
    expect(
      proposalsFor(getStaticOfficial("carmelina-isa-muraca")!).some(
        ({ proposal }) => proposal.id === rotoli,
      ),
    ).toBe(false);
    const pd = {
      ...PUBLIC_PROPOSALS[0],
      id: "gruppo",
      promoterId: "gruppo-consiliare-pd-lamezia-terme",
      promoter: "Gruppo consiliare PD",
      coPromoters: ["Salvatore Vescio"],
      summary: "Intervento di Lidia Vescio",
    };
    expect(proposalsFor(lidia, [pd])).toEqual([]);
    expect(proposalsFor({ ...lidia, slug: adelaide.slug })).toEqual([]);
  });

  it("collega i dossier, con filtri e paginazione", () => {
    render(<OfficialMandate person={lidia} />);
    const panel = within(
      screen.getByRole("region", { name: "Proposte censite" }),
    );
    const joint = panel.getByRole("button", { name: /In co-promozione/ });
    fireEvent.click(joint);
    expect(joint).toHaveAttribute("aria-pressed", "true");
    const rows = proposalsFor(lidia).filter(
      (record) => record.role === "copromotore",
    );
    expect(panel.getAllByRole("link")[0]).toHaveAttribute(
      "href",
      "/proposte-civiche?proposta=" + rows[0].proposal.id,
    );
    fireEvent.click(panel.getByRole("button", { name: "Proposte successive" }));
    expect(panel.getAllByRole("link")[0]).toHaveAttribute(
      "href",
      "/proposte-civiche?proposta=" + rows[3].proposal.id,
    );
  });
});
