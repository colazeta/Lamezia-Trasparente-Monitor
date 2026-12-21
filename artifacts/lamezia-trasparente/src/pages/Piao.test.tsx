import { afterEach, beforeEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Piao } from "./Piao";

beforeEach(() => window.history.replaceState(null, "", "/piao"));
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
