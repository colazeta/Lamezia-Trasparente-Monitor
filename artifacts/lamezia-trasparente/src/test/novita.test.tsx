import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { NEWS_BRANCHES, RELEASES, UPCOMING } from "@/data/novita";
import { PERSONAL_PATHS, PUBLIC_INDEXABLE_PATHS, PUBLIC_LINKABLE_DETAIL_PATHS } from "@/data/publicRoutes";
import { newsLanes } from "@/lib/newsLanes";
import { DATED_CHECK_DAYS, daysAfter } from "@/lib/scadenze";
import { matches } from "@/pages/exploreIndex";
import { Novita } from "@/pages/Novita";

const day = (on: string) => new Date(on + "T12:00:00Z");
/** Un giorno in cui tutte le proposte sono ancora valide. */
const today = day(
  UPCOMING.map(({ on }) => on)
    .sort()
    .at(-1) ?? RELEASES[0].on,
);

describe("l’elenco delle novità", () => {
  const all = [...UPCOMING, ...RELEASES];

  it("trova la cronologia in Esplora anche con i sinonimi", () => {
    for (const term of ["novità", "timeline", "aggiornamenti"]) {
      expect(matches(term).filter(item => item.href === "/novita")).toHaveLength(1);
    }
  });

  it("va dalla più recente alla più vecchia", () => {
    for (const list of [UPCOMING, RELEASES]) {
      const days = list.map(({ on }) => on);
      expect(days).toEqual([...days].sort().reverse());
    }
  });

  it("dice in venti parole che cosa cambia, nel ramo giusto", () => {
    const branches = NEWS_BRANCHES.map(({ slug }) => slug);
    for (const { text, branch, on } of all) {
      expect(text.split(/\s+/).length, text).toBeLessThanOrEqual(20);
      expect(branches).toContain(branch);
      expect(on).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("apre solo pagine pubbliche", () => {
    const paths = [...PUBLIC_INDEXABLE_PATHS, ...PUBLIC_LINKABLE_DETAIL_PATHS, ...PERSONAL_PATHS].map((path) =>
      path.replace(/(.)\/$/, "$1"),
    );
    for (const { href, title } of RELEASES)
      expect(paths, title).toContain(
        href?.split("?")[0].replace(/(.)\/$/, "$1"),
      );
  });

  it("tiene una novità in un elenco solo", () => {
    const released = new Set(RELEASES.map(({ ref }) => ref));
    expect(UPCOMING.filter(({ ref }) => released.has(ref))).toEqual([]);
    const keys = all.map(({ ref, title }) => `${ref} ${title}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("il grafo", () => {
  it("non sovrappone due rami", () => {
    const lanes = newsLanes(UPCOMING, RELEASES);
    for (const a of lanes)
      for (const b of lanes)
        if (a !== b && a.column === b.column)
          expect(a.top > b.bottom || b.top > a.bottom).toBe(true);
  });

  it("fa partire una proposta dal giorno in cui è stata aperta", () => {
    const [lane] = newsLanes(
      [{ on: "2026-12-20", branch: "dati" }],
      [
        { on: "2026-12-25", branch: "mappe" },
        { on: "2026-12-20", branch: "mappe" },
        { on: "2026-12-19", branch: "mappe" },
      ],
    );
    expect(lane).toMatchObject({ top: 0, bottom: 3, upcoming: true });
  });

  it("unisce le novità vicine e lascia sul tronco quelle di tutto il sito", () => {
    const lanes = newsLanes(
      [],
      [
        { on: "2026-12-25", branch: "mappe" },
        { on: "2026-12-24", branch: "sito" },
        { on: "2026-12-23", branch: "mappe" },
        { on: "2026-12-10", branch: "mappe" },
      ],
    );
    expect(lanes.map(({ top, bottom }) => [top, bottom])).toEqual([
      [4, 4],
      [1, 3],
    ]);
  });
});

describe("la pagina Novità", () => {
  beforeEach(() => window.history.replaceState(null, "", "/novita"));

  const sample = [{ ...RELEASES[0], title: "Proposta di prova", href: undefined, ref: 99999 }];

  it("mostra solo le uscite quando non ci sono proposte", () => {
    render(<Novita now={today} proposals={[]} />);
    expect(screen.queryByText("In arrivo")).not.toBeInTheDocument();
    expect(screen.getByText("Online adesso")).toBeVisible();
  });

  it("mostra le proposte sopra ciò che è online", () => {
    render(<Novita now={day(sample[0].on)} proposals={sample} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Novità",
    );
    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map(({ textContent }) => textContent);
    expect(headings).toEqual(["In arrivo", "Online adesso"]);
    expect(screen.getByText(/possono cambiare prima di uscire/)).toBeVisible();
  });

  it("distingue le previsioni dal lavoro in corso e apre la fonte corretta", () => {
    render(<Novita now={day(sample[0].on)} proposals={[
      ...sample, { ...sample[0], ref: 99998, title: "Progetto futuro", phase: "planned" },
    ]} />);
    expect(screen.getByText("Prevista")).toBeVisible();
    expect(screen.getByText("In lavorazione")).toBeVisible();
    const button = screen.getByRole("button", { name: "Progetto futuro" });
    fireEvent.click(button);
    expect(within(button.closest("li")!).getByRole("link", { name: "Vedi su GitHub" }))
      .toHaveAttribute("href", expect.stringContaining("/issues/99998"));
  });

  it("toglie una proposta ferma da oltre trenta giorni", () => {
    const last = sample[0].on;
    render(<Novita proposals={sample} now={day(daysAfter(last, DATED_CHECK_DAYS + 1))} />);
    expect(screen.queryByText("In arrivo")).not.toBeInTheDocument();
    expect(screen.getByText("Online adesso")).toBeVisible();
  });

  it("apre una riga con la spiegazione e la pagina", () => {
    render(<Novita now={today} />);
    const item = RELEASES[0];
    const button = screen.getAllByRole("button", { name: item.title })[0];
    expect(button).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    const row = within(button.closest("li")!);
    expect(row.getByText(item.text)).toBeVisible();
    expect(row.getByRole("link", { name: "Apri la pagina" })).toHaveAttribute(
      "href",
      item.href,
    );
  });

  it("conta solo le proposte del ramo selezionato e conserva la vecchia Roadmap", () => {
    window.history.replaceState(null, "", "/novita?ramo=mappe");
    render(<Novita now={today} />);
    const count = UPCOMING.filter(({ branch }) => branch === "mappe").length;
    const header = screen.getByRole("heading", { level: 1 }).closest("header")!;
    if (count) expect(header).toHaveTextContent(`${count} in arrivo`);
    else expect(header).not.toHaveTextContent("in arrivo");
    expect(screen.getByRole("link", { name: "Schede della Roadmap" })).toHaveAttribute(
      "href", "/novita?vista=sezioni",
    );
  });

  it("ricorda il ramo scelto nell’indirizzo", () => {
    render(<Novita now={today} />);
    const filters = within(
      screen.getByRole("group", { name: "Filtra le novità" }),
    );
    fireEvent.click(filters.getByRole("button", { name: "Memorie" }));
    expect(window.location.search).toBe("?ramo=tradizioni");
    const online = screen.getByRole("region", { name: "Online adesso" });
    const wanted = RELEASES.filter(({ branch }) => branch === "tradizioni");
    expect(
      within(online).getAllByText("Memorie").length,
    ).toBeLessThanOrEqual(wanted.length);
    expect(within(online).queryByText("Mappe")).not.toBeInTheDocument();
  });

  it("mostra i mesi prima su richiesta", () => {
    render(<Novita now={today} />);
    const first = RELEASES.at(-1)!;
    expect(screen.queryByText(first.title)).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Mostra i mesi prima" }),
    );
    expect(screen.getByText(first.title)).toBeVisible();
  });
});
