import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { findCouncilSessionV0ReviewedRecord } from "@/data/councilSessionV0Reviewed";
import { octoberSession, octoberVideo, octoberDay } from "@/data/octoberAgenda";
import { CouncilSessionV0Detail } from "./CouncilSessionV0Card";

const july = "albo-2026-2491-consiglio-comunale-2026-07-21";
function show(session: string, days: unknown[] = []) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      status: days.length ? 200 : 503,
      json: async () => ({
        format: "lt-seduta-1",
        session,
        days,
        people: [],
        maker: "Prova",
        updated: "2026-12-30",
        until: "2030-01-01T00:00:00+00:00",
      }),
    }),
  );
  render(
    <CouncilSessionV0Detail
      session={findCouncilSessionV0ReviewedRecord(session)!}
    />,
  );
  return within(screen.getByRole("region", { name: "Ordine del giorno" }));
}
const chapter = (key: string, act: number | null, text: string | null) => ({
  key,
  act,
  title: "Tema di prova",
  turns: [{ ms: 500, text, by: null, who: null, read: false }],
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("separa la ripresa del 12 dal video del 9 e non attribuisce voti dalla cronaca", async () => {
  const agenda = show(octoberSession);
  expect(agenda.getAllByRole("listitem")).toHaveLength(4);
  expect(agenda.queryByText(/Voti individuali e assenze/)).toBeNull();
  expect(agenda.getByText(/Nota di pubblicazione · Delibera 81/)).toBeTruthy();
  expect(agenda.getByText(/12 ottobre · Debito riconosciuto/)).toBeTruthy();
  expect(agenda.getByText(/Rinvio al 12 ottobre · Punto 1/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "12 ottobre" }));
  const point = within(agenda.getAllByRole("listitem")[2]);
  fireEvent.click(point.getByText(/Quali strumenti/));
  expect(point.getByText("Giancarlo Nicotera e Maria Lucia Raso")).toBeTruthy();
  expect(point.getByText("Futuro Nazionale")).toBeTruthy();
  expect(point.queryByText(/\d{2}:\d{2}:\d{2}/)).toBeNull();
  expect(document.querySelector("iframe")).toBeNull();
  fireEvent.click(
    point.getByRole("button", { name: /Riascolta il dibattito/ }),
  );
  expect(screen.getByRole("button", { name: "9 ottobre" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(document.querySelector("iframe")!.src).toContain(
    octoberVideo + "?autoplay=1&start=6057",
  );
  fireEvent.click(agenda.getByRole("button", { name: /Tutti i punti/ }));
  expect(agenda.getAllByRole("listitem")).toHaveLength(21);
  expect(agenda.getAllByText(/Mozione respinta/)).toHaveLength(3);
  expect(agenda.getAllByText(/Risposta all’interrogazione/)).toHaveLength(11);
});

it("apre il capitolo giusto e non confonde le numerazioni delle convocazioni", async () => {
  const agenda = show(octoberSession, [
    {
      day: "2026-10-12",
      video: "38oLusBfODw",
      chapters: [chapter("2", null, "Altra giornata")],
    },
    {
      day: octoberDay,
      video: octoberVideo,
      chapters: [
        chapter("2", null, null),
        chapter("3", null, "Frase sintetica"),
      ],
    },
  ]);
  const button = await agenda.findByRole("button", {
    name: /Leggi gli interventi/,
  });
  expect(button).toHaveTextContent("09/10/2026");
  fireEvent.click(screen.getByRole("button", { name: "12 ottobre" }));
  fireEvent.click(button);
  expect(await screen.findByText("Frase sintetica")).toBeTruthy();
  expect(document.querySelector("iframe")).toBeNull();
  expect(
    vi
      .mocked(fetch)
      .mock.calls.filter(
        ([url]) => url === "/api/archivio-sedute/" + octoberSession,
      ),
  ).toHaveLength(1);
});

it("abbina il testo all’atto del 21 luglio anche se cambia l’ordine dei punti", async () => {
  const agenda = show(july, [
    {
      day: "2026-07-21",
      video: null,
      chapters: [
        chapter("apertura", null, "Apertura di prova"),
        chapter("3", 60, "Intervento sintetico"),
      ],
    },
  ]);
  const link = await agenda.findByRole("button", {
    name: /Leggi gli interventi/,
  });
  expect(link.closest("li")).toHaveTextContent("Delibera 60");
  expect(
    agenda.getByRole("button", { name: /Voti individuali e assenze/ }),
  ).toHaveTextContent("15 favorevoli");
  fireEvent.click(link);
  expect(await screen.findByText("Intervento sintetico")).toBeTruthy();
});

it("filtra per persona conservando la numerazione e le repliche", () => {
  const agenda = show(octoberSession);
  const filter = agenda.getByRole("combobox", {
    name: /Posizioni per persona/,
  });
  fireEvent.change(filter, { target: { value: "Massimo Cristiano" } });
  const rows = agenda.getAllByRole("listitem");
  expect(rows.map((row) => row.getAttribute("value"))).toEqual([
    "3",
    "4",
    "5",
    "6",
    "7",
    "9",
    "16",
    "19",
    "21",
  ]);
  fireEvent.click(
    within(rows.find((row) => row.getAttribute("value") === "9")!).getByText(
      /Riparare subito/,
    ),
  );
  expect(
    within(rows.find((row) => row.getAttribute("value") === "9")!).getByText(
      "Mario Murone",
    ),
  ).toBeTruthy();
  expect(
    within(rows.find((row) => row.getAttribute("value") === "9")!).getByText(
      "Lidia Vescio",
    ),
  ).toBeTruthy();
  fireEvent.change(filter, { target: { value: "" } });
  fireEvent.click(agenda.getByRole("button", { name: /Tutti i punti/ }));
  expect(
    agenda
      .getAllByRole("listitem")
      .filter((row) => row.querySelector("details")),
  ).toHaveLength(20);
});

it("separa esiti e dichiarazioni e riascolta il voto senza archivio", () => {
  const agenda = show(octoberSession);
  const row = within(agenda.getAllByRole("listitem")[2]);
  fireEvent.click(row.getByText(/Quali strumenti/));
  const votes = within(
    row.getByRole("region", { name: "Votazioni del 9 ottobre" }),
  );
  expect(votes.getAllByRole("button")).toHaveLength(4);
  for (const count of [
    "9 favorevoli · 11 contrari · 1 astenuto",
    "16 favorevoli · 0 contrari · 5 astenuti",
    "2 favorevoli · 10 contrari · 9 astenuti",
    "16 favorevoli · 2 contrari · 3 astenuti",
  ])
    expect(votes.getByText(count)).toBeTruthy();
  fireEvent.click(votes.getByRole("button", { name: /Regolamento approvato/ }));
  expect(document.querySelector("iframe")!.src).toContain("start=11055&");
});
it("collega la replica al video del 9 anche dalla prosecuzione", () => {
  const agenda = show(octoberSession);
  fireEvent.click(screen.getByRole("button", { name: "12 ottobre" }));
  const row = within(agenda.getAllByRole("listitem")[2]);
  fireEvent.click(row.getByText(/Quali strumenti/));
  fireEvent.click(row.getByRole("button", { name: /Ascolta · Doris Lo Moro/ }));
  expect(document.querySelector("iframe")!.src).toContain(
    octoberVideo + "?autoplay=1&start=10609",
  );
});

it("distingue la richiesta di parola dall’intervento sulle strade", () => {
  const agenda = show(octoberSession);
  const debt = within(agenda.getAllByRole("listitem")[3]);
  fireEvent.click(debt.getByText(/Che cosa doveva/));
  const play = debt.getByRole("button", {
    name: "Ascolta · Doris Lo Moro · Responsabilità sulle strade",
  });
  fireEvent.click(play);
  expect(document.querySelector("iframe")!.src).toContain("start=11678&");
});
