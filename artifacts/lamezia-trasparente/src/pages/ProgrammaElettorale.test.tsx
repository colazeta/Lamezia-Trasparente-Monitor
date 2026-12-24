import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { lineeMandato, ripreseLinee } from "@/data/programmaLinee";
import { programmaMandato, proposteMandato } from "@/data/programmaMandato";
import { REGISTRO_ALBO, riscontriMandato } from "@/data/programmaRiscontri";
import { Promessometro } from "./Promessometro";

const tutte = proposteMandato.length + " proposte";
const conPasso = (stage: string) =>
  new Set(
    riscontriMandato
      .filter((r) => r.evidenceStage === stage)
      .map((r) => r.promiseId),
  ).size;

function visit(suffix = "") {
  window.history.replaceState(null, "", "/promessometro" + suffix);
  render(<Promessometro />);
}
const filtri = () =>
  within(screen.getByRole("group", { name: "Filtra per riscontro" }));
const temi = () =>
  within(screen.getByRole("group", { name: "Temi del programma" }));
const documenti = () =>
  within(screen.getByRole("list", { name: "Documenti in ordine di data" }));

afterEach(() => {
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

describe("Programma del sindaco", () => {
  it("shows one lamp per proposal, grouped by theme, and links the source documents", () => {
    visit();
    expect(
      screen.getByRole("heading", { level: 1, name: "Programma del sindaco" }),
    ).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent(tutte);
    expect(screen.queryByText("Modello non conteggiato")).toBeNull();
    const luci = [...document.querySelectorAll("[data-id]")].map((el) =>
      el.getAttribute("data-id"),
    );
    expect(luci).toHaveLength(proposteMandato.length);
    expect(new Set(luci)).toEqual(new Set(proposteMandato.map((p) => p.id)));
    expect(temi().getAllByRole("button")).toHaveLength(
      new Set(proposteMandato.map((p) => p.tema)).size,
    );
    expect(
      screen.getByRole("link", { name: /Programma elettorale · PDF/ }),
    ).toHaveAttribute("href", programmaMandato.pdf);
    expect(
      screen.getByRole("link", { name: /Linee di mandato · PDF/ }),
    ).toHaveAttribute("href", lineeMandato.pdf);
    expect(
      screen.getByText(/Una luce spenta non è una promessa mancata/),
    ).toBeVisible();
  });

  it("opens the proposal in the list with its programme page and a shareable link", () => {
    visit("?q=Illuminazione+pubblica&tema=Sicurezza+e+legalit%C3%A0");
    const titolo = screen.getByText("Illuminazione pubblica");
    fireEvent.click(titolo);
    const scheda = within(titolo.closest("details")!);
    expect(scheda.getByText(/Elenco delle strade interessate/)).toBeVisible();
    expect(
      scheda.getByRole("link", { name: /Pagina 3 · Proposta 3/ }),
    ).toHaveAttribute("href", programmaMandato.pdf + "#page=3");
    expect(
      scheda.getByRole("link", {
        name: "Link alla proposta Illuminazione pubblica",
      }),
    ).toHaveAttribute("href", "/promessometro?proposta=murone-2025-03-04");
  });

  it("loads the rest of the list on request", () => {
    visit();
    const prima = document.querySelectorAll(".pl-item").length;
    expect(prima).toBeLessThan(proposteMandato.length);
    fireEvent.click(
      screen.getByRole("button", { name: /Mostra altre proposte/ }),
    );
    expect(document.querySelectorAll(".pl-item").length).toBeGreaterThan(prima);
  });

  it("preserves theme and search in the address, including empty results", () => {
    visit();
    const tema = temi().getByRole("button", { name: /^Cultura e turismo/ });
    fireEvent.click(tema);
    expect(tema).toHaveAttribute("aria-pressed", "true");
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "MITOIO carónte" },
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "1 proposta · Cultura e turismo",
    );
    expect(new URLSearchParams(location.search).get("tema")).toBe(
      "Cultura e turismo",
    );
    expect(screen.getByText("Terme di Caronte e Parco Mitoio")).toBeVisible();
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "Sport" },
    });
    expect(screen.getByText(/Nessuna corrispondenza/)).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(screen.getByRole("searchbox")).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent(tutte);
  });

  it("selects the theme on touch and opens the single proposal with a mouse", () => {
    visit();
    const luce = document.querySelector('[data-id="murone-2025-20-09"]')!;
    fireEvent.click(luce);
    expect(new URLSearchParams(location.search).get("tema")).toBe(
      "Salute e animali",
    );
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: true,
    } as MediaQueryList);
    fireEvent.click(document.querySelector('[data-id="murone-2025-20-09"]')!);
    expect(location.search).toBe("?proposta=murone-2025-20-09");
    expect(screen.getByText("Cimitero per animali da compagnia")).toBeVisible();
  });

  it("opens a shareable conditional proposal even beyond the first page", () => {
    const p = proposteMandato.find((p) => p.ipotesi)!;
    visit("?proposta=" + p.id);
    expect(document.title).toContain(p.titolo);
    expect(screen.getByText("Ipotesi")).toBeVisible();
    expect(screen.getByText(p.riscontro)).toBeVisible();
    expect(
      documenti().getByRole("link", { name: /Linee programmatiche/ }),
    ).toHaveAttribute(
      "href",
      `${lineeMandato.pdf}#page=${ripreseLinee.get(p.id)!.pagina}`,
    );
    fireEvent.click(screen.getByRole("link", { name: "Tutte le proposte" }));
    expect(screen.getByRole("status")).toHaveTextContent(tutte);
  });

  it("counts each proposal once per step and dims the lamps outside the filter", () => {
    visit();
    for (const [name, quante] of [
      [/Con risultati/, conPasso("risultato")],
      [/Con atti/, conPasso("atto")],
      [/Se ne parla/, conPasso("citazione")],
      [/Nelle linee di mandato/, ripreseLinee.size],
    ] as const)
      expect(filtri().getByRole("button", { name })).toHaveTextContent(
        new RegExp("^" + quante + "\\D"),
      );
    fireEvent.click(filtri().getByRole("button", { name: /Con risultati/ }));
    expect(new URLSearchParams(location.search).get("riscontro")).toBe(
      "risultato",
    );
    expect(document.querySelectorAll('[data-off="false"]')).toHaveLength(
      conPasso("risultato"),
    );
  });

  it("keeps discussion, acts and observed outcomes in one dated path", () => {
    visit("?q=Programmazione+del+Natale");
    for (const name of [/Con risultati/, /Con atti/, /Se ne parla/])
      expect(filtri().getByRole("button", { name })).toHaveTextContent(/^1\D/);
    fireEvent.click(screen.getByText("Programmazione del Natale"));
    const passi = documenti().getAllByRole("listitem");
    expect(passi.map((li) => li.getAttribute("data-passo"))).toEqual([
      "nessuno",
      "linee",
      "citazione",
      "risultato",
      "atto",
    ]);
    const date = passi.map((li) =>
      li.querySelector("time")!.getAttribute("datetime"),
    );
    expect(date).toEqual([...date].sort());
    const senza = filtri().getByRole("button", { name: /Senza riscontri/ });
    fireEvent.click(senza);
    expect(screen.getByRole("status")).toHaveTextContent("0 proposte");
    fireEvent.click(senza);
    expect(location.search).not.toContain("riscontro");
    expect(screen.getByRole("searchbox")).toHaveValue(
      "Programmazione del Natale",
    );
  });

  it("keeps partial results separate from completion", () => {
    visit("?proposta=murone-2025-19-04");
    expect(
      documenti().getByRole("link", { name: /Giunta 176/ }),
    ).toHaveAttribute("href", "/delibere?q=albo-2026-2038");
    expect(
      screen.getByText(/Resta da verificare la piena operatività/),
    ).toBeVisible();
    expect(
      screen.getByText(/L’attuazione completa è da verificare/),
    ).toBeVisible();
  });

  it("opens a current act in the public reader", () => {
    visit("?proposta=murone-2025-04-02");
    expect(
      documenti().getByRole("link", { name: /Determina 1341/ }),
    ).toHaveAttribute("href", "/albo/?atto=albo-2026-2727");
  });

  it("sends an expired act to the official register, never to its attachment", () => {
    const atto = riscontriMandato.find((r) => r.fuoriAlbo)!;
    visit("?proposta=" + atto.promiseId);
    const link = documenti()
      .getAllByRole("link")
      .find((a) => a.textContent === atto.title)!;
    expect(link).toHaveAttribute("href", REGISTRO_ALBO);
    expect(screen.getAllByText(/Affissione conclusa/).length).toBeGreaterThan(
      0,
    );
  });

  it("opens a contract through its CIG", () => {
    const contratto = riscontriMandato.find((r) => r.actType === "contratto")!;
    visit("?proposta=" + contratto.promiseId);
    expect(
      documenti()
        .getAllByRole("link")
        .find((a) => a.textContent === contratto.title),
    ).toHaveAttribute("href", "/contratti?q=" + contratto.internalId);
  });
});
