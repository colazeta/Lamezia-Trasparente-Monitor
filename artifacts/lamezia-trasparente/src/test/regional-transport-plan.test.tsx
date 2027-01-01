import { act, render, screen, within, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { RegionalTransportPlan } from "@/components/opendata/RegionalTransportPlan";
import { MUNICIPAL_TRAFFIC_PLAN as municipal, REGIONAL_TRANSPORT_PLAN as plan } from "@/data/regionalTransportPlan2026";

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
  it("keeps the municipal consultation separate from regional approval and later unverified steps",()=>{
    render(<RegionalTransportPlan now={new Date("2027-01-02T00:15:00+01:00")}/>);
    const card=screen.getByRole("region",{name:"Piano urbano del traffico di Lamezia (PGTU)"});
    expect(within(card).getByText(/oltre 450 questionari compilati/)).toBeVisible();
    expect(within(card).getByText(/La consultazione non equivale all’adozione.*nessun atto di adozione o approvazione successiva verificato/)).toBeVisible();
    expect(within(card).getByText(/non è presentato come ancora aperto/)).toBeVisible();
    expect(within(card).getByText("19 marzo 2026")).toHaveAttribute("datetime","2026-03-19");
    for (const [label,url] of [["Esito del questionario (Comune)",municipal.consultationUrl],["Pagina del PGTU (Comune)",municipal.informationUrl]]) {
      expect(within(card).getByRole("link",{name:label})).toHaveAttribute("href",url);
      expect(within(card).getByRole("link",{name:label})).toHaveClass("min-h-11");
    }
  });
  it("expires the dated negative check at the Rome midnight boundary, retaining historical facts",()=>{
    const {rerender}=render(<RegionalTransportPlan now={new Date("2027-02-01T22:59:59Z")}/>);
    expect(screen.getByText(/nessun atto di adozione o approvazione successiva verificato/)).toBeVisible();
    rerender(<RegionalTransportPlan now={new Date("2027-02-01T23:00:00Z")}/>);
    expect(screen.queryByText(/nessun atto di adozione o approvazione successiva verificato/)).not.toBeInTheDocument();
    expect(screen.getByText(/il controllo datato va rinnovato/)).toBeVisible();
    expect(screen.getByText(/oltre 450 questionari compilati/)).toBeVisible();
    expect(screen.getByRole("link",{name:"Esito del questionario (Comune)"})).toBeVisible();
  });
  it("expires even if the page stays open across the local midnight",()=>{
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2027-02-01T22:59:59Z"));
      const view=render(<RegionalTransportPlan/>);
      expect(screen.getByText(/nessun atto di adozione o approvazione successiva verificato/)).toBeVisible();
      act(()=>vi.advanceTimersByTime(1000));
      expect(screen.queryByText(/nessun atto di adozione o approvazione successiva verificato/)).not.toBeInTheDocument();
      expect(screen.getByText(/il controllo datato va rinnovato/)).toBeVisible();
      view.unmount();
    } finally { vi.useRealTimers(); }
  });
});
