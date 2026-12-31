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
        people: [["massimo-cristiano", "Massimo Cristiano"], ["mario-murone", "Mario Murone"]],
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

const turn = (text: string | null, who: string | null = null) => ({
  ms: 500, text, who, by: who && "rilettura", read: who !== null,
});

it("mostra le parole dentro il punto e non confonde le numerazioni delle convocazioni", async () => {
  show(october, [
    {
      day: "2026-10-12",
      video: "38oLusBfODw",
      chapters: [
        chapter("2", null, "Altra giornata"),
        // Il numero è un altro: vale il titolo dell’avviso, nel giorno giusto.
        { key: "6", act: null, title: "Mozione sul Rione Timpone", turns: [
          turn("Proposta sintetica", "massimo-cristiano"),
          turn("Risposta sintetica", "mario-murone"),
        ] },
      ],
    },
    {
      day: "2026-10-09",
      video: "36nih-4G2GA",
      chapters: [chapter("2", null, null), chapter("3", null, "Frase sintetica")],
    },
  ]);
    let talk = within(screen.getByRole("region", { name: "Ordine del giorno" }));
  const row = (name: RegExp) => {
    const button = talk.getByRole("button", { name });
    if (button.getAttribute("aria-expanded") === "false") fireEvent.click(button);
    return within(button.closest("li")!);
  };
  // Prima la sintesi. Le parole stanno a un tocco, nello stesso punto.
  const rules = row(/Regolamento sui controlli interni/);
  fireEvent.click(await rules.findByRole("button", { name: "Parola per parola" }));
  expect(rules.getByText("Frase sintetica")).toBeTruthy();
  expect(rules.getByText("Voce da riconoscere")).toBeTruthy();
  expect(rules.getByText(/Trascrizione automatica, può contenere errori/)).toBeTruthy();
  expect(rules.queryByText(/Hanno chiesto di rinviare/)).toBeNull();
  // Il punto 2 ha solo un passaggio trattenuto. Il 12 ottobre la numerazione ricomincia.
  expect(row(/Nomina del Collegio/).queryByRole("button", { name: "Parola per parola" })).toBeNull();
  expect(talk.queryByText("Altra giornata")).toBeNull();
  // La scelta resta passando a un altro punto.
  const quarter = row(/Rione Timpone/);
  expect(quarter.getByText("Proposta sintetica")).toBeTruthy();
  expect(quarter.getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual([
    "Massimo Cristiano",
    "Mario Murone",
  ]);
  fireEvent.click(quarter.getByRole("button", { name: "Sintesi" }));
  expect(quarter.queryByText("Proposta sintetica")).toBeNull();

  // Per persona restano solo le sue parole.
    talk = within(screen.getByRole("region", { name: "Interventi" }));
  const person = row(/^Massimo Cristiano/);
  fireEvent.click(person.getByRole("button", { name: "Parola per parola" }));
  expect(person.getByText("Proposta sintetica")).toBeTruthy();
  expect(person.queryByText("Risposta sintetica")).toBeNull();
  expect(person.getAllByText(/, dai resoconti dei giornali/).length).toBeGreaterThan(0);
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
  const read = await agenda.findByRole("button", { name: "Leggi parola per parola" });
  expect(read.closest("li")).toHaveTextContent("Delibera 60");
  expect(
    agenda.getByRole("button", { name: /Voti individuali e assenze/ }),
  ).toHaveTextContent("15 favorevoli");
  expect(agenda.queryByText("Intervento sintetico")).toBeNull();
  fireEvent.click(read);
  expect(agenda.getByText("Intervento sintetico")).toBeTruthy();
  // Il capitolo 3 è della delibera 60: non passa al terzo punto dell’avviso.
  fireEvent.click(agenda.getByRole("button", { name: /Definizione agevolata dei carichi/ }));
  expect(agenda.queryByRole("button", { name: "Leggi parola per parola" })).toBeNull();
});
