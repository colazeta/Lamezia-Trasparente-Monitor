import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { findCouncilSessionV0ReviewedRecord } from "@/data/councilSessionV0Reviewed";
import {
  agendaRows,
  interventionsBy,
  interventionsOf,
  sessionInterventions,
  speakers,
  voicesOf,
} from "@/data/sessionInterventions";
import { decisions } from "@/data/sessionVotes";
import { getStaticOfficial } from "@/lib/institutionalStaticData";
import { CouncilSessionV0Detail } from "./CouncilSessionV0Card";
import { SessionInterventions } from "./SessionInterventions";

const october = "albo-2026-3221-consiglio-comunale-2026-10-09";
const december = "albo-2026-297027-consiglio-comunale-2026-12-28";
const record = (session: string) => findCouncilSessionV0ReviewedRecord(session)!;

function show(session = october, address = "/") {
  window.history.replaceState(null, "", address);
  const view = render(<CouncilSessionV0Detail session={record(session)} />);
  return { ...view, talk: within(screen.getByRole("region", { name: "Interventi" })) };
}
beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ status: 503 }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

it("usa solo fonti già revisionate, frasi brevi e nessun virgolettato", () => {
  for (const { session, topics, roles } of sessionInterventions) {
    const articles = new Set(record(session).contextResearch.articles.map((a) => a.url));
    for (const { title, contributions, note, more, sources } of topics) {
      expect(sources.length, title).toBeGreaterThan(0);
      for (const url of sources) expect(articles, title).toContain(url);
      // La sintesi resta breve. Il dettaglio può essere lungo il doppio, mai senza la sintesi.
      const read = (text: string | undefined, max: number) => {
        if (!text) return;
        expect(text.split(/\s+/).length, text).toBeLessThanOrEqual(max);
        expect(text).not.toMatch(/[«»"“”]|\d{1,2}:\d{2}/);
      };
      read(note, 20);
      read(more, 40);
      for (const c of contributions) {
        read(c.text, 20);
        read(c.more, 40);
        if (c.more) expect(c.text, c.more).toBeTruthy();
      }
      for (const who of contributions.flatMap((c) => c.who))
        // Il ruolo è quello di allora. Un gruppo o un ufficio si spiega da solo.
        if (/ /.test(speakers[who]) && !/^Gruppo|comunale$/.test(speakers[who]))
          expect(roles[who], `${session} ${who}`).toBeTruthy();
    }
  }
});

it("tiene ogni punto dell’avviso una volta sola, con il titolo ufficiale", () => {
  for (const data of sessionInterventions) {
    const agenda = record(data.session).agenda.value!;
    const rows = agendaRows(data, agenda);
    const official = rows.flatMap((r) => r.official);
    expect([...official].sort(([a], [b]) => a - b)).toEqual(agenda.map((t, i) => [i + 1, t]));
    // Nessun tema perde il suo punto.
    expect(rows.filter((r) => r.topic)).toHaveLength(data.topics.length);
  }
  // Un avviso cambiato non sposta un intervento su un altro punto.
  const data = interventionsOf(october)!;
  const moved = [...record(october).agenda.value!];
  [moved[7], moved[8]] = [moved[8], moved[7]];
  const rows = agendaRows(data, moved);
  expect(rows.find((r) => r.key === "8")!.topic).toBeUndefined();
  expect(rows.find((r) => r.key === "9")!.topic).toBeUndefined();
});

it("legge il dibattito per punto, senza minuti, con l’esito e le fonti", async () => {
  const { talk, container } = show();
  expect(talk.getByText(/Una posizione in aula non è un voto/)).toBeTruthy();
  const row = talk.getByRole("button", { name: /Rione Timpone/ });
  expect(row).toHaveTextContent("Punto 9");
  expect(row).toHaveTextContent("Mozione respinta");
  expect(row).toHaveTextContent("Gruppo Futuro Nazionale, Mario Murone, Massimo Cristiano e altri 5");
  fireEvent.click(row);
  const open = within(row.closest("li")!);
  expect(open.getByText(/riqualificazione e messa in sicurezza del Rione Timpone/)).toBeTruthy();
  expect(open.getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual([
    "Gruppo Futuro Nazionale Mozione",
    "Mario Murone Risposta del sindaco",
    "Massimo Cristiano Replica",
    "Lidia Vescio Critica alla mozione",
    "Fabrizio Muraca Proposta",
    "Carmelina Isa Muraca Intervento",
    "Mario Murone Conclusione del sindaco",
  ]);
  expect(open.getByText("Sono intervenuti anche Giancarlo Nicotera e Antonio Lorena.")).toBeTruthy();
  expect(open.getByText("5 favorevoli · 13 contrari · 6 astenuti")).toBeTruthy();
  expect(open.getByRole("link", { name: "il Lametino" })).toBeTruthy();
  // La sintesi si allunga sul posto e torna com’era.
  expect(open.queryByText(/colonia felina/)).toBeNull();
  fireEvent.click(open.getByRole("button", { name: "Nel dettaglio" }));
  expect(open.getByText(/colonia felina/)).toBeTruthy();
  expect(open.getByText(/Chiede la pulizia del torrente/)).toBeTruthy();
  fireEvent.click(open.getByRole("button", { name: "Sintesi" }));
  expect(open.queryByText(/colonia felina/)).toBeNull();
  expect(row.closest("section")!.textContent).not.toMatch(/\d{1,2}:\d{2}/);
  // La nota dice che l’atto è uscito, non com’è andato il voto.
  fireEvent.click(talk.getByRole("button", { name: /Quattro debiti/ }));
  // Due articoli dello stesso giornale si distinguono dal giorno.
  expect(talk.getByRole("link", { name: "il Lametino, 9 ottobre" })).toBeTruthy();
  expect(talk.getByRole("link", { name: "il Lametino, 12 ottobre" })).toBeTruthy();
  expect(talk.getAllByRole("link", { name: /Delibera 8\d, nota di pubblicazione/ })).toHaveLength(4);
  fireEvent.click(row);
  expect(window.location.search).toBe("?punto=9");
  expect(
    (await axe.run(container.querySelector("#ordine-del-giorno")!, {
      rules: { "color-contrast": { enabled: false } },
    })).violations.map((v) => v.id),
  ).toEqual([]);
  // Una persona alla volta prende il posto del punto nell’indirizzo.
  fireEvent.click(row);
  expect(window.location.search).toBe("");
});

it("raccoglie le stesse frasi per persona e riporta al punto", async () => {
  const { talk } = show(october, "/convocazioni/x?voce=massimo-cristiano#ordine-del-giorno");
  expect(talk.getByRole("button", { name: "Per persona" })).toHaveAttribute("aria-pressed", "true");
  const person = talk.getByRole("button", { name: /^Massimo Cristiano/ });
  expect(person).toHaveAttribute("aria-expanded", "true");
  expect(person).toHaveTextContent("6 temi");
  const open = within(person.closest("li")!);
  expect(open.getByText("Punto 9 · Mozione respinta")).toBeTruthy();
  expect(open.getByRole("link", { name: /Massimo Cristiano/ })).toHaveAttribute(
    "href",
    "/amministratori/massimo-cristiano",
  );
  fireEvent.click(open.getByRole("button", { name: /Le condizioni di Caronte/ }));
  const row = talk.getByRole("button", { name: /Le condizioni di Caronte/ });
  expect(row).toHaveAttribute("aria-expanded", "true");
  await waitFor(() => expect(document.activeElement).toBe(row));
  expect(window.location.search).toBe("?punto=19");
  // Cambiando vista l’indirizzo segue ciò che si legge.
  fireEvent.click(talk.getByRole("button", { name: "Per persona" }));
  expect(window.location.search).toBe("?voce=massimo-cristiano");
  fireEvent.click(talk.getByRole("button", { name: "Per punto" }));
  expect(window.location.search).toBe("?punto=19");
});

it("elenca le persone in ordine alfabetico, mai per numero di interventi", () => {
  const rows = agendaRows(interventionsOf(december)!, record(december).agenda.value!);
  const voices = voicesOf(rows);
  expect(voices.slice(0, 4).map((v) => speakers[v.who])).toEqual([
    "Massimo Cristiano",
    "Rachele Gatto",
    "Doris Lo Moro",
    "Antonio Lorena",
  ]);
  expect(voices.at(-1)!.who).toBe("dirigente");
});

it("mette l’appello della delibera al posto dell’esito di stampa", () => {
  const data = interventionsOf(december)!;
  const act = { ...decisions[0], proposal: 2791 };
  render(
    <SessionInterventions
      session={record(december)}
      data={data}
      // La 279 non è la 2791: il numero si confronta intero.
      voted={[{ ...decisions[1], proposal: 279 }, act]}
    />,
  );
  const row = screen.getByRole("button", { name: /Addizionale Irpef/ });
  const open = within(row.closest("li")!);
  expect(row).toHaveAttribute("aria-expanded", "true");
  expect(open.getAllByRole("button", { name: /Voti individuali e assenze/ })).toHaveLength(1);
  expect(open.queryByText("14 favorevoli · 7 contrari · 1 astenuto")).toBeNull();
});

it("porta ogni persona alla sua scheda e la scheda al punto", () => {
  for (const slug of ["mario-murone", "annalisa-spinelli", "gennaro-gianturco", "maria-nardo"])
    expect(getStaticOfficial(slug)?.name).toBe(speakers[slug as keyof typeof speakers]);
  const [last] = interventionsBy("maria-lucia-raso");
  expect(last.href).toBe(`/convocazioni/${december}?punto=5#ordine-del-giorno`);
  expect(interventionsBy("davide-mastroianni")).toEqual([]);
});
