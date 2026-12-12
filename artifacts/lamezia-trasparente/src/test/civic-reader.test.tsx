import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import axe from "axe-core";
import { ChiSiamo } from "@/pages/ChiSiamo";
import { Contatti } from "@/pages/Contatti";
import { Metodologia } from "@/pages/Metodologia";
import { NoteLegali } from "@/pages/NoteLegali";

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
});

describe("Reading civic documentation", () => {
  for (const [Page, path, anchor] of [
    [ChiSiamo, "/chi-siamo", "natura-indipendente"],
    [Contatti, "/contatti", "canale-redazionale"],
    [Metodologia, "/metodologia", "registro-metodologico"],
    [NoteLegali, "/note-legali", "fonti-istituzionali"],
  ] as const) {
    it(`links every chapter of ${path} and focuses the requested heading`, async () => {
      window.history.replaceState(null, "", path + "/#" + anchor);
      const { container } = render(
        <main id="contenuto-principale">
          <Page />
        </main>,
      );
      const index = screen.getByRole("navigation", {
        name: "Indice della pagina",
      });
      const headings = screen.getAllByRole("heading", { level: 2 });
      expect(
        within(index)
          .getAllByRole("link")
          .map((item) => item.getAttribute("href")),
      ).toEqual(headings.map((h) => "#" + h.id));
      expect(document.getElementById(anchor)).toHaveFocus();
      const ids = Array.from(
        container.querySelectorAll("[id]"),
        (node) => node.id,
      );
      expect(ids).toEqual([...new Set(ids)]);
      const results = await axe.run(container, {
        rules: { "color-contrast": { enabled: false } },
      });
      expect(
        results.violations.filter(
          (item) => item.impact === "serious" || item.impact === "critical",
        ),
      ).toEqual([]);
    });
  }

  it("supports later fragments and closes the mobile index on Escape", () => {
    render(<Metodologia />);
    const toggle = screen.getByRole("button", { name: "Indice della pagina" });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(toggle, { key: "Escape" });
    expect(toggle).toHaveFocus();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    window.history.replaceState(null, "", "/metodologia#fonti-secondarie");
    act(() => window.dispatchEvent(new Event("hashchange")));
    expect(document.getElementById("fonti-secondarie")).toHaveFocus();
    expect(
      screen.getByRole("link", {
        name: "Note legali e cautele interpretative",
      }),
    ).toHaveAttribute("href", "/note-legali");
  });

  it("keeps all three distinct paths in Contacts without inventing addresses", () => {
    const { container } = render(<Contatti />);
    const paths = screen.getByRole("region", { name: "A chi rivolgersi" });
    expect(
      within(paths)
        .getAllByRole("link")
        .map((item) => item.getAttribute("href")),
    ).toEqual(["/segnalazioni", "/accesso-civico", "/note-legali"]);
    expect(
      container.querySelector("a[href^='mailto:'],a[href^='tel:']"),
    ).toBeNull();
    expect(
      screen.getByText(/non ha ancora un recapito pubblico verificato/),
    ).toBeVisible();
  });
});
