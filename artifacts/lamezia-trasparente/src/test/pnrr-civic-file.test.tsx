import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { Journeys } from "@/lib/contractJourney";
import { linkPnrrSpending } from "@/lib/pnrrSpending";
import { PnrrCivicFile } from "@/pages/PnrrCivicFile";

const project = {
  key: "nike",
  cup: "C86F24000150006",
  mission: "M4",
  importoFinanziato: null,
};
const common = { method: null, outcome: null, cup: project.cup };
const journeys: Journeys = {
  B63A87D3EA: {
    ...common,
    id: 1,
    events: [
      {
        date: "2026-12-04",
        dateLabel: "Pubblicazione",
        kinds: ["completion"],
        source: "Avviso",
        url: "https://example.org/avviso",
      },
      { date: "2025-06-17", kinds: ["urgent"], source: "Verbale" },
      {
        date: null,
        context: true,
        kinds: ["inspection"],
        source: "Altro lotto",
      },
    ],
  },
  B4A8CE6CE1: {
    ...common,
    id: 2,
    events: [
      {
        date: null,
        kinds: ["liquidation"],
        source: "Rilievi",
        url: "javascript:void(0)",
      },
    ],
  },
};
function show(projects = [project], data?: Journeys) {
  const spending = linkPnrrSpending(projects, data).get(project.key)!;
  return render(
    <PnrrCivicFile
      spending={spending}
      journeys={data}
      registerDate="2026-12-12"
    />,
  );
}

describe("Fascicolo civico", () => {
  it("keeps events and source dates scoped to the matching CIG", () => {
    show([project], journeys);
    const works = within(
      screen
        .getByText(/B63A87D3EA/, { selector: "strong" })
        .closest("details")!,
    );
    expect(works.getByText("Chiusura")).toBeInTheDocument();
    expect(works.getByText("Pubblicazione")).toBeInTheDocument();
    expect(works.getByText("Avviso")).toHaveAttribute(
      "href",
      "https://example.org/avviso",
    );
    expect(
      works.getAllByRole("listitem", { hidden: true })[0],
    ).toHaveTextContent("Verbale");
    expect(works.queryByText("Liquidazione")).toBeNull();
    expect(screen.queryByText(/Altro lotto/)).toBeNull();
    expect(screen.getByText(/Rilievi/).closest("a")).toBeNull();
    expect(screen.getByText("Data non disponibile")).toBeInTheDocument();
  });
  it("does not suggest a link when the register is absent or the CUP is ambiguous", () => {
    expect(show().container).toBeEmptyDOMElement();
    expect(
      show([project, { ...project, key: "duplicate" }], journeys).container,
    ).toBeEmptyDOMElement();
  });
});
