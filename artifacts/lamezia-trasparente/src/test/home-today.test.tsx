import { readFileSync } from "node:fs";
import path from "node:path";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import HomeComune, { sessionsForToday } from "@/components/home/HomeComune";
import City from "@/components/home/City";
import HomeTiles from "@/components/home/HomeTiles";
import HomeWeek, { weekAhead } from "@/components/home/HomeWeek";
import HomeZone from "@/components/home/HomeZone";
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
    const identity = screen.getByRole("link", { name: /Progetto civico indipendente dal Comune/ });
    expect(identity).toBeVisible();
    expect(identity).toHaveAttribute("href", "/chi-siamo");
    const weekly = screen.getByRole("heading", { name: "Questa settimana" });
    expect(identity.compareDocumentPosition(weekly) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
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

  it("links each reported episode to the archive", () => {
    const {container}=render(<City/>);
    const facts=container.querySelectorAll(".oggi-city .civic-row");
    expect(facts.length).toBeGreaterThan(0);
    for(const fact of facts) {
      expect(fact.getAttribute("href")?.startsWith("/cronaca#fatto-")).toBe(true);
      expect(fact.querySelector("time")).toHaveAttribute("datetime");
    }
    expect(screen.getByText(/Copertura parziale/)).toBeInTheDocument();
  });
});

describe("Zona per zona", () => {
  const now = new Date("2026-12-30T12:00Z");
  const file = path.resolve(import.meta.dirname, "../../public/data/atlante/zone.json");
  const temi = () => screen.getAllByRole("button").filter((b) => b.hasAttribute("aria-pressed"));

  // Prima dei dati buoni: `leggiZone` tiene in memoria la prima lettura riuscita.
  it("says that the data did not load and offers another try", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
    render(<HomeZone now={now} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("I dati delle zone non si sono caricati.");
    vi.stubGlobal("fetch", async () => new Response(readFileSync(file, "utf8")));
    fireEvent.click(screen.getByRole("button", { name: "Riprova" }));
    expect(await screen.findByRole("link", { name: /^Massimo/ })).toBeVisible();
  });

  it("compares the highest and the lowest zone, with source and map", async () => {
    vi.stubGlobal("fetch", async () => new Response(readFileSync(file, "utf8")));
    const { container } = render(<HomeZone now={now} />);
    await screen.findByRole("link", { name: /^Massimo/ });
    expect(temi()).toHaveLength(3);
    for (const tema of temi()) {
      fireEvent.click(tema);
      expect(tema).toHaveAttribute("aria-pressed", "true");
      const [alto, basso] = ["Massimo", "Minimo"].map((ruolo) => screen.getByRole("link", { name: new RegExp("^" + ruolo) }));
      expect(alto.getAttribute("href")).toMatch(/^\/zone\/./);
      expect(basso.getAttribute("href")).toMatch(/^\/zone\/./);
      expect(alto.getAttribute("href")).not.toBe(basso.getAttribute("href"));
      expect(screen.getByText(/^Fra \d+ zone, /)).toBeVisible();
      expect(container.querySelector(".oggi-zone")).not.toHaveTextContent(/quartier|frazion/i);
      expect(screen.getByText(/^Tutta Lamezia /)).toBeVisible();
      expect(container.querySelector(".oz-fonte span")?.textContent).toMatch(/20\d\d|invernale/);
      expect(screen.getByRole("link", { name: /Sulla mappa/ }).getAttribute("href")).toMatch(/^\/esplora\/mappe\?dato=[a-z]+$/);
    }
  });

  it("reads any zone along the scale", async () => {
    vi.stubGlobal("fetch", async () => new Response(readFileSync(file, "utf8")));
    const { container } = render(<HomeZone now={now} />);
    const scala = await screen.findByRole("slider", { name: "Scorri le zone" });
    const letta = () => container.querySelector(".oz-scala a")!;
    const estremo = (ruolo: string) => screen.getByRole("link", { name: new RegExp("^" + ruolo) }).getAttribute("href");
    expect([estremo("Massimo"), estremo("Minimo")]).not.toContain(letta().getAttribute("href"));
    for (let i = 0; i < 40; i++) fireEvent.keyDown(scala, { key: "ArrowRight" });
    expect(letta()).toHaveAttribute("href", estremo("Massimo"));
    for (let i = 0; i < 40; i++) fireEvent.keyDown(scala, { key: "ArrowLeft" });
    expect(letta()).toHaveAttribute("href", estremo("Minimo"));
    // Con le frecce a schermo si passa una zona alla volta, anche fra chi ha lo stesso valore.
    const lette = new Set([letta().getAttribute("href")]);
    expect(screen.getByRole("button", { name: "Zona più in basso" })).toBeDisabled();
    const sale = screen.getByRole("button", { name: "Zona più in alto" });
    while (!sale.hasAttribute("disabled")) {
      fireEvent.click(sale);
      lette.add(letta().getAttribute("href"));
    }
    expect(lette.size).toBe(Number(/^Fra (\d+) zone/.exec(screen.getByText(/^Fra \d+ zone, /).textContent!)![1]));
    expect(scala.getAttribute("aria-valuetext")).toBe(letta().textContent!.replace(/ (?=\S+( €)?$)/, ", "));
  });

  it("changes at every opening, on request and on a new day", async () => {
    vi.stubGlobal("fetch", async () => new Response(readFileSync(file, "utf8")));
    window.localStorage.removeItem("lt-confronti");
    const visti = () => JSON.parse(window.localStorage.getItem("lt-confronti") ?? "[]") as string[];
    const prima = render(<HomeZone now={now} />);
    await screen.findByRole("link", { name: /^Massimo/ });
    expect(visti()).toHaveLength(3);
    prima.unmount();
    const { rerender } = render(<HomeZone now={now} />);
    await screen.findByRole("link", { name: /^Massimo/ });
    expect(new Set(visti()).size).toBe(6);
    rerender(<HomeZone now={new Date("2026-12-30T21:00Z")} />);
    expect(visti()).toHaveLength(6);
    rerender(<HomeZone now={new Date("2026-12-31T08:00Z")} />);
    expect(new Set(visti()).size).toBe(9);
    fireEvent.click(screen.getByRole("button", { name: "Altri tre confronti" }));
    expect(visti().length).toBeGreaterThan(9);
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
      screen.getByText("Fonti collegate · 9 articoli · 1 video"),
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
