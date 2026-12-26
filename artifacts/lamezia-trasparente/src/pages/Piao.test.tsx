import { afterEach, beforeEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Piao } from "./Piao";

beforeEach(() => window.history.replaceState(null, "", "/piao?vista=presidi"));
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

it("apre il controllo antiriciclaggio e rimanda al foglio ufficiale", () => {
  render(<Piao />);
  fireEvent.click(screen.getByRole("button", { name: "Leggi la misura" }));
  expect(window.location.search).toContain("scheda=MS10");
  expect(
    screen.getByRole("link", { name: /misura n. 10/ }).getAttribute("href"),
  ).toContain("Assessment_misure_specifiche.xlsx");
  expect(screen.getByText(/Il denominatore non è esplicitato/)).toBeTruthy();
});

it("trova la misura dal codice del DUP e conta il risultato al singolare", () => {
  render(<Piao />);
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "OOP_0103" },
  });
  expect(screen.getByText("1 risultato in tutti i gruppi")).toBeTruthy();
  expect(screen.getByRole("button", { name: /MS10/ })).toBeTruthy();
});

it("mantiene il collegamento alla singola scheda e permette una ricerca trasversale", () => {
  window.history.replaceState(null, "", "/piao?scheda=D1");
  render(<Piao />);
  expect(screen.getByText(/decreto sindacale n. 15/)).toBeTruthy();
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "frazionamento" },
  });
  fireEvent.click(
    screen.getByRole("button", { name: /Motivazione rafforzata/ }),
  );
  expect(
    screen
      .getByRole("link", { name: "Apri il presidio APP-05" })
      .getAttribute("href"),
  ).toBe("/presidi?scheda=APP-05");
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "nessunriscontro" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Cancella la ricerca" }));
  expect(screen.getAllByRole("article")).toHaveLength(12);
});

it("apre il settore selezionato e consente di consultare il dettaglio anche con la tastiera", () => {
  render(<Piao />);
  const arc = screen.getByRole("link", {
    name: /D4 · Valutazione delle anomalie/,
  });
  expect(arc.getAttribute("href")).toBe("/piao?scheda=D4");
  fireEvent.focus(arc);
  fireEvent.click(arc);
  expect(window.location.search).toBe("?scheda=D4");
  expect(document.activeElement?.id).toBe("voce-D4");
  expect(document.getElementById("testo-D4")).toBeTruthy();
});
it("filtra per riscontro, mantiene il filtro sul dettaglio e lo rimuove al cambio di gruppo", () => {
  render(<Piao />);
  fireEvent.click(screen.getByRole("button", { name: "4 da verificare" }));
  expect(
    screen.getAllByRole("article").map((a) => a.querySelector("button")?.id),
  ).toEqual(["voce-D1", "voce-D2", "voce-D3", "voce-D6"]);
  fireEvent.click(
    screen.getByRole("button", { name: /Banche dati e software/ }),
  );
  expect(window.location.search).toContain("stato=verifica");
  expect(screen.getAllByRole("article")).toHaveLength(4);
  fireEvent.click(screen.getByRole("button", { name: /Rimuovi filtro/ }));
  expect(screen.getAllByRole("article")).toHaveLength(7);
  fireEvent.click(screen.getByRole("button", { name: "1 programmato" }));
  expect(screen.getAllByRole("article")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: /Misure specifiche/ }));
  expect(window.location.search).not.toContain("stato");
  expect(screen.getAllByRole("article")).toHaveLength(12);
});

it("collega calendario e tabelle alle misure, senza perdere la fonte", () => {
  render(<Piao />);
  fireEvent.click(screen.getByText("Scadenze delle misure specifiche"));
  fireEvent.click(screen.getByRole("button", { name: /MS12 Modelli/ }));
  expect(document.activeElement?.id).toBe("voce-MS12");
  fireEvent.click(screen.getByText("Processi e rischi per area"));
  expect(
    screen.getByRole("table", { name: "Aree con righe da verificare" }),
  ).toBeTruthy();
  fireEvent.click(
    screen.getByRole("button", { name: /MS3 · La nuova mappatura/ }),
  );
  expect(document.activeElement?.id).toBe("voce-MS3");
  fireEvent.click(screen.getByRole("button", { name: "Leggi la misura" }));
  expect(
    screen
      .getByRole("link", { name: /Schema DUP · OOP_0103/ })
      .getAttribute("href"),
  ).toMatch(/#page=124$/);
  expect(
    screen
      .getByRole("link", { name: /All. 1 · Performance · pp. 6–7/ })
      .getAttribute("href"),
  ).toMatch(/#page=6$/);
});

it("apre la lettura critica e mantiene separato il registro", () => {
  window.history.replaceState(null, "", "/piao");
  render(<Piao />);
  expect(screen.getAllByRole("article")).toHaveLength(12);
  expect(screen.getByText("Somma dei subtotali")).toBeTruthy();
  fireEvent.click(
    screen.getByRole("button", { name: /Limiti degli indicatori/ }),
  );
  expect(screen.getAllByRole("article")).toHaveLength(5);
  fireEvent.click(
    screen.getByRole("button", { name: /Che cosa copre il 100%/ }),
  );
  expect(window.location.search).toContain("rilievo=antiriciclaggio");
  fireEvent.click(screen.getByRole("link", { name: "Apri la scheda MS10" }));
  expect(window.location.search).toBe("?scheda=MS10");
  expect(document.getElementById("testo-MS10")).toBeTruthy();
  fireEvent.click(screen.getByRole("link", { name: "Lettura critica" }));
  expect(screen.getAllByRole("article")).toHaveLength(12);
});

it("apre direttamente la discordanza anche con un filtro incompatibile", () => {
  window.history.replaceState(
    null,
    "",
    "/piao?tipo=indicatori&rilievo=revisori",
  );
  render(<Piao />);
  expect(document.activeElement?.id).toBe("titolo-revisori");
  expect(
    screen
      .getByRole("link", { name: /PIAO aggiornato · p. 97/ })
      .getAttribute("href"),
  ).toMatch(/#page=97$/);
});
