import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { useState } from "react";
import axe from "axe-core";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ChiGoverna from "./ChiGoverna";

function Panel() {
  const [query, setQuery] = useState("");
  return <ChiGoverna query={query} setQuery={setQuery} />;
}

const click = (name: RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));

describe("Chi governa", () => {
  it("finds the school delegation, its municipal source and all the other assignments, then restores the selected view", async () => {
    const { container } = render(<Panel />);
    expect(container.querySelectorAll(".cg-seats circle")).toHaveLength(24);
    click(/Appartenenze 2026/);
    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "scuola" } });
    expect(
      screen.queryByRole("heading", { name: "Il Consiglio comunale" }),
    ).toBeNull();
    expect(
      screen.getByRole("heading", { name: "Pubblica istruzione" }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Scheda del Comune" }),
    ).toHaveAttribute(
      "href",
      "https://comune.lamezia-terme.cz.it/it/persone/spinelli-annalisa",
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(8);
    click(/Annalisa Spinelli/);
    expect(
      within(screen.getByRole("dialog")).getAllByRole("listitem"),
    ).toHaveLength(9);
    click(/Chiudi/);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    click(/Torna al Consiglio/);
    expect(input).toHaveValue("");
    expect(
      screen.getByRole("button", { name: "Appartenenze 2026" }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelectorAll(".cg-parties button")).toHaveLength(10);
    expect(screen.getByText(/Ricostruzione da comunicati/)).toBeVisible();
    expect(
      (
        await axe.run(container, {
          rules: {
            "color-contrast": { enabled: false },
            region: { enabled: false },
          },
        })
      ).violations,
    ).toEqual([]);
  });
  it("lets a reader choose a topic without knowing its official wording", async () => {
    render(<Panel />);
    const q = screen.getByRole("searchbox");
    fireEvent.change(q, { target: { value: "inesistente" } });
    expect(screen.getByText("Nessuna delega trovata")).toBeVisible();
    click(/Sfoglia tutte le deleghe/);
    const dialog = screen.getByRole("dialog");
    expect(dialog.querySelectorAll(".cg-topic")).toHaveLength(37);
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Mobilità urbana" }),
    );
    expect(
      await screen.findByRole("button", { name: /Rachele Vanessa Gatto/ }),
    ).toBeVisible();
    click(/Cancella la ricerca/);
    expect(q).toHaveFocus();
    expect(
      screen.getByRole("heading", { name: "Il Consiglio comunale" }),
    ).toBeVisible();
  });
  it("keeps the active council in the grid but inert when a search has no matches", () => {
    const folder = dirname(fileURLToPath(import.meta.url));
    const styles = readFileSync(join(folder, "chiGoverna.css"), "utf8");
    const { container } = render(
      <>
        <style>{styles}</style>
        <Panel />
      </>,
    );
    const input = screen.getByRole("searchbox");
    const council = container.querySelector<HTMLElement>(".cg-council")!;
    for (const tab of [/Elezioni 2025/, /Appartenenze 2026/]) {
      click(tab);
      fireEvent.change(input, { target: { value: "inesistente" } });
      expect(screen.getByText("Nessuna delega trovata")).toBeVisible();
      expect(council).toHaveAttribute("inert");
      expect(getComputedStyle(council).visibility).toBe("hidden");
      expect(getComputedStyle(council).display).not.toBe("none");
      click(/Cancella la ricerca/);
      expect(council).not.toHaveAttribute("inert");
      expect(screen.getByRole("button", { name: tab })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    }
  });

  it("navigates from seats to a member and back in a single dialog", () => {
    render(<Panel />);
    click(/Mario Murone/);
    expect(screen.getByRole("dialog").querySelectorAll(".cg-row")).toHaveLength(
      15,
    );
    click(/Antonio Mastroianni/);
    const sheet = within(screen.getByRole("dialog"));
    expect(sheet.getByText("Lega Salvini Calabria")).toBeVisible();
    expect(sheet.getByText(/Forza Italia · 28 dicembre/)).toBeVisible();
    click(/Indietro/);
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Mario Murone");
    click(/Fonti/i);
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Dati e fonti");
    expect(screen.getByText(/gruppi consiliari formali/)).toBeVisible();
  });
});
