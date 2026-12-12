import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { programmaMandato, proposteMandato } from "@/data/programmaMandato";
import { Promessometro } from "./Promessometro";

function visit(suffix = "") {
  window.history.replaceState(null, "", "/promessometro" + suffix);
  render(<Promessometro />);
  return within(screen.getByRole("region", { name: /proposte in \d+ temi/ }));
}
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});
describe("Programma del sindaco", () => {
  it("distinguishes the text of the programme and its subsequent verification", () => {
    const page = visit();
    expect(page.getByRole("status")).toHaveTextContent(
      proposteMandato.length + " proposte",
    );
    expect(screen.queryByText("Modello non conteggiato")).toBeNull();
    expect(
      page.getByRole("link", { name: /Programma originale/ }),
    ).toHaveAttribute("href", programmaMandato.pdf);
    fireEvent.click(page.getByText("Illuminazione pubblica"));
    expect(page.getByText(/Elenco delle strade interessate/)).toBeVisible();
    expect(
      page.getByRole("link", { name: /Pagina 3 · Proposta 3/ }),
    ).toHaveAttribute("href", programmaMandato.pdf + "#page=3");
    expect(
      page.getByRole("link", {
        name: "Link alla proposta Illuminazione pubblica",
      }),
    ).toHaveAttribute("href", "/promessometro?proposta=murone-2025-03-04");
    fireEvent.click(
      page.getByRole("button", { name: /Mostra altre proposte/ }),
    );
    expect(page.getByText("Terme di Caronte e Parco Mitoio")).toBeVisible();
  });
  it("preserves topic and search in the address, including empty results", () => {
    const page = visit();
    fireEvent.click(page.getByRole("button", { name: /Cultura e turismo/ }));
    fireEvent.change(page.getByRole("searchbox"), {
      target: { value: "MITOIO carónte" },
    });
    expect(page.getByRole("status")).toHaveTextContent(
      "1 proposta · Cultura e turismo",
    );
    expect(new URLSearchParams(location.search).get("tema")).toBe(
      "Cultura e turismo",
    );
    expect(page.getByText("Terme di Caronte e Parco Mitoio")).toBeVisible();
    fireEvent.change(page.getByRole("combobox"), {
      target: { value: "Sport" },
    });
    expect(page.getByText(/Nessuna corrispondenza/)).toBeVisible();
    fireEvent.click(page.getByText("Azzera filtri"));
    expect(page.getByRole("searchbox")).toHaveFocus();
    expect(page.getByRole("status")).toHaveTextContent(
      proposteMandato.length + " proposte",
    );
  });
  it("opens a shareable conditional proposal even beyond the first page", () => {
    const p = proposteMandato.find((p) => p.ipotesi)!;
    const page = visit("?proposta=" + p.id);
    expect(page.getByText("Ipotesi")).toBeVisible();
    expect(page.getByText(p.riscontro)).toBeVisible();
    expect(page.getByText("Attuazione da verificare")).toBeVisible();
    fireEvent.click(page.getByText("Tutte le proposte"));
    expect(page.getByRole("status")).toHaveTextContent(
      proposteMandato.length + " proposte",
    );
  });
  it("counts proposals once, with separate sources for discussion, acts and observed outcomes", () => {
    const page = visit("?q=Programmazione+del+Natale");
    const filters = page.getByRole("group", { name: "Filtra per riscontro" });
    for (const name of [/Se ne parla/, /Con atti/, /Con risultati/]) {
      expect(within(filters).getByRole("button", { name })).toHaveTextContent(
        /^1/,
      );
    }
    fireEvent.click(
      within(filters).getByRole("button", { name: /Con risultati/ }),
    );
    expect(new URLSearchParams(location.search).get("riscontro")).toBe(
      "risultato",
    );
    expect(page.getByRole("status")).toHaveTextContent(
      "1 proposta · Con risultati",
    );
    fireEvent.click(page.getByText("Programmazione del Natale"));
    const sources = page.getByRole("list", { name: "Riscontri documentati" });
    expect(within(sources).getAllByRole("listitem")).toHaveLength(3);
    expect(within(sources).getByText("Risultato")).toBeVisible();
    expect(within(sources).getByText("Atto")).toBeVisible();
    expect(within(sources).getByText("Citazione")).toBeVisible();
    fireEvent.click(page.getByRole("button", { name: /Senza riscontri/ }));
    expect(page.getByRole("status")).toHaveTextContent("0 proposte");
    fireEvent.click(page.getByRole("button", { name: /Senza riscontri/ }));
    expect(location.search).not.toContain("riscontro");
    expect(page.getByRole("searchbox")).toHaveValue(
      "Programmazione del Natale",
    );
  });
  it("opens the Albo record and keeps partial results separate from completion", () => {
    const page = visit("?proposta=murone-2025-19-04");
    expect(page.getByRole("link", { name: /Giunta 176/ })).toHaveAttribute(
      "href",
      "/delibere?q=albo-2026-2038",
    );
    expect(
      page.getByText(/Resta da verificare la piena operatività/),
    ).toBeVisible();
    expect(page.queryByText("Completata documentata")).toBeNull();
  });
  it("opens current measures in the public reader", () => {
    const page = visit("?proposta=murone-2025-04-02");
    expect(page.getByRole("link", { name: /Determina 1341/ })).toHaveAttribute(
      "href",
      "/albo/?atto=albo-2026-2727",
    );
  });
  it("does not turn a planning reference into an implementing act", () => {
    const page = visit("?q=Videosorveglianza&riscontro=citazione");
    fireEvent.click(page.getByText("Videosorveglianza nelle zone sensibili"));
    expect(
      page.getByRole("link", { name: /Schema DUP 2026–2028 · p. 134/ }),
    ).toHaveAttribute("href", expect.stringContaining("#page=134"));
    fireEvent.click(page.getByRole("button", { name: /Con atti/ }));
    expect(page.getByRole("status")).toHaveTextContent("0 proposte");
  });
});
