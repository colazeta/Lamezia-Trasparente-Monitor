import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeSearch } from "@/components/home/HomeSearch";
import { Navbar } from "@/components/layout/Navbar";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { CommandPalette } from "@/components/search/CommandPalette";
import { Home } from "@/pages/Home";
import { AtlanteMobilita } from "@/pages/mobilita/Views";

const destinations = [
  ["Atlante dei temi", "/temi", "Temi"],
  ["Atlante territoriale", "/atlante-territoriale", "Territorio"],
  ["Atlante immobiliare", "/atlante-territoriale?tema=casa", "Abitare"],
  ["Sicurezza stradale", "/atlante-territoriale?tema=incidenti", "Incidenti"],
  ["Atlante elettorale", "/atlante-elettorale", "Elezioni"],
  ["Atlante della mobilità", "/atlante-mobilita", "Mobilità"],
  ["Lamezia ciclabile", "/lamezia-ciclabile", "In bici"],
  ["Lamezia di notte", "/atlante-notturno", "Notte"],
];

function expectAtlasGroups(container: HTMLElement) {
  const groups = [
    [
      "Territorio e ambiente",
      [
        "/atlante-territoriale",
        "/atlante-territoriale?tema=casa",
        "/atlante-notturno",
      ],
    ],
    [
      "Mobilità e sicurezza",
      [
        "/atlante-mobilita",
        "/lamezia-ciclabile",
        "/atlante-territoriale?tema=incidenti",
      ],
    ],
    ["Atti ed elezioni", ["/temi", "/atlante-elettorale"]],
  ] as const;
  const links = groups.flatMap(([name, paths]) => {
    const group = within(container).getByRole("group", { name });
    const urls = Array.from(group.querySelectorAll("a"), (link) =>
      link.getAttribute("href"),
    );
    for (const path of paths) expect(urls).toContain(path);
    return urls;
  });
  expect(links.sort()).toEqual(destinations.map(([, href]) => href).sort());
}

afterEach(() => {
  window.history.replaceState({}, "", "/");
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

describe("Atlases on the home page and in the public navigation", () => {
  it("links the bus diagram, travel times and cycling atlas without changing their routes", async () => {
    window.history.replaceState({}, "", "/atlante-mobilita?vista=schema");
    render(<AtlanteMobilita />);
    expect(
      await screen.findByRole("heading", { name: "Lamezia in autobus" }),
    ).toBeVisible();
    const tabs = within(
      screen.getByRole("navigation", { name: "Viste della mobilità" }),
    );
    expect(
      tabs.getByRole("link", { name: "Schema delle 18 linee" }),
    ).toHaveAttribute("aria-current", "page");
    expect(
      tabs.getByRole("link", { name: "Mappa delle isocrone" }),
    ).toHaveAttribute("href", "/atlante-mobilita?vista=isocrone");
    expect(
      tabs.getByRole("link", { name: "Lamezia ciclabile" }),
    ).toHaveAttribute("href", "/lamezia-ciclabile");
    fireEvent.click(
      screen.getByRole("button", {
        name: "Cambia atlante · Atlante della mobilità",
      }),
    );
    const switcher = within(
      screen.getByRole("navigation", { name: "Atlanti di Lamezia Terme" }),
    );
    const mobility = within(
      switcher.getByRole("group", { name: "Mobilità e sicurezza" }),
    );
    expect(
      mobility.getByRole("link", { name: /Lamezia ciclabile/ }),
    ).toHaveAttribute("href", "/lamezia-ciclabile");
    expect(
      mobility.getByRole("link", { name: /Sicurezza stradale/ }),
    ).toHaveAttribute("href", "/atlante-territoriale?tema=incidenti");
    expect(mobility.getByRole("button", { current: "page" })).toHaveTextContent(
      "Atlante della mobilità",
    );
    const last = switcher.getByRole("link", { name: /Atlante elettorale/ });
    last.focus();
    fireEvent.keyDown(last, { key: "Escape" });
    expect(
      screen.getByRole("button", {
        name: "Cambia atlante · Atlante della mobilità",
        expanded: false,
      }),
    ).toHaveFocus();
  });

  it("offers a direct link to the Vocabolario without loading the dictionary or an API", () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
    render(<Home />);
    const link = screen.getByRole("link", { name: /Vocabolario lametino/ });
    expect(link).toHaveAttribute("href", "/vocabolario");
    expect(screen.getByRole("link", { name: "Proverbi e modi di dire" })).toHaveAttribute(
      "href", "/vocabolario?vista=proverbi",
    );
    expect(link.closest("details")).toBeNull();
    expect(link.querySelector("img")).toHaveAttribute("loading", "lazy");
  });

  it("keeps all atlas links visible without an API and labels the estimated boundaries", () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
    render(<Home />);
    const nav = screen.getByRole("navigation", {
      name: "Gli atlanti di Lamezia",
    });
    expectAtlasGroups(nav);
    const target = screen.getByRole("link", { name: "Atlanti" });
    expect(target.getAttribute("href")).toBe(
      "#" + nav.getAttribute("aria-labelledby"),
    );
    for (const [name, href] of destinations) {
      const link = within(nav).getByRole("link", { name: new RegExp(name) });
      expect(link).toHaveAttribute("href", href);
      expect(link.closest("details")).toBeNull();
    }
    expect(within(nav).getByText(/Confini stimati/)).toBeVisible();
  });

  it("focuses the atlas heading when a shared home link loads before the agenda", async () => {
    window.history.replaceState({}, "", "/#atlanti");
    vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
    render(<Home />);
    const heading = screen.getByRole("heading", {
      name: "Gli atlanti di Lamezia",
    });
    await waitFor(() => expect(heading).toHaveFocus(), { timeout: 5000 });
  });

  it.each(["desktop", "mobile"])(
    "marks only the active atlas in the %s menu",
    async (view) => {
      window.history.replaceState(
        {},
        "",
        "/atlante-territoriale?zona=B1&tema=casa",
      );
      render(
        <ThemeProvider>
          <Navbar />
        </ThemeProvider>,
      );
      const phone = view === "mobile";
      if (phone)
        fireEvent.click(screen.getByRole("button", { name: "Apri menu" }));
      else
        fireEvent.keyDown(
          screen.getByRole("button", { name: "Esplora altri argomenti" }),
          { key: "Enter" },
        );
      const region = phone
        ? screen.getByRole("navigation", { name: "Navigazione mobile" })
        : await screen.findByRole("menu");
      expectAtlasGroups(region);
      for (const [name, href, short] of destinations) {
        const item = within(region).getByRole(phone ? "link" : "menuitem", {
          name: phone ? `${short} — ${name}` : name,
        });
        expect(item).toHaveAttribute("href", href);
        expect(item.getAttribute("aria-current")).toBe(
          name === "Atlante immobiliare" ? "page" : null,
        );
      }
      expect(region.querySelectorAll('[aria-current="page"]')).toHaveLength(1);
    },
  );
});

describe("Section shortcuts alongside civic records", () => {
  it.each([
    [
      "incidenti stradali",
      "Sicurezza stradale",
      "/atlante-territoriale?tema=incidenti",
    ],
    ["appalti", "Contratti pubblici", "/contratti"],
    [
      "affitti",
      "Atlante immobiliare · Affitti",
      "/atlante-territoriale?tema=casa&mercato=rent",
    ],
    [
      "quotazioni OMI",
      "Atlante immobiliare",
      "/atlante-territoriale?tema=casa",
    ],
    ["Programma del sindaco", "Programma del sindaco", "/promessometro"],
    ["PNRR", "PNRR", "/pnrr"],
    ["fornitori", "Incarichi e consulenze", "/incarichimetro"],
    ["delibere", "Delibere e atti", "/delibere"],
  ])(
    "offers a direct, keyboard-accessible link for %s",
    async (query, label, href) => {
      render(<HomeSearch />);
      const field = screen.getByRole("searchbox");
      fireEvent.change(field, { target: { value: query } });
      const shortcut = screen.getByRole("link", {
        name: new RegExp(label + " Sezione"),
      });
      expect(shortcut).toHaveAttribute("href", href);
      await screen.findByText(
        "Suggerimenti disponibili",
        {},
        { timeout: 5000 },
      );
      expect(screen.getAllByRole("link").length).toBeLessThanOrEqual(3);
      fireEvent.keyDown(field, { key: "ArrowDown" });
      expect(shortcut).toHaveFocus();
      fireEvent.keyDown(shortcut, { key: "Escape" });
      expect(field).toHaveFocus();
      expect(field).toHaveValue(query);
      expect(screen.queryByRole("link")).toBeNull();
    },
  );

  it("does not leave an unrelated shortcut after editing or clearing a term", () => {
    render(<HomeSearch />);
    const field = screen.getByRole("searchbox");
    for (const query of ["casa", "casa xyz", "di", "atlante", ""]) {
      fireEvent.change(field, { target: { value: query } });
      expect(
        !!screen.queryByRole("link", { name: /Atlante immobiliare/ }),
      ).toBe(query === "casa");
    }
  });

  it("uses the same housing destination in global search", async () => {
    const previous = HTMLElement.prototype.scrollIntoView;
    HTMLElement.prototype.scrollIntoView = vi.fn();
    try {
      render(
        <CommandPalette open initialQuery="affitti" onOpenChange={vi.fn()} />,
      );
      await screen.findByText(/risultati nei dati pubblici/);
      expect(screen.queryByText("Continua la ricerca")).toBeNull();
      expect(screen.getAllByRole("option")).toHaveLength(1);
      expect(screen.queryByText(/Nessuna corrispondenza/)).toBeNull();
      const field = screen.getByRole("combobox");
      fireEvent.change(field, { target: { value: "fornitori" } });
      expect(
        await screen.findByRole("option", { name: /Contratti pubblici/ }),
      ).toBeVisible();
      expect(
        screen.getByRole("option", { name: /Incarichi e consulenze/ }),
      ).toBeVisible();
      expect(
        screen.queryByRole("option", { name: /Atlante immobiliare/ }),
      ).toBeNull();
      fireEvent.change(field, { target: { value: "affitti" } });
      fireEvent.click(
        await screen.findByRole("option", { name: /Atlante immobiliare/ }),
      );
      expect(window.location.pathname + window.location.search).toBe(
        "/atlante-territoriale?tema=casa&mercato=rent",
      );
    } finally {
      HTMLElement.prototype.scrollIntoView = previous;
    }
  });
});
