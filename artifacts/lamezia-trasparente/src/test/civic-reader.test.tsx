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

  it("links directly from the project identity to source status and published updates", () => {
    render(<ChiSiamo />);
    const identity = screen.getByRole("region", { name: "Natura e responsabilità del progetto" });
    expect(within(identity).getByRole("link", { name: "stato delle fonti" })).toHaveAttribute("href", "/stato-monitoraggio");
    expect(within(identity).getByRole("link", { name: "Novità" })).toHaveAttribute("href", "/novita");
  });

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

  it("separates private archive requests from public suggestions and official requests", () => {
    window.history.replaceState(null, "", "/contatti#privacy-archivio");
    const { container } = render(<Contatti />);
    const paths = screen.getByRole("region", { name: "A chi rivolgersi" });
    expect(
      within(paths)
        .getAllByRole("link")
        .map((item) => item.getAttribute("href")),
    ).toEqual(["/segnalazioni", "/accesso-civico", "/note-legali"]);
    expect(document.getElementById("privacy-archivio")).toHaveFocus();
    const notice = screen.getByRole("region", {
      name: "Privacy e rettifiche dell’archivio consiliare",
    });
    const mail = within(notice).getByRole("link", { name: /@gmail\.com$/ });
    expect(mail).toHaveAttribute("href", `mailto:${mail.textContent}`);
    expect(container.querySelectorAll("a[href^='mailto:']")).toHaveLength(1);
    expect(container.querySelector("a[href^='tel:'],form")).toBeNull();
    expect(within(notice).getByText("Non inviare allegati")).toBeVisible();
    expect(
      within(notice).getByRole("heading", { name: "Diritto di opposizione" }),
    ).toBeVisible();
    expect(
      within(notice).getByRole("link", { name: /Garante/ }),
    ).toHaveAttribute(
      "href",
      expect.stringContaining("www.garanteprivacy.it/"),
    );
    fireEvent.click(within(notice).getByText(/Conservazione, destinatari/));
    expect(within(notice).getByText(/365 giorni/)).toBeVisible();
  });
});
