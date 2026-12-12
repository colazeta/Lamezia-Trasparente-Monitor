import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { LAMEZIA_PNRR_STATIC_VIEW } from "@/data/lameziaPnrr";
import { linkPnrrSpending } from "@/lib/pnrrSpending";
import { PnrrContracts, PnrrOverview } from "@/pages/PnrrSpending";

const project = LAMEZIA_PNRR_STATIC_VIEW.projects.find(
  (item) => item.cup === "C81B21003550001",
)!;
const index = linkPnrrSpending(
  [project],
  {
    A015882CCD: {
      id: 120,
      method: null,
      cup: project.cup!,
      outcome: "AGGIUDICATA",
      headline: "Riqualificazione",
      awardAmount: 4700153.45,
      events: [
        {
          date: "2026-12-10",
          kinds: ["liquidation"],
          source: "Albo 2026/4043",
        },
      ],
    },
  },
  {
    A015882CCD: {
      day: null,
      source: "ANAC",
      publication: null,
      tender: 9999999,
      cpvCode: "45000000-7",
    },
  },
);

describe("PNRR financial exploration", () => {
  it("switches the mission chart between municipal amounts and known awards", () => {
    const onMission = vi.fn();
    render(
      <PnrrOverview
        projects={[project]}
        index={index}
        mission="all"
        onMission={onMission}
        acquired={null}
        registerDate="2026-12-12"
      />,
    );
    const mission = screen.getByRole("button", {
      name: /M5 .*Inclusione e coesione/,
    });
    expect(mission).toHaveTextContent("7.800.000,00");
    fireEvent.click(screen.getByRole("button", { name: "Aggiudicazioni" }));
    expect(mission).toHaveTextContent("4.700.153,45");
    expect(mission).toHaveTextContent("1 di 1 CIG");
    fireEvent.click(mission);
    expect(onMission).toHaveBeenCalledWith(project.mission);
  });
  it("opens each CIG and the CUP search independently, with explicit liquidation evidence", () => {
    render(
      <Router>
        <PnrrContracts project={project} spending={index.get(project.key)!} />
      </Router>,
    );
    const ledger = within(
      screen.getByRole("region", { name: "Contratti e spese del progetto" }),
    );
    expect(
      ledger.getByRole("link", { name: /Riqualificazione/ }),
    ).toHaveAttribute("href", "/contratti/120");
    expect(ledger.getByRole("link", { name: /Cerca il CUP/ })).toHaveAttribute(
      "href",
      "/contratti?q=C81B21003550001",
    );
    expect(ledger.getByText(/CPV 45000000-7/)).toBeInTheDocument();
    expect(ledger.getByText(/64.816,16/)).toBeInTheDocument();
    expect(ledger.getByText(/non provano il pagamento/)).toBeInTheDocument();
  });
});
