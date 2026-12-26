import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import HomeComune, { sessionsForToday } from "@/components/home/HomeComune";
import HomeTiles from "@/components/home/HomeTiles";
import HomeWeek, { weekAhead } from "@/components/home/HomeWeek";
import { places, type Appointment } from "@/lib/vivere";
import { Home } from "@/pages/Home";

const place = Object.keys(places)[0];
const event = (id: string, start: string, rest: Partial<Appointment> = {}) =>
  ({
    id,
    title: id,
    category: "Musica",
    place,
    start,
    cost: "unknown",
    checked: "2026-12-23",
    sources: [],
    ...rest,
  }) as Appointment;

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("the page of the day", () => {
  it("starts from the date, the week and the Comune instead of counters", () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-03-10T10:00Z") });
    vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
    render(<Home />);
    expect(screen.getByText("martedì 10 marzo")).toBeVisible();
    expect(
      screen.getAllByRole("heading").map((heading) => heading.textContent),
    ).toEqual(["Oggi a Lamezia.", "Questa settimana", "Dal Comune"]);
    expect(
      screen.getByRole("button", { name: "Cerca un argomento o una persona" }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Agenda" })).toHaveAttribute(
      "href",
      "/vivere-lamezia",
    );
    const shortcuts = within(screen.getByRole("navigation", { name: "Consultazione diretta" }));
    for (const [name, path] of [
      ["Contratti", "/contratti"], ["Albo Pretorio", "/albo/"], ["Legalità", "/legalita"],
    ]) expect(shortcuts.getByRole("link", { name })).toHaveAttribute("href", path);
    expect(screen.queryByText("Numeri disponibili adesso")).toBeNull();
  });

  it("retains source coverage and update limitations in an explicit disclosure", () => {
    render(<Home />);
    expect(screen.getByText(/La copertura è parziale/)).toBeInTheDocument();
    expect(
      screen.getByText(/L’Albo corrente è distinto dall’archivio storico/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/ultima rilevazione verificata, quando disponibile/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Una notizia non conferma da sola/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "Controlla gli aggiornamenti",
        hidden: true,
      }),
    ).toHaveAttribute("href", "/stato-monitoraggio");
  });
});

describe("the week ahead", () => {
  const now = "2026-12-24T18:00";

  it("starts today, drops what is over or cancelled and puts exhibitions last", () => {
    const week = weekAhead(now, [
      event("finito", "2026-12-24T10:00", { end: "2026-12-24T12:00" }),
      event("mostra", "2026-12-20", { end: "2027-01-06" }),
      event("concerto", "2026-12-24T21:00"),
      event("annullato", "2026-12-24T22:00", { status: "cancelled" }),
      event("domani", "2026-12-25T11:00"),
      event("dopo", "2027-01-02T11:00"),
    ]);
    expect(week).toHaveLength(7);
    expect(week[0].day).toBe("2026-12-24");
    expect(week[0].items.map(({ id }) => id)).toEqual(["concerto", "mostra"]);
    expect(week[1].items.map(({ id }) => id)).toEqual(["domani", "mostra"]);
    expect(week[6].items.map(({ id }) => id)).toEqual(["mostra"]);
  });

  it("opens the record of an event and changes day", () => {
    render(<HomeWeek now={new Date("2026-12-24T17:00:00Z")} />);
    const days = within(
      screen.getByRole("group", { name: "Scegli il giorno" }),
    ).getAllByRole("button");
    expect(days).toHaveLength(7);
    expect(days[0]).toHaveAttribute("aria-pressed", "true");
    expect(days[0]).toHaveAccessibleName(/^giovedì 24 dicembre, /);
    fireEvent.click(days[3]);
    expect(days[3]).toHaveAttribute("aria-pressed", "true");
    for (const link of screen.getAllByRole("link"))
      expect(link.getAttribute("href")).toMatch(/^\/vivere-lamezia\?evento=/);
  });

  it("says nothing about a week without collected events", () => {
    render(<HomeWeek now={new Date("2031-03-10T10:00:00Z")} />);
    expect(screen.queryByRole("group")).toBeNull();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/vivere-lamezia");
  });
});

describe("the Comune today", () => {
  it("shows the next checked meetings, or the latest one with its limit", async () => {
    const before = sessionsForToday(Date.parse("2026-12-19T08:00:00+01:00"));
    expect(before.upcoming).toBe(true);
    expect(before.sessions).toHaveLength(2);
    const after = Date.parse("2027-02-19T08:00:00+01:00");
    const { upcoming, sessions } = sessionsForToday(after, before.sessions);
    expect(upcoming).toBe(false);
    expect(sessions).toHaveLength(1);

    vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
    render(<HomeComune now={new Date("2026-12-31T17:00:00Z")} />);
    await act(async () => {});
    expect(screen.getByRole("link", { name: /Consiglio comunale/ })).toHaveAttribute(
      "href",
      "/convocazioni/albo-2026-297640-consiglio-comunale-2026-12-30",
    );
    expect(
      screen.getByText("Una convocazione non prova che la seduta si sia svolta."),
    ).toBeVisible();
  });

  it("tells the value of a lot from an award", async () => {
    const row = { categoryLabel: "", stageLabel: "", source: "ANAC" };
    vi.stubGlobal("fetch", async () =>
      Response.json({
        count: 9,
        latest: [
          { ...row, id: 1, cig: "A", day: "2026-12-22", title: "Stadio", tender: 35000, awardAmount: 28900 },
          { ...row, id: 2, cig: "B", day: "2026-12-18", title: "Mensa", tender: 41000 },
          { ...row, id: 3, cig: "C", day: "2026-12-17", title: "Strade", tender: 1000 },
        ],
      }),
    );
    render(<HomeComune now={new Date("2026-12-24T17:00:00Z")} />);
    expect(
      await screen.findByRole("link", { name: /Stadio.*Aggiudicazione 28\.900/ }),
    ).toHaveAttribute("href", "/contratti/1");
    expect(
      screen.getByRole("link", { name: /Mensa.*Valore del lotto 41\.000/ }),
    ).toHaveAttribute("href", "/contratti/2");
    expect(screen.queryByRole("link", { name: /Strade/ })).toBeNull();
  });
});

describe("the two tiles", () => {
  it("offers the calendar on a day without a reading and the usual weather", () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-24T17:00Z") });
    render(<HomeTiles now={new Date()} />);
    expect(screen.getByRole("link", { name: /Calendario civico/ })).toHaveAttribute(
      "href",
      "/calendario-civico",
    );
    expect(
      screen.getByRole("link", { name: /Di solito, in questi giorni \d+°–\d+°/ }),
    ).toHaveAttribute("href", "/stagioni");
  });

  it("tells what happened on the day when there is a checked story", () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-01-04T10:00Z") });
    render(<HomeTiles now={new Date()} />);
    expect(
      screen.getByRole("link", { name: /Accadde oggi, 1968/ }).getAttribute("href"),
    ).toMatch(/^\/calendario-civico\?giorno=01-04&storia=/);
  });
});
