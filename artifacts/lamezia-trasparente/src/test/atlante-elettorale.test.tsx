import { readFileSync } from "node:fs";
import axe from "axe-core";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getActiveAtlasSpatialLayers,
  getSpatialLayer,
  NON_PUBLIC_SPATIAL_DATASETS,
} from "@/lib/spatial";
import { base, canMap, readResults, share } from "@/data/electoralAtlas";
import { AtlanteElettorale } from "@/pages/AtlanteElettorale";
import {
  NAV_GROUPS,
  COMMAND_PALETTE_GROUPS,
} from "@/components/layout/navSections";

vi.mock("@/components/atlas/ElectoralMap", () => ({
  ElectoralMap: ({ geo, select, far }) => (
    <button onClick={() => select(56)}>
      {geo.features.length} stime {far ? "attenuate" : "integrali"}
    </button>
  ),
}));
const dir = resolve(process.cwd(), "public", base.slice(1));
const source = (name: string) => readFileSync(resolve(dir, name), "utf8");
const snapshot = () =>
  readResults(
    source("risultati_2025.csv"),
    source("totali_2025.csv"),
    source("liste_2025.csv"),
  );
function openPage(search = "", noMap = false) {
  window.history.replaceState({}, "", "/atlante-elettorale" + search);
  vi.stubGlobal("fetch", async (url: string) => {
    const filename = url.slice(base.length);
    return new Response(source(filename), {
      status: noMap && filename.endsWith(".geojson") ? 503 : 200,
    });
  });
  render(<AtlanteElettorale />);
}
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState({}, "", "/");
});

describe("Atlante elettorale 2025", () => {
  it("uses the immutable files, including the complete section join, with no civic points", () => {
    const manifest = JSON.parse(source("manifesto.json"));
    for (const [file, sha] of Object.entries(manifest.sha256)) {
      expect(
        createHash("sha256")
          .update(readFileSync(resolve(dir, file)))
          .digest("hex"),
      ).toBe(sha);
    }
    const { rounds, lists } = snapshot();
    expect(lists).toHaveLength(14);
    expect(rounds[1]).toHaveLength(79);
    expect(rounds[1][0]).toMatchObject({
      valid: 35497,
      registered: 61256,
      listValid: 34280,
      voters: 36382,
    });
    expect(rounds[2][0]).toMatchObject({
      valid: 26721,
      voters: 27632,
      votes: { murone: 14624, lomoro: 12097 },
    });
    expect(share(rounds[1][0], "l01")).toBeCloseTo(13.87106, 4);
    expect(share(rounds[1][0], "lomoro")).toBeCloseTo(31.76606, 4);
    expect(rounds[1][78]).toMatchObject({ voters: 16, turnout: null });
    expect(rounds[2][78]).toMatchObject({
      voters: 12,
      turnout: null,
      delta: null,
    });
    const { features } = JSON.parse(source("sezioni_2025.geojson"));
    expect(
      features.map((f) => f.properties.sezione).sort((a, b) => a - b),
    ).toEqual(Array.from({ length: 77 }, (_, i) => i + 1));
    for (const { geometry, properties: p } of features) {
      expect(["Polygon", "MultiPolygon"]).toContain(geometry.type);
      expect(p).toMatchObject({
        stato: "stimato",
        is_inferred: true,
        geometry_role: "approximate_area",
        verification_status: "needs_review",
        valid_from_year: null,
        valid_to_year: null,
      });
      expect(p.validi1).toBe(rounds[1][p.sezione].valid);
      expect(p.validi2).toBe(rounds[2][p.sezione].valid);
    }
    expect(() =>
      readResults(
        source("risultati_2025.csv").replace("1,722,450,", "1,722,451,"),
        source("totali_2025.csv"),
        source("liste_2025.csv"),
      ),
    ).toThrow();
  });
  it("links the edition in navigation and search, separate from census and excluded feeds", () => {
    for (const groups of [NAV_GROUPS, COMMAND_PALETTE_GROUPS]) {
      expect(
        groups
          .flatMap((g) => g.items)
          .filter((i) => i.href === "/atlante-elettorale"),
      ).toHaveLength(1);
    }
    const layer = getSpatialLayer("electoral-estimates-2025-v01");
    expect(canMap).toBe(true);
    expect(layer?.atlasStatus).toBe("thematic");
    expect(getActiveAtlasSpatialLayers()).not.toContain(layer);
    expect(
      NON_PUBLIC_SPATIAL_DATASETS.flatMap((d) => [...d.artifacts]),
    ).not.toContain(layer?.dataPath?.slice(1));
  });
  it("keeps the warning across rounds, updates the list denominator and the selection", async () => {
    openPage("?tema=l01");
    fireEvent.click(await screen.findByText("77 stime attenuate"));
    expect(screen.getByText("Supporto geografico debole.")).toBeVisible();
    fireEvent.click(screen.getByText("Torna ai totali comunali"));
    expect(
      screen.getByText("13,87%", { selector: "div > strong" }),
    ).toBeVisible();
    fireEvent.click(screen.getByText("Ballottaggio"));
    expect(screen.getByLabelText("Indicatore")).toHaveValue("first");
    expect(
      screen.getByText("Risultati ufficiosi e confini stimati."),
    ).toBeVisible();
    expect(
      within(screen.getByLabelText("Indicatore")).getAllByRole("option"),
    ).toHaveLength(6);
    fireEvent.change(screen.getByLabelText("Comune o sezione"), {
      target: { value: "78" },
    });
    expect(screen.getByText(/L’affluenza non è calcolabile/)).toBeVisible();
    expect(window.location.search).toContain("sezione=78");
    expect(window.location.search).toContain("turno=2");
    expect(window.location.search).not.toContain("tema=");
  });
  it("retains tabular results when geography fails and keeps street queries out of the URL", async () => {
    openPage("?turno=2&sezione=999&tema=bevila", true);
    expect(
      await screen.findByText(/Cartografia non disponibile/),
    ).toBeVisible();
    expect(screen.getByLabelText("Comune o sezione")).toHaveValue("0");
    expect(screen.getByLabelText("Indicatore")).toHaveValue("first");
    expect(screen.getAllByRole("row")).toHaveLength(79);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "nicotera" },
    });
    expect(window.location.href).not.toContain("nicotera");
    fireEvent.click(screen.getByText("CORSO G. NICOTERA"));
    expect(screen.getByLabelText("Comune o sezione")).toHaveValue("1");
  });
  it("uses the same navigation on mobile and shares only validated view settings", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    openPage(
      "?turno=2&tema=turnout&sezione=56&confronto=1,1,100,78&nomi=0&attenua=0&q=Nicastro",
    );
    await screen.findByText("77 stime integrali");
    const frame = document.getElementById("atlante-mappa")!;
    vi.spyOn(frame, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 64, 390, 780),
    );
    expect(
      screen.getByLabelText("Confronto tra sezioni elettorali"),
    ).toHaveTextContent("2 di 3 fissate");
    expect(
      screen.getByLabelText("Confronto tra sezioni elettorali"),
    ).toHaveTextContent("n.d.");
    fireEvent.click(screen.getByLabelText("Copia link alla mappa"));
    const link = new URL(
      ((await screen.findByLabelText("Link alla mappa")) as HTMLInputElement)
        .value,
    );
    expect(link.searchParams.get("confronto")).toBe("1,78");
    expect(link.searchParams.get("sezione")).toBe("56");
    expect(link.searchParams.get("tema")).toBe("turnout");
    expect(link.searchParams.has("q")).toBe(false);
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() =>
      expect(screen.getByLabelText("Sezione 56 · apri dati")).toHaveFocus(),
    );
    fireEvent.click(screen.getByRole("button", { name: "Livelli" }));
    expect(screen.getByLabelText("Nomi delle località")).not.toBeChecked();
    fireEvent.click(screen.getByLabelText("Attenua oltre 150 m"));
    expect(screen.getByText("77 stime attenuate")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Dati" }));
    expect(
      screen.getByRole("link", { name: "Atlante territoriale" }),
    ).toHaveAttribute("href", "/atlante-territoriale");
    expect(
      screen.getByText("Risultati ufficiosi e confini stimati."),
    ).toBeVisible();
    fireEvent.click(screen.getByLabelText("Nascondi pannello"));
    expect(screen.getByLabelText("Indicatore")).toHaveValue("turnout");
    fireEvent.change(screen.getByLabelText("Cambia turno"), {
      target: { value: "1" },
    });
    expect(window.location.search).not.toContain("turno=2");
    expect(screen.getByLabelText("Indicatore")).toHaveValue("turnout");
  });
  it("keeps the census link independent of electoral settings and restores focus on Escape", async () => {
    openPage("?sezione=12&tema=l02");
    const trigger = await screen.findByRole("button", {
      name: "Cambia atlante · Atlante elettorale",
    });
    fireEvent.click(trigger);
    const menu = screen.getByRole("navigation", {
      name: "Atlanti di Lamezia Terme",
    });
    const link = within(menu).getByRole("link", {
      name: /Atlante territoriale/,
    });
    expect(link).toHaveAttribute("href", "/atlante-territoriale");
    link.focus();
    fireEvent.keyDown(link, { key: "Escape" });
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByLabelText("Comune o sezione")).toHaveValue("12");
    fireEvent.click(screen.getByLabelText("Pagina intera"));
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.click(screen.getByLabelText("Esci dalla pagina intera"));
    expect(document.body.style.overflow).not.toBe("hidden");
  });
  it("allows a section picked in the table to be compared with the next search result", async () => {
    openPage("?tema=turnout");
    await screen.findByText("77 stime attenuate");
    const data = within(screen.getByLabelText("Dati delle sezioni"));
    fireEvent.click(data.getByRole("button", { name: "Sezione 12" }));
    fireEvent.click(screen.getByText("Fissa per il confronto"));
    fireEvent.click(screen.getByText("Cerca un’altra sezione"));
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "sezione 56" } });
    fireEvent.keyDown(search, { key: "Enter" });
    const comparison = screen.getByLabelText(
      "Confronto tra sezioni elettorali",
    );
    expect(comparison).toHaveTextContent("Sezione 12");
    expect(comparison).toHaveTextContent("Sezione 56");
    expect(window.location.search).toContain("sezione=56");
    expect(window.location.search).toContain("confronto=12");
  });
  it.sequential(
    "has no serious or critical accessibility violations in the electoral tools and profile",
    async () => {
      openPage("?sezione=56&tema=turnout");
      await screen.findByText("77 stime attenuate");
      const results = await axe.run(document.getElementById("atlante-mappa")!, {
        resultTypes: ["violations"],
        rules: { "color-contrast": { enabled: false } },
      });
      expect(
        results.violations.filter((v) =>
          ["critical", "serious"].includes(v.impact ?? ""),
        ),
      ).toEqual([]);
    },
    15000,
  );
});
