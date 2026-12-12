import { readFileSync } from "node:fs";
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
  NAV_GROUPS,
  COMMAND_PALETTE_GROUPS,
} from "@/components/layout/navSections";
import { AtlanteNotturno } from "@/pages/AtlanteNotturno";
import roads from "@/components/notte/tratti.json";

const dir = resolve(process.cwd(), "public/notte");
const text = (name: string) => readFileSync(resolve(dir, name), "utf8");
const checkPdf = (name: string) => {
  const raw = readFileSync(resolve(dir, name));
  expect(raw.subarray(0, 5).toString()).toBe("%PDF-");
  expect(raw.includes("chatgpt.site")).toBe(false);
};
function openPage(hash = "") {
  window.history.replaceState({}, "", "/atlante-notturno" + hash);
  vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
  render(<AtlanteNotturno />);
}
afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState({}, "", "/");
});
describe("Lamezia di notte", () => {
  it("is reachable through Esplora and site search", () => {
    for (const groups of [NAV_GROUPS, COMMAND_PALETTE_GROUPS]) {
      expect(groups.flatMap((g) => g.items)).toContainEqual(
        expect.objectContaining({
          href: "/atlante-notturno",
          label: "Lamezia di notte",
        }),
      );
    }
  });
  it("matches the original indices, 800 m windows, 60 points, 150 images and public links", () => {
    const geometry = JSON.parse(text("carta.json"));
    const points = text("Punti_di_verifica.csv").trim().split(/\r?\n/).slice(1);
    expect(points).toHaveLength(60);
    expect(geometry.grid).toHaveLength(1071);
    expect(roads).toHaveLength(30);
    expect(JSON.stringify(roads)).not.toContain("chatgpt.site");
    expect(points.join("")).not.toContain("chatgpt.site");
    checkPdf("Lamezia_30_dossier.pdf");
    checkPdf("Guida_luce_traffico.pdf");
    roads.forEach((road, i) => {
      const n = i + 1;
      expect(road.posizione).toBe(n);
      expect(Math.sqrt(road.p_buio * road.p_traffico)).toBeCloseTo(
        road.indice,
        4,
      );
      if (i) expect(road.indice).toBeLessThanOrEqual(roads[i - 1].indice);
      const profile = geometry.profiles["p" + n];
      expect(
        profile.ranges.reduce(
          (total: number, [a, b]: number[]) => total + b - a,
          0,
        ),
      ).toBeCloseTo(800, 2);
      expect(road.cuts).toHaveLength(2);
      road.cuts.forEach((c, j) => {
        expect(c.m).toBeGreaterThanOrEqual(0);
        expect(c.m).toBeLessThanOrEqual(800);
        expect(points[i * 2 + j]).toContain("/atlante-notturno#dossier-" + n);
        expect(points[i * 2 + j]).toContain(c.sv);
      });
      checkPdf("dossier/" + road.file);
      for (const suffix of [".jpg", "_1.jpg", "_2.jpg", "_s.png", "_v.png"]) {
        const img = readFileSync(
          resolve(dir, "foto", String(n).padStart(2, "0") + suffix),
        );
        expect(img[0]).toBe(suffix.endsWith(".jpg") ? 255 : 137);
      }
    });
  });
  it("supports searching, layer changes and dossiers even if the cartography is unavailable", async () => {
    openPage();
    await screen.findByText(/Cartografia non disponibile/);
    const panel = screen.getByRole("region", {
      name: "Esplora la luce notturna",
    });
    fireEvent.click(within(panel).getByRole("button", { name: "Livelli" }));
    fireEvent.click(within(panel).getByRole("button", { name: "Luce 2024" }));
    expect(
      within(panel).getByRole("button", { name: "Luce 2024" }),
    ).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(within(panel).getByRole("button", { name: "Esplora" }));
    const search = within(panel).getByRole("searchbox");
    fireEvent.change(search, { target: { value: "mennea" } });
    fireEvent.click(
      within(panel).getByRole("button", { name: /Via Pietro Mennea/ }),
    );
    expect(location.hash).toBe("#priorita-24");
    fireEvent.click(screen.getByRole("button", { name: "Apri dossier" }));
    expect(location.hash).toBe("#dossier-24");
    const dialog = within(screen.getByRole("dialog"));
    fireEvent.mouseDown(dialog.getByRole("tab", { name: "Giorno / notte" }), {
      button: 0,
      ctrlKey: false,
    });
    fireEvent.click(dialog.getByRole("button", { name: "Solo notte" }));
    expect(dialog.getByRole("slider")).toHaveValue("0");
    fireEvent.click(dialog.getByRole("button", { name: "Dossier successivo" }));
    expect(location.hash).toBe("#dossier-25");
    expect(dialog.getByRole("tab", { name: "Tratto" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    fireEvent.click(dialog.getByRole("button", { name: "Chiudi dossier" }));
    expect(location.hash).toBe("#priorita-25");
  });
  it("returns to the original table button unless the reader chooses the map", async () => {
    openPage();
    await screen.findByText(/Cartografia non disponibile/);
    const trigger = screen.getByRole("button", {
      name: "Apri dossier di " + roads[2].titolo,
    });
    trigger.focus();
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Dossier successivo" }));
    fireEvent.click(screen.getByRole("button", { name: "Chiudi dossier" }));
    await waitFor(() => expect(trigger).toHaveFocus());
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Mappa" }));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Apri dossier" }),
      ).toHaveFocus(),
    );
    expect(location.hash).toBe("#priorita-3");
  });
  it("opens the dossier specified by the URL and the correct photo", async () => {
    openPage("#dossier-3");
    const d = within(await screen.findByRole("dialog"));
    expect(
      d.getByRole("heading", { name: roads[2].titolo }),
    ).toBeInTheDocument();
    fireEvent.mouseDown(d.getByRole("tab", { name: "Punto 1" }), {
      button: 0,
      ctrlKey: false,
    });
    expect(d.getByRole("link", { name: /Street View/ })).toHaveAttribute(
      "href",
      roads[2].cuts[0].sv,
    );
    expect(d.getByRole("link", { name: /Dossier PDF/ })).toHaveAttribute(
      "href",
      "/notte/dossier/" + roads[2].file,
    );
    fireEvent.click(d.getByRole("button", { name: "Chiudi dossier" }));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Apri dossier" }),
      ).toHaveFocus(),
    );
  });
});
