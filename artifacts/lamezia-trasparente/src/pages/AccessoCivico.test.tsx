import axe from "axe-core";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { AccessoCivico } from "./AccessoCivico";

describe("Accesso civico", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/accesso-civico");
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
  });

  it.each(["generator-title", "registro-title", "templates-title"])(
    "keeps the active view accessible at #%s",
    async (anchor) => {
      window.history.replaceState(null, "", "/accesso-civico#" + anchor);
      const { container } = render(<AccessoCivico />);
      container.querySelectorAll("details").forEach((details) => {
        details.open = true;
      });
      const { violations } = await axe.run(container, {
        resultTypes: ["violations"],
        rules: { "color-contrast": { enabled: false } },
      });
      expect(
        violations.filter(
          ({ impact }) => impact === "serious" || impact === "critical",
        ),
      ).toEqual([]);
    },
    15_000,
  );

  it("keeps personal fields in the draft and only adds the summary to the session register", async () => {
    const store = vi.spyOn(Storage.prototype, "setItem");
    render(<AccessoCivico />);
    const type = screen.getByRole("combobox", { name: "Tipo di richiesta" });
    fireEvent.change(screen.getByRole("combobox", { name: "Cosa cerchi?" }), {
      target: { value: "incompleto" },
    });
    expect(type).toHaveValue("integrazione");
    fireEvent.change(screen.getByLabelText("Documento, atto o progetto"), {
      target: { value: "Atto di prova" },
    });
    fireEvent.click(screen.getByText("Ufficio e dati del richiedente"));
    fireEvent.change(screen.getByLabelText("Nome richiedente"), {
      target: { value: "Nominativo riservato" },
    });
    fireEvent.change(screen.getByLabelText("Contatto"), {
      target: { value: "contatto@example.org" },
    });
    const body = screen.getByRole("region", { name: "Testo richiesta" });
    expect(body).toHaveTextContent("Nominativo riservato");
    expect(body).toHaveTextContent("contatto@example.org");
    fireEvent.click(
      screen.getByRole("button", { name: "Aggiungi bozza al registro" }),
    );
    const register = await screen.findByRole("region", {
      name: "Registro di sessione",
    });
    expect(register).toHaveTextContent("Atto di prova");
    expect(register).not.toHaveTextContent("Nominativo riservato");
    expect(register).not.toHaveTextContent("contatto@example.org");
    expect(window.location.hash).toBe("#registro-title");
    expect(store).not.toHaveBeenCalled();
    expect(within(register).getByRole("status")).toHaveTextContent(
      "3 voci su 3",
    );
    fireEvent.click(screen.getByRole("link", { name: "Richiesta" }));
    await screen.findByRole("heading", { name: "Prepara una richiesta" });
    expect(screen.getByLabelText("Documento, atto o progetto")).toHaveValue(
      "Atto di prova",
    );
    expect(screen.getByLabelText("Contatto")).toHaveValue(
      "contatto@example.org",
    );
  });

  it("opens a linked register summary and resets all three filters", () => {
    window.history.replaceState(
      null,
      "",
      "/accesso-civico#rispostometro-title",
    );
    render(<AccessoCivico />);
    expect(
      screen.getByText("Rispostometro civico").closest("details"),
    ).toHaveAttribute("open");
    expect(screen.getByRole("link", { name: "Registro" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(screen.getByLabelText("Stato")).not.toBeVisible();
    fireEvent.click(screen.getByText("Filtri"));
    expect(screen.getByLabelText("Stato")).toBeVisible();
    fireEvent.change(screen.getByLabelText("Stato"), {
      target: { value: "bozza" },
    });
    expect(screen.getByRole("status")).toHaveTextContent("1 voce su 2");
    fireEvent.change(screen.getByLabelText("Tema"), {
      target: { value: "pnrr" },
    });
    fireEvent.change(screen.getByLabelText("Scadenza indicativa"), {
      target: { value: "upcoming" },
    });
    expect(screen.getByText(/Nessuna richiesta corrisponde/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(screen.getByRole("status")).toHaveTextContent("2 voci su 2");
    expect(screen.getByLabelText("Stato")).toHaveFocus();
    expect(screen.getAllByText(/Esempio ·/)).toHaveLength(2);
  });

  it("copies the current draft only on request and keeps generic templates separate", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<AccessoCivico />);
    fireEvent.change(screen.getByLabelText("Documento, atto o progetto"), {
      target: { value: "Riferimento privato" },
    });
    expect(writeText).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Copia richiesta" }));
    expect(writeText).toHaveBeenCalledWith(
      expect.stringContaining("Riferimento privato"),
    );
    fireEvent.click(screen.getByRole("link", { name: "Modelli" }));
    const copy = await screen.findByRole("button", {
      name: "Copia modello per accesso civico semplice",
    });
    fireEvent.click(copy);
    expect(writeText).toHaveBeenCalledTimes(2);
    expect(writeText.mock.calls[1][0]).toContain("accesso civico semplice");
    expect(writeText.mock.calls[1][0]).not.toContain("Riferimento privato");
  });

  it("keeps the existing model deep link and provides all three manual templates", () => {
    window.history.replaceState(
      null,
      "",
      "/accesso-civico#come-funziona-title",
    );
    render(<AccessoCivico />);
    expect(
      screen.getByRole("heading", { name: "Quale modello scegliere?" }),
    ).toHaveFocus();
    expect(
      screen.getAllByRole("button", { name: /Copia modello/ }),
    ).toHaveLength(3);
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Personalizza la richiesta" }),
    ).toHaveAttribute("href", "#generator-title");
  });
});
