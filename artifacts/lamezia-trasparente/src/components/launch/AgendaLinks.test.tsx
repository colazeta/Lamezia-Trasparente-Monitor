import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { findCouncilSessionV0ReviewedRecord } from "@/data/councilSessionV0Reviewed";
import { CouncilSessionV0Detail } from "./CouncilSessionV0Card";

const october = "albo-2026-3221-consiglio-comunale-2026-10-09";
const july = "albo-2026-2491-consiglio-comunale-2026-07-21";

function show(session: string, days: unknown[]) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      status: 200,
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
  render(<CouncilSessionV0Detail session={findCouncilSessionV0ReviewedRecord(session)!} />);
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
  window.history.replaceState(null, "", "/");
});

it("apre le parole del punto e non confonde le numerazioni delle convocazioni", async () => {
  show(october, [
    {
      day: "2026-10-12",
      video: "38oLusBfODw",
      chapters: [chapter("2", null, "Altra giornata")],
    },
    {
      day: "2026-10-09",
      video: "36nih-4G2GA",
      chapters: [chapter("2", null, null), chapter("3", null, "Frase sintetica")],
    },
  ]);
  const talk = within(screen.getByRole("region", { name: "Interventi" }));
  fireEvent.click(talk.getByRole("button", { name: /Regolamento sui controlli interni/ }));
  const read = await talk.findByRole("button", { name: /Leggi le parole dette in aula/ });
  // Il punto 2 ha solo un passaggio trattenuto. Il 12 ottobre la numerazione ricomincia.
  fireEvent.click(talk.getByRole("button", { name: /Nomina del Collegio/ }));
  expect(talk.queryByRole("button", { name: /Leggi le parole dette in aula/ })).toBeNull();
  fireEvent.click(talk.getByRole("button", { name: /Quattro debiti/ }));
  expect(talk.queryByRole("button", { name: /Leggi le parole dette in aula/ })).toBeNull();
  expect(read).toHaveTextContent("Leggi le parole dette in aula");

  fireEvent.click(talk.getByRole("button", { name: /Regolamento sui controlli interni/ }));
  fireEvent.click(screen.getByRole("button", { name: "12 ottobre" }));
  fireEvent.click(talk.getByRole("button", { name: /Leggi le parole dette in aula/ }));
  expect(await screen.findByText("Frase sintetica")).toBeTruthy();
  expect(document.querySelector("iframe")).toBeNull();
  expect(
    vi.mocked(fetch).mock.calls.filter(([url]) => url === "/api/archivio-sedute/" + october),
  ).toHaveLength(1);
});

it("abbina il testo all’atto del 21 luglio anche se cambia l’ordine dei punti", async () => {
  show(july, [
    {
      day: "2026-07-21",
      video: null,
      chapters: [
        chapter("apertura", null, "Apertura di prova"),
        chapter("3", 60, "Intervento sintetico"),
      ],
    },
  ]);
  const agenda = within(screen.getByRole("region", { name: "Ordine del giorno" }));
  const read = await agenda.findByRole("button", { name: /Leggi le parole dette in aula/ });
  expect(read.closest("li")).toHaveTextContent("Delibera 60");
  expect(
    agenda.getByRole("button", { name: /Voti individuali e assenze/ }),
  ).toHaveTextContent("15 favorevoli");
  fireEvent.click(read);
  expect(await screen.findByText("Intervento sintetico")).toBeTruthy();
});
