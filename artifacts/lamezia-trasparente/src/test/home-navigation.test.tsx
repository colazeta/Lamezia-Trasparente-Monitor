import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeSearch } from "@/components/home/HomeSearch";
import { HomeAtlases } from "@/components/home/HomeAtlases";
import { HomeVocabolario } from "@/components/home/HomeVocabolario";
import { CommandPalette } from "@/components/search/CommandPalette";
import { Home } from "@/pages/Home";
import { AtlanteMobilita } from "@/pages/mobilita/Views";

const destinations = [
  ["Atlante dei temi", "/temi"],
  ["Atlante territoriale", "/atlante-territoriale"],
  ["Atlante immobiliare", "/atlante-territoriale?tema=casa"],
  ["Osservatorio ambientale", "/atlante-territoriale?tema=ambiente"],
  ["Sicurezza stradale", "/atlante-territoriale?tema=incidenti"],
  ["Atlante elettorale", "/atlante-elettorale"],
  ["Atlante della mobilità", "/atlante-mobilita"],
  ["Lamezia ciclabile", "/lamezia-ciclabile"],
  ["Lamezia di notte", "/atlante-notturno"],
];

function expectAtlasGroups(container: HTMLElement) {
  const groups = [
    [
      "Territorio e ambiente",
      [
        "/atlante-territoriale",
        "/atlante-territoriale?tema=casa",
        "/atlante-territoriale?tema=ambiente",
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

describe("Atlases in their collection and in the mobility views", () => {
  it("links the bus diagram, travel times and cycling atlas without changing their routes", async () => {
    window.history.replaceState({}, "", "/atlante-mobilita?vista=schema");
    render(<AtlanteMobilita />);
    expect(
      await screen.findByRole("heading", { name: "Lamezia in autobus" }, { timeout: 10000 }),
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
    render(<HomeVocabolario />);
    const link = screen.getByRole("link", { name: /Vocabolario lametino/ });
    expect(link).toHaveAttribute("href", "/vocabolario");
    expect(
      screen.getByRole("link", { name: "Proverbi e modi di dire" }),
    ).toHaveAttribute("href", "/vocabolario?vista=proverbi");
    expect(link.querySelector("img")).toHaveAttribute("loading", "lazy");
  });

  it("keeps all atlas links visible without an API and labels the estimated boundaries", () => {
    render(<HomeAtlases />);
    const nav = screen.getByRole("navigation", {
      name: "Gli atlanti di Lamezia",
    });
    expectAtlasGroups(nav);
    for (const [name, href] of destinations) {
      const link = within(nav).getByRole("link", { name: new RegExp(name) });
      expect(link).toHaveAttribute("href", href);
    }
    expect(within(nav).getByText(/Confini stimati/)).toBeVisible();
  });

  it("sends a shared link to the atlases of the old home to their collection", async () => {
    window.history.replaceState({}, "", "/#atlanti");
    vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
    render(<Home />);
    await waitFor(() =>
      expect(window.location.pathname).toBe("/esplora/mappe"),
    );
  });
});

describe("Section shortcuts alongside civic records", () => {
  it.each([
    [
      "incidenti stradali",
      "Sicurezza stradale",
      "/atlante-territoriale?tema=incidenti",
    ],
    ["incendi ex sir", "Osservatorio ambientale", "/atlante-territoriale?tema=ambiente"],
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
    ["fornitori", "Fornitori e incarichi", "/incarichimetro"],
    ["delibere", "Delibere e atti", "/delibere"],
    ["paese di nascita", "Paese di nascita", "/opendata?tema=population-society&dataset=lamezia-demographic-trend#paese-nascita"],
    ["cittadinanza straniera", "Cittadinanza dei residenti", "/opendata?tema=population-society&dataset=lamezia-demographic-trend#cittadinanza"],
    ["chi gestisce il sito?", "Chi siamo", "/chi-siamo"],
    ["quanto sono aggiornati i dati", "Stato delle fonti", "/stato-monitoraggio"],
    ["cosa c’è di nuovo?", "Novità", "/novita"],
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
        { timeout: 10000 },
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

  it("expires the school shortcut at Rome midnight while suggestions stay open", () => {
    vi.useFakeTimers({toFake:["Date","setTimeout","clearTimeout"]});
    vi.setSystemTime(new Date("2027-02-16T23:59:59+01:00"));
    const {unmount}=render(<HomeSearch/>);
    try {
      const field=screen.getByRole("searchbox");
      fireEvent.change(field,{target:{value:"iscrizioni scolastiche"}});
      expect(screen.getByRole("link",{name:/Iscrizioni scolastiche 2027\/2028/})).toHaveAttribute("href","/avvisi#iscrizioni-scuola-2027-2028");
      act(()=>vi.advanceTimersByTime(1000));
      expect(screen.queryByRole("link",{name:/Iscrizioni scolastiche/})).toBeNull();
    } finally {unmount();vi.useRealTimers();}
  });

  it("blocks an expired home shortcut before a suspended timer has run", () => {
    vi.useFakeTimers({toFake:["Date","setTimeout","clearTimeout"]});
    vi.setSystemTime(new Date("2027-02-16T23:59:59+01:00"));
    const {unmount}=render(<HomeSearch/>);
    const previousUrl=window.location.href;
    try {
      fireEvent.change(screen.getByRole("searchbox"),{target:{value:"iscrizioni scolastiche"}});
      const link=screen.getByRole("link",{name:/Iscrizioni scolastiche 2027\/2028/});
      vi.setSystemTime(new Date("2027-02-17T00:00:00+01:00"));
      expect(fireEvent.click(link)).toBe(false);
      expect(window.location.href).toBe(previousUrl);
      expect(screen.queryByRole("link",{name:/Iscrizioni scolastiche/})).toBeNull();
    } finally {unmount();vi.useRealTimers();}
  });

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
        screen.getByRole("option", { name: /Fornitori e incarichi/ }),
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
