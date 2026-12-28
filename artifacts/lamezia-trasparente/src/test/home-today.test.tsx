import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import HomeComune, { sessionsForToday } from "@/components/home/HomeComune";
import City from "@/components/home/City";
import Numbers from "@/components/home/Numbers";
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
    expect(screen.queryByRole("navigation", {name:"Consultazione diretta"})).toBeNull();
    expect(screen.getByRole("link",{name:"Albo Pretorio"})).toHaveAttribute("href","/albo/");
  });

  it("links each reported episode to the archive and keeps series provenance", () => {
    const {container}=render(<><City/><Numbers now={new Date("2026-12-27T12:00Z")}/></>);
    const facts=container.querySelectorAll(".oggi-city .civic-row");
    expect(facts.length).toBeGreaterThan(0);
    for(const fact of facts) {
      expect(fact.getAttribute("href")?.startsWith("/cronaca#fatto-")).toBe(true);
      expect(fact.querySelector("time")).toHaveAttribute("datetime");
    }
    for (const [name, key, source] of [
      ["Clima", "climate-daily", "Open-Meteo"],
      ["Aeroporto", "air-traffic-monthly", "Fonte: Assaeroporti, Associazione Italiana Gestori Aeroporti"],
      ["Popolazione", "demographic-trend", "ISTAT"],
    ] as const) {
      const tab = screen.getByRole("button", { name });
      fireEvent.click(tab);
      expect(tab).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByText(source)).toBeVisible();
      expect(container.querySelector(".oggi-numbers [download]")).toBeNull();
      expect(container.querySelector('a[href="/opendata?dataset=lamezia-'+key+'"]')).not.toBeNull();
    }
    expect(screen.getByText(/Copertura parziale/)).toBeInTheDocument();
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
      screen.getByText("Svolgimento da verificare"),
    ).toBeVisible();
    expect(
      screen.getByText("Fonti collegate · 4 articoli · 0 video"),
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
    expect(screen.getByText("Strade").closest("a")).toHaveAttribute("href","/contratti/3");
    expect(screen.getByText("Strade").closest(".oggi-page")).toHaveAttribute("inert");
  });
});

describe("Memorie", () => {
  it("offers Christmas scenes and links to food without showing the old tiles", () => {
    const {container}=render(<HomeTiles now={new Date("2026-12-27T12:00Z")}/>);
    expect(container.querySelectorAll(".oggi-page")).toHaveLength(3);
    expect(screen.getByText("Natale a Lamezia").closest("a")).toHaveAttribute("href","/natale");
    expect(screen.getByText("Le crispelle").closest("a")).toHaveAttribute("href","/sapori");
    expect(container.querySelectorAll(".oggi-page svg")).toHaveLength(3);
  });

  it("retires the Christmas feature on 7 January in Rome", () => {
    render(<HomeTiles now={new Date("2027-01-06T23:30Z")}/>);
    expect(screen.queryByText("Natale a Lamezia")).toBeNull();
    expect(screen.getByText("Le stagioni in città").closest("a")).toHaveAttribute("href","/stagioni");
  });
});
