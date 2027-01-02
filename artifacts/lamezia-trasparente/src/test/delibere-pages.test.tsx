import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const source = vi.hoisted(() => ({ unavailable: false }));

vi.mock("@/hooks/useCanonicalCivicSnapshot", async () => {
  const snapshot = (
    await import("../../../../data/public/canonical/civic-snapshot.json")
  ).default;
  return {
    useCanonicalCivicSnapshot: () => ({
      snapshot,
      unavailable: source.unavailable,
    }),
  };
});

import {
  DELIBERE_ARCHIVE_ITEMS,
  DELIBERE_ARCHIVE_SUMMARY,
} from "@/data/delibereArchive";
import { delibereRecenti } from "@/data/delibereRecenti";
import { findPublication } from "@/lib/alboRegister";
import {
  deliberaDay,
  deliberaHref,
  mergeDelibere,
  NO_SUBJECT,
  type DeliberaListItem,
} from "@/lib/delibereView";
import { DeliberaDetail } from "@/pages/DeliberaDetail";
import { Delibere } from "@/pages/Delibere";

const ALL = mergeDelibere(DELIBERE_ARCHIVE_ITEMS, [], delibereRecenti);
const visit = (path: string) => window.history.replaceState({}, "", path);
const cards = () => screen.queryAllByTestId("delibera-card");
const hrefs = (nodes: HTMLElement[]) =>
  nodes.map((node) => within(node).getByRole("link").getAttribute("href"));
const status = () => screen.getByRole("status");
const query = () => Object.fromEntries(new URLSearchParams(location.search));

beforeEach(() => {
  source.unavailable = false;
  visit("/delibere");
});

describe("/delibere", () => {
  it("mostra le decisioni in ordine in un solo registro dopo i controlli", () => {
    render(<Delibere />);
    const box = screen.getByRole("searchbox", {
      name: "Cerca tra le delibere",
    });
    expect(
      box.compareDocumentPosition(cards()[0]) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(hrefs(cards())).toEqual(ALL.slice(0, 30).map(deliberaHref));
    expect(new Set(hrefs(cards())).size).toBe(cards().length);
    expect(status()).toHaveTextContent(`${ALL.length} delibere`);
    fireEvent.click(screen.getByRole("button", { name: "Consiglio" }));
    expect(hrefs(cards())).toEqual(
      ALL.filter((row) => row.organ === "consiglio")
        .slice(0, 30)
        .map(deliberaHref),
    );
  });

  it("mostra subito i risultati a chi arriva con un filtro", () => {
    visit("/delibere?tema=bilancio_tributi");
    render(<Delibere />);
    expect(
      screen.queryByRole("region", { name: "Le ultime" }),
    ).not.toBeInTheDocument();
    const expected = ALL.filter((item) => item.themeId === "bilancio_tributi");
    expect(status()).toHaveTextContent(
      `${expected.length} delibere: Bilancio, tributi e partecipate`,
    );
    expect(hrefs(cards())).toEqual(expected.slice(0, 30).map(deliberaHref));
  });

  it("applica la ricerca anche alle prime righe", () => {
    render(<Delibere />);
    fireEvent.change(
      screen.getByRole("searchbox", { name: "Cerca tra le delibere" }),
      { target: { value: "canile " } },
    );
    // Lo spazio resta, così si può scrivere una seconda parola.
    expect(screen.getByRole("searchbox")).toHaveValue("canile ");
    expect(hrefs(cards())).toContain("/delibere/albo-2026-4287");
    expect(hrefs(cards())).not.toContain("/delibere/albo-2026-4290");
    fireEvent.click(screen.getByRole("button", { name: "Giunta" }));
    expect(query()).toEqual({ q: "canile", organo: "giunta" });
    fireEvent.click(screen.getByRole("button", { name: "Azzera" }));
    expect(location.search).toBe("");
  });

  it("tiene insieme fonte, periodo, data e PDF nell’indirizzo", () => {
    render(<Delibere />);
    fireEvent.change(screen.getByLabelText("Fonte"), {
      target: { value: "citazioni" },
    });
    const cited = ALL.filter((item) => item.origin === "citation");
    expect(status()).toHaveTextContent(
      `${cited.length} delibere: Citate in altri atti`,
    );
    fireEvent.change(screen.getByLabelText("Periodo"), {
      target: { value: "2026-11" },
    });
    expect(query()).toEqual({
      fonte: "citazioni",
      dal: "2026-11-01",
      al: "2026-11-30",
    });
    fireEvent.click(screen.getByRole("button", { name: "Azzera" }));
    fireEvent.click(screen.getByLabelText("Solo con il PDF"));
    expect(query()).toEqual({ pdf: "1" });
    expect(status()).toHaveTextContent(
      `${DELIBERE_ARCHIVE_SUMMARY.counts.archived_documents} delibere`,
    );
  });

  it("distingue la data dell’atto da quella di pubblicazione", () => {
    visit("/delibere?data=pubblicazione");
    render(<Delibere />);
    const undated = ALL.filter((item) => !item.actDate);
    expect(undated.length).toBeGreaterThan(0);
    expect(cards()).toHaveLength(Math.min(30, undated.length));
    for (const card of cards())
      expect(card).toHaveTextContent("data di pubblicazione");
  });

  it("mostra altre delibere e poi finisce", () => {
    render(<Delibere />);
    for (let i = 0; i < 20; i += 1) {
      const more = screen.queryByRole("button", {
        name: "Mostra altre delibere",
      });
      if (!more) break;
      fireEvent.click(more);
    }
    expect(cards()).toHaveLength(ALL.length);
  });

  it("legge l’archivio salvato anche senza rete e dice quando non trova", () => {
    source.unavailable = true;
    const page = render(<Delibere />);
    expect(cards().length).toBeGreaterThan(0);
    page.unmount();
    visit("/delibere?q=nessun-risultato-possibile");
    render(<Delibere />);
    expect(status()).toHaveTextContent("0 delibere");
    expect(
      screen.getByText(/Nessuna delibera con questi filtri/),
    ).toBeInTheDocument();
  });

  it("dichiara che cosa manca e rimanda ai due portali del Comune", () => {
    render(<Delibere />);
    const method = screen
      .getByText("Che cosa c’è e che cosa manca")
      .closest("details")!;
    expect(method).toHaveTextContent(`Abbiamo ${ALL.length} delibere`);
    expect(method).toHaveTextContent(/Tra fine agosto e novembre 2026/);
    expect(
      within(method).getByRole("link", {
        name: "Albo ufficiale",
        hidden: true,
      }),
    ).toHaveAttribute("href", expect.stringContaining("papca-ap"));
    expect(
      within(method).getByRole("link", {
        name: /sul sito del Comune/,
        hidden: true,
      }),
    ).toHaveAttribute(
      "href",
      "https://www.comune.lamezia-terme.cz.it/it/page/amministrazione-trasparente",
    );
    for (const limit of DELIBERE_ARCHIVE_SUMMARY.known_limits)
      expect(method).toHaveTextContent(limit);
  });
});

describe("/delibere/:id", () => {
  const open = (item: DeliberaListItem) => {
    visit(deliberaHref(item));
    return render(<DeliberaDetail />);
  };
  const by = (id: string) => ALL.find((item) => item.publicId === id)!;
  const heading = () => screen.getByRole("heading", { level: 1 });

  it("apre una schermata per ogni delibera", () => {
    for (const item of ALL) {
      const page = open(item);
      expect(heading()).not.toHaveTextContent("Delibera non trovata");
      expect(heading()).not.toHaveTextContent(NO_SUBJECT);
      page.unmount();
    }
  }, 60000);

  it("racconta l’atto e lo collega all’Albo e al tema", () => {
    const item = by("albo-2026-4287");
    open(item);
    expect(heading()).toHaveTextContent(/^Canile comunale$/);
    expect(screen.getByText(/La Giunta ha scelto/)).toHaveTextContent(
      "Lamezia Multiservizi",
    );
    const toggle = screen.getByText("Dati dell’atto");
    expect(toggle.closest("details")).not.toHaveAttribute("open");
    fireEvent.click(toggle);
    expect(toggle.closest("details")).toHaveAttribute("open");
    expect(
      screen.getByRole("link", { name: /Atlante civico/ }),
    ).toHaveAttribute("href", "/temi?rif=delibera%3Aalbo-2026-4287");
    expect(heading().closest("header")).toHaveTextContent(
      "Delibera di Giunta n. 327",
    );
    expect(
      screen.getByText("Data dell’atto").nextElementSibling,
    ).toHaveTextContent("24 dicembre 2026");
    expect(
      screen.getByRole("link", { name: /La pubblicazione all’Albo/ }),
    ).toHaveAttribute("href", "/albo/albo-2026-4287");
    expect(
      screen.getByRole("link", { name: item.themeLabel! }),
    ).toHaveAttribute("href", `/delibere?tema=${item.themeId}`);
    expect(cards().length).toBeGreaterThan(0);
  });

  it("distingue la provenienza della riga Albo nei dati della delibera", () => {
    const historical = ALL.find((item) => findPublication(item.publicId)?.source === "tinnvision")!;
    expect(historical).toBeDefined();
    const page = open(historical);
    expect(screen.getByText("Provenienza Albo").nextElementSibling).toHaveTextContent("Archivio precedente (Tinnvision)");
    page.unmount();
    open(by("albo-2026-4287"));
    expect(screen.getByText("Provenienza Albo").nextElementSibling).toHaveTextContent("Albo comunale (JCityGov)");
  });

  it("toglie il collegamento quando il Comune toglie l’atto", () => {
    const item = by("albo-2026-4059");
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      vi.setSystemTime(new Date("2026-12-26T22:59:00Z"));
      const page = open(item);
      expect(
        screen.getByRole("link", { name: /Leggi l’atto sul sito del Comune/ }),
      ).toHaveAttribute("href", expect.stringMatching(/display\/292298$/));
      page.unmount();
      vi.setSystemTime(new Date("2026-12-26T23:00:00Z"));
      open(item);
      expect(
        screen.queryByRole("link", { name: /Leggi l’atto sul sito/ }),
      ).not.toBeInTheDocument();
      expect(
        screen.getByRole("link", { name: "Chiedi il documento" }),
      ).toHaveAttribute("href", "/accesso-civico");
    } finally {
      vi.useRealTimers();
    }
  });

  it("offre il PDF conservato e i regolamenti cambiati", () => {
    const item = ALL.find((entry) => entry.archivedDocumentPath)!;
    open(item);
    expect(
      screen.getByRole("link", { name: "Leggi la delibera, PDF" }),
    ).toHaveAttribute("href", item.archivedDocumentPath);
  });

  it("non inventa la pubblicazione di un atto conosciuto da una citazione", () => {
    open(ALL.find((entry) => entry.origin === "citation")!);
    expect(document.body).toHaveTextContent(/un altro atto la cita/);
    expect(screen.queryByText("Pubblicata il")).not.toBeInTheDocument();
  });

  it("distingue il registro dei provvedimenti dall’Albo", () => {
    open(ALL.find((entry) => entry.origin === "trasparenza")!);
    expect(screen.getByText("Nel registro dal")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Registro ufficiale" }),
    ).toBeInTheDocument();
  });

  it("dice quando conosce solo numero e data", () => {
    const bare = ALL.find((entry) => entry.subject === NO_SUBJECT)!;
    open(bare);
    expect(heading()).toHaveTextContent(/^Delibera d/);
    expect(deliberaDay(bare)).toBeTruthy();
    expect(document.body).toHaveTextContent(/solo numero e data/);
  });

  it("spiega quando una delibera non c’è", () => {
    visit("/delibere/albo-1999-1");
    render(<DeliberaDetail />);
    expect(heading()).toHaveTextContent("Delibera non trovata");
    expect(screen.getByRole("link", { name: "Delibere" })).toHaveAttribute(
      "href",
      "/delibere",
    );
  });
});
