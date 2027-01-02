import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import axe from "axe-core";
import { Themes } from "@/pages/Themes";
import { buildCivicIndex } from "../../../../lib/civic-atlas/src";
import { geoEntity } from "../../../../lib/civic-atlas/src/geography";
import { liveInputs } from "@/lib/civicLive";
import { codedReferences } from "@/lib/civicCodes";
import awards from "@/data/generated/incarichimetroAwards.json";
import type { Report } from "@workspace/api-client-react";

vi.mock("@/lib/civicAtlas", async (original) => ({
  ...(await original<typeof import("@/lib/civicAtlas")>()),
  useCivicAtlas: () => ({ data: activeIndex, refreshing: false }),
}));

const sources = [{ url: "https://example.org/atto", label: "Atto comunale" }];
const index = buildCivicIndex(
  [
    {
      id: "delibera:one",
      kind: "delibera",
      title: "Approvazione del progetto a Nicastro",
      date: "2025-03-11",
      href: "/delibere",
      sources,
      relations: ["progetto:two"],
    },
    {
      id: "progetto:two",
      kind: "progetto",
      title: "Scuole di Nicastro e Sambiase",
      date: "2026-04-04",
      href: "/pnrr",
      phase: "finanziato",
      sources,
    },
    {
      id: "albo:three",
      kind: "atto",
      title: "Albo senza data",
      href: "/albo/",
      sources,
    },
  ],
  "test",
);

// The production index also contains the permanent profiles without references.
const quietStreet = geoEntity("anncsu:1245041")!;
index.places[quietStreet.id] = quietStreet;

let activeIndex = index;
afterEach(() => {
  activeIndex = index;
  window.history.replaceState({}, "", "/");
});
describe("Atlante dei temi", () => {
  it("counts unique references, filters years and months, and keeps the selected place in the map", async () => {
    window.history.replaceState({}, "", "/temi");
    const { container } = render(<Themes />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "3 riferimenti · 2 con un luogo",
    );
    fireEvent.change(screen.getByLabelText("Luogo"), {
      target: { value: "quartiere:nicastro" },
    });
    expect(screen.getAllByRole("article")).toHaveLength(2);
    fireEvent.click(
      screen.getByRole("button", { name: "2026, 1 riferimento" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "apr 2026, 1 riferimento" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Finanziato 1" }));
    expect(
      screen.getByRole("link", { name: /Vedi sulla mappa/ }),
    ).toHaveAttribute(
      "href",
      "/atlante-territoriale?luogo=quartiere%3Anicastro&anno=2026&mese=2026-04&fase=finanziato&menzioni=1",
    );
    expect(screen.getByRole("article")).toHaveTextContent("Scuole di Nicastro");
    expect(
      (
        await axe.run(container, {
          rules: { "color-contrast": { enabled: false } },
        })
      ).violations,
    ).toEqual([]);
    fireEvent.click(screen.getByRole("link", { name: "Azzera filtri" }));
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });
  it("finds a permanent street profile even when no references match", () => {
    window.history.replaceState({}, "", "/temi?tipo=delibera");
    render(<Themes />);
    expect(
      screen.queryByRole("option", { name: /^Via Basilio Sposato$/i }),
    ).toBeNull();
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "Basilio Sposáto" } });
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    const destination = screen.getByRole("link", {
      name: /Via Basilio Sposato/i,
    });
    expect(destination).toHaveAttribute("href", "/temi?luogo=anncsu%3A1245041");
    fireEvent.click(destination);
    expect(screen.getByLabelText("Luogo")).toHaveValue(quietStreet.id);
    expect(
      screen.getByRole("heading", { name: /^Via Basilio Sposato$/i }),
    ).toBeVisible();
    expect(search).toHaveValue("");
    expect(screen.getByLabelText("Tipo di riferimento")).toHaveValue("");
    expect(screen.getByRole("status")).toHaveTextContent("0 riferimenti");
  });
  it("distinguishes place suggestions from the document filter and hides them for no match", async () => {
    window.history.replaceState({}, "", "/temi");
    const { container } = render(<Themes />);
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "Nicastro" } });
    expect(screen.getAllByRole("article")).toHaveLength(2);
    const suggestions = screen.getByRole("region", { name: "Luoghi trovati" });
    expect(within(suggestions).getAllByRole("link").length).toBeLessThanOrEqual(
      6,
    );
    expect(
      (
        await axe.run(container, {
          rules: { "color-contrast": { enabled: false } },
        })
      ).violations,
    ).toEqual([]);
    fireEvent.change(search, { target: { value: "ZZ9988TEST" } });
    expect(screen.queryByRole("region", { name: "Luoghi trovati" })).toBeNull();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });
  it("opens a reference before its linked project, with criteria and public evidence", () => {
    window.history.replaceState({}, "", "/temi?rif=delibera%3Aone");
    render(<Themes />);
    const entries = screen.getAllByRole("article");
    expect(entries).toHaveLength(2);
    expect(entries[0]).toHaveTextContent("Approvazione del progetto");
    expect(entries[1]).toHaveTextContent("Citata nella scheda selezionata");
    expect(
      within(entries[0]).getByRole("link", { name: /Atto comunale/ }),
    ).toHaveAttribute("href", sources[0].url);
    expect(entries[0].querySelector("details")).toHaveAttribute("open");
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "inesistente" },
    });
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.getByText(/Nessun riferimento disponibile/)).toBeVisible();
  });
  it("opens the exact procurement reference from the location profile, with its source", () => {
    const cig = awards.records[0].cig;
    const id = "contratto:" + cig;
    activeIndex = buildCivicIndex([
      { id, kind: "contratto", title: "Gara di prova a Nicastro", href: "/contratti/fixture", sources },
      { id: "atto:unrelated", kind: "atto", title: "Altro atto a Nicastro", href: "/albo", sources },
    ], "codes");
    activeIndex.archiveIndex = codedReferences(activeIndex);
    window.history.replaceState({}, "", "/temi?luogo=quartiere%3Anicastro");
    render(<Themes />);
    fireEvent.click(screen.getByText(/^Altri archivi · 1 scheda$/));
    fireEvent.click(screen.getByText(/^Incarichimetro · gare · 1$/));
    const link = screen.getByRole("link", { name: "Gara " + cig });
    expect(link).toHaveAttribute("href", "/temi?rif=" + encodeURIComponent(id));
    expect(link.closest("li")).toHaveTextContent("Codice identificativo della gara");
    expect(within(link.closest("li")!).getByRole("link", { name: "Fonte" })).toHaveAttribute("href", "/contratti/fixture");
    fireEvent.click(link);
    expect(window.location.search).toBe("?rif=" + encodeURIComponent(id));
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.getByRole("article")).toHaveTextContent("Gara di prova a Nicastro");
  });
  it("explains why coded archives have no place link without treating all omissions as missing", () => {
    const cigs = [...new Set(awards.records.map((r) => r.cig))].slice(0, 5);
    activeIndex = buildCivicIndex(cigs.map((cig, i) => ({
      id: "contratto:" + cig,
      kind: "contratto" as const,
      title: i === 2 ? "Servizio di tesoreria" : "Riferimento di prova",
      href: "/contratti/fixture",
      sources,
      ...(i === 0 && { geoIds: ["quartiere:nicastro"] }),
      ...(i === 3 && { citywide: true }),
      ...(i === 4 && { noGeo: true }),
    })), "coverage");
    activeIndex.places["comune:079160"] = {
      id: "comune:079160", label: "Comune di Lamezia Terme", kind: "comune",
      confidence: "alta", source: "Fonte di prova",
    };
    activeIndex.archiveIndex = codedReferences(activeIndex);
    window.history.replaceState({}, "", "/temi?luogo=comune%3A079160");
    const { container } = render(<Themes />);
    fireEvent.click(screen.getByText("Copertura degli altri archivi"));
    const row = container.querySelector('[data-coverage="gare"]')!;
    expect(row).toHaveTextContent("1 su " + activeIndex.archiveIndex.coverage.gare.examined);
    expect(row).toHaveTextContent("1 da localizzare");
    expect(row).toHaveTextContent("1 senza sede specifica");
    expect(row).toHaveTextContent("1 ambito comunale");
    expect(row).toHaveTextContent("1 dati limitati");
    expect(row).toHaveTextContent((activeIndex.archiveIndex.coverage.gare.examined - 5) + " identità assente");
    expect(row).not.toHaveTextContent("0 finanziamento");
    expect(row).not.toHaveTextContent(cigs[4]);
  });
  it("keeps the localisation filter across the two atlases and explains unresolved references", () => {
    window.history.replaceState({}, "", "/temi");
    render(<Themes />);
    const scope = screen.getByLabelText("Localizzazione");
    fireEvent.change(scope, { target: { value: "da_verificare" } });
    expect(screen.getByRole("article")).toHaveTextContent("Albo senza data");
    expect(screen.getByRole("article")).toHaveTextContent(
      "Le informazioni pubbliche disponibili",
    );
    expect(screen.queryByRole("link", { name: /Vedi sulla mappa/ })).toBeNull();
    fireEvent.change(scope, { target: { value: "mappa" } });
    expect(
      screen.getByRole("link", { name: /Vedi sulla mappa/ }),
    ).toHaveAttribute("href", "/atlante-territoriale?ambito=mappa&menzioni=1");
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });
  it("links studies on the selected topic without counting them as local events", () => {
    window.history.replaceState({}, "", "/temi?argomento=scuola_educazione");
    render(<Themes />);
    const count = screen.getAllByRole("article").length;
    fireEvent.click(screen.getByText("Interventi valutati in altre città"));
    expect(screen.getByRole("link", { name: /istruzione/i })).toHaveAttribute(
      "href",
      "/interventi-locali?area=istruzione_giovani",
    );
    expect(screen.getAllByRole("article")).toHaveLength(count);
  });
  it("keeps reports out until publication and never indexes names, private locations or unsafe links", () => {
    const r = {
      id: 4,
      title: "Viabilità a Nicastro",
      description: "Dettaglio riservato",
      category: "viabilita",
      citizenName: "Non riprodurre",
      publishedAt: "2026-12-10",
      location: "Nicastro",
      outcome: "risolta",
      initialSourceUrl: "javascript:alert(1)",
    } as Report;
    const entries = liveInputs(
      [
        r,
        { ...r, id: 5, publishedAt: null },
        { ...r, id: 6, location: "abitazione in via Garibaldi" },
      ],
      [],
    );
    const rows = buildCivicIndex(entries, "test").records;
    expect(rows).toHaveLength(2);
    expect(rows[0].phase).toBe("menzione");
    expect(rows[0].placeIds).toEqual(["quartiere:nicastro"]);
    expect(rows[1].placeIds).toEqual([]);
    expect(JSON.stringify(rows)).not.toMatch(
      /Non riprodurre|riservato|Garibaldi|javascript/,
    );
  });
});
