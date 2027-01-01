import { render, screen, within, fireEvent } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { RegionalTransportPlan } from "@/components/opendata/RegionalTransportPlan";
import { REGIONAL_TRANSPORT_PLAN as plan } from "@/data/regionalTransportPlan2026";

describe("regional transport plan source and stages",()=>{
  it("keeps seven source entries in distinct plan classes without asserting delivery or spending",()=>{
    const {container}=render(<RegionalTransportPlan/>);
    expect(screen.getByText(/Progetti e obiettivi al 2045, non nuovi orari o cantieri avviati/)).toBeVisible();
    const financed=screen.getByRole("list",{name:"Interventi indicati come finanziati"});
    const feasibility=screen.getByRole("list",{name:"Interventi da sviluppare con studi di fattibilità"});
    expect(within(financed).getAllByRole("listitem")).toHaveLength(4);
    expect(within(feasibility).getAllByRole("listitem")).toHaveLength(3);
    expect(within(feasibility).getByRole("heading",{name:"Hub intermodale aeroporto–stazione"})).toBeVisible();
    expect(within(feasibility).getByText(/DOCFAP/)).toBeVisible();
    expect(screen.getByText(/Non attestano finanziamento, affidamento o realizzazione/)).toBeVisible();
    expect(screen.getByText(/Le voci possono sovrapporsi/)).toBeVisible();
    for (const group of plan.groups) for(const item of group.items) {
      const row=container.querySelector(`[data-prt-id="${item.id}"]`) as HTMLElement;
      expect(within(row).getByRole("link")).toHaveAttribute("href",`${plan.summaryUrl}#page=${item.page}`);
    }
    expect(screen.getByRole("link",{name:"Delibera n. 108 (PDF)"})).toHaveAttribute("href",plan.decisionUrl);
    expect(screen.getByRole("link",{name:"scheda dell’aerostazione"})).toHaveAttribute("href","#opendata-airport-terminal-works");
    fireEvent.click(screen.getByText("Trasporto pubblico: la riforma è distinta dal Piano"));
    expect(screen.getByText(/Subentro effettivo e nuove tariffe non verificati/)).toBeVisible();
    expect(screen.getByRole("link",{name:/Legge regionale 39/})).toHaveAttribute("href",plan.lawUrl);
  });
});
