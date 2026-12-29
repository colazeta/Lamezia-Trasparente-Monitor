import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { series } from "@/components/home/numberSeries";
import { PUBLIC_PROPOSALS } from "@/data/propostePubbliche";
import { events, type Appointment } from "@/lib/vivere";
import CityAgenda, { agendaDays } from "./CityAgenda";
import CityNumbers from "./CityNumbers";
import LatestProposals, { latestProposals } from "./LatestProposals";

afterEach(() => vi.useRealTimers());

const event = (id: string, start: string, more: Partial<Appointment> = {}): Appointment => ({
  id,
  title: id,
  category: "Musica",
  place: events[0].place,
  start,
  cost: "unknown",
  checked: "2026-12-28",
  sources: [],
  ...more,
});

describe("l’agenda in apertura", () => {
  it("prende i prossimi tre giorni con appuntamenti, in ordine d’orario", () => {
    const days = agendaDays(
      [
        event("sera", "2026-12-29T21:00"),
        event("senza-ora", "2026-12-29"),
        event("passato", "2026-12-29T09:00"),
        event("mostra", "2026-12-29T10:00", { end: "2027-01-10" }),
        event("annullato", "2026-12-30T10:00", { status: "cancelled" }),
        event("pomeriggio", "2026-12-29T17:00"),
        event("ieri", "2026-12-28T17:00"),
        event("terzo", "2027-01-02T10:00"),
        event("secondo", "2026-12-31"),
        event("quarto", "2027-01-05"),
      ],
      "2026-12-29T10:30",
    );
    expect(days.map(({ day }) => day)).toEqual(["2026-12-29", "2026-12-31", "2027-01-02"]);
    expect(days[0].items.map(({ id }) => id)).toEqual(["pomeriggio", "sera", "senza-ora"]);
  });

  it("dice quando non c’è nulla in programma", () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2040-01-01T10:00:00Z") });
    render(<CityAgenda picked="" onPick={() => {}} />);
    expect(screen.getByText(/Nessun appuntamento/)).toBeVisible();
    expect(screen.queryByRole("group", { name: "Scegli una data" })).toBeNull();
  });
});

describe("i numeri in apertura", () => {
  it("mostra l’indicatore scelto con tutti i valori in testo", () => {
    const pick = vi.fn();
    const { rerender } = render(<CityNumbers picked="" onPick={pick} />);
    const choices = within(screen.getByRole("group", { name: "Scegli un indicatore" })).getAllByRole("button");
    expect(choices).toHaveLength(series.length);
    fireEvent.click(choices[1]);
    expect(pick).toHaveBeenCalledWith(series[1].id);
    rerender(<CityNumbers picked={series[1].id} onPick={pick} />);
    expect(screen.getByRole("heading", { level: 2, name: series[1].name })).toBeVisible();
    expect(screen.getByRole("link", { name: /scheda dei dati/ })).toHaveAttribute(
      "href",
      "/opendata?dataset=" + series[1].id,
    );
    const caption = document.querySelector(".ap-trend figcaption")!.textContent!;
    for (const point of series[1].points)
      expect(caption).toContain(point.value.toLocaleString("it-IT", { maximumFractionDigits: 1 }));
  });
});

describe("le proposte in apertura", () => {
  it("elenca tre proposte diverse, dal passaggio più recente", () => {
    const rows = latestProposals(PUBLIC_PROPOSALS);
    expect(new Set(rows.map(({ proposal }) => proposal.id)).size).toBe(3);
    expect(rows.map(({ date }) => date)).toEqual([...rows.map(({ date }) => date)].sort().reverse());
    render(<LatestProposals />);
    expect(screen.getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(
      rows.map(({ proposal }) => "/proposte-civiche?proposta=" + encodeURIComponent(proposal.id)),
    );
  });
});
