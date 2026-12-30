import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import axe from "axe-core";
import { Themes } from "@/pages/Themes";
import { comparisonCsv } from "@/components/territory/TerritoryBoard";
import { territoryProfile } from "@/lib/territoryMemory";
import { buildCivicIndex } from "../../../../lib/civic-atlas/src";

vi.mock("@/lib/civicAtlas", async (original) => ({
  ...(await original<typeof import("@/lib/civicAtlas")>()),
  useCivicAtlas: () => ({ data: index, refreshing: false }),
}));

const fronti = "loc:07916010005";
const evidence = {
  href: "/consiglio",
  date: "2026-04-04",
  sources: [{ label: "Fonte comunale", url: "https://example.org/fonte" }],
};
const meeting = {
  ...evidence,
  kind: "consiglio" as const,
  relations: ["seduta:unica"],
};
const index = buildCivicIndex(
  [
    {
      ...meeting,
      id: "seduta:unica:odg:1",
      title: "Palestra a Fronti",
      sessionEvidence: "agenda",
    },
    {
      ...meeting,
      id: "seduta:unica:odg:2",
      title: "Scuole di Fronti",
      sessionEvidence: "discussion",
    },
    {
      ...evidence,
      id: "proposta:fronti",
      kind: "proposta",
      title: "Scuolabus a Fronti",
      proponent: "Gruppo consiliare",
    },
    {
      ...evidence,
      id: "segnalazione:fronti",
      kind: "segnalazione",
      title: "Marciapiedi di Fronti",
      firstReported: "2026-03-02",
      reportStatus: "In verifica",
    },
    ...Array.from({ length: 4 }, (_, i) => ({
      ...evidence,
      id: "delibera:" + i,
      kind: "delibera" as const,
      title: "Delibera a Nicastro " + i,
      date: i === 0 ? "2025-03-21" : evidence.date,
    })),
    ...Array.from({ length: 3 }, (_, i) => ({
      ...evidence,
      id: "proposta:" + i,
      kind: "proposta" as const,
      title: "Proposta a Nicastro " + i,
    })),
  ],
  "test",
);

const area = (population: number) => ({
  population,
  previous: null,
  children: null,
  seniors: null,
  sections: 1,
  covered: 1,
  previousCovered: 0,
  matched: 0,
  comparablePopulation: null,
  comparablePrevious: null,
});
index.population = {
  city: area(800),
  byPlace: { [fronti]: area(100), "loc:07916010008": area(700) },
  source: { url: "https://example.org/istat", label: "Censimento" },
};

afterEach(() => window.history.replaceState({}, "", "/"));
function openAtlas(search = "") {
  window.history.replaceState({}, "", "/temi" + search);
  return render(<Themes />);
}
function change(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}
const profile = () =>
  within(screen.getByRole("region", { name: "Memoria amministrativa" }));
const audit = async (container: HTMLElement) => {
  const { violations } = await axe.run(container, {
    rules: { "color-contrast": { enabled: false } },
  });
  expect(violations).toEqual([]);
};

describe("Memoria amministrativa", () => {
  it("counts a meeting once, opens both references and returns to the local register", async () => {
    const { container } = openAtlas("?anno=2026");
    change("Luogo", fronti);
    const attention = profile().getByRole("button", { name: /Atti e sedute/ });
    expect(within(attention).getByText("1")).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(4);
    expect(
      profile().getByText(/Base insufficiente per il confronto/),
    ).toBeVisible();
    fireEvent.click(attention);
    expect(
      screen.getByRole("heading", { name: "Atti e sedute" }),
    ).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(
      screen.getByText("In agenda · discussione da verificare"),
    ).toBeVisible();
    expect(screen.getByText("Discussione documentata")).toBeVisible();
    expect(
      screen.getByRole("link", { name: /Vedi sulla mappa/ }),
    ).toHaveAttribute(
      "href",
      "/atlante-territoriale?anno=2026&luogo=loc%3A07916010005&menzioni=1",
    );
    await audit(container);
    fireEvent.click(
      profile().getByRole("button", { name: /Discussioni documentate 1/ }),
    );
    expect(screen.getByRole("article")).toHaveTextContent("Scuole di Fronti");
    fireEvent.click(
      screen.getByRole("button", { name: "Tutti i riferimenti" }),
    );
    expect(screen.getAllByRole("article")).toHaveLength(4);
    expect(screen.getByText(/Gruppo consiliare/)).toBeVisible();
    expect(
      screen.getByText(
        /In verifica · Prima segnalazione pubblica del 2 mar 2026/,
      ),
    ).toBeVisible();
    expect(Object.fromEntries(new URLSearchParams(location.search))).toEqual({
      anno: "2026",
      luogo: fronti,
    });
  });
  it("keeps the comparison base when searching and suppresses gaps for a filtered sample below threshold", async () => {
    const { container } = openAtlas("?luogo=" + fronti);
    expect(profile().getByText("-20 p.p.")).toBeVisible();
    expect(profile().getByText("+7,5 p.p.")).toBeVisible();
    fireEvent.click(
      profile().getByRole("link", { name: /Confronta località/ }),
    );
    expect(screen.getByLabelText("Livello territoriale")).toHaveValue(
      "localita",
    );
    expect(screen.getByLabelText("Indicatore")).toHaveValue("populationGap");
    change("Cerca un luogo", "frónti");
    const result = () => screen.getByRole("link", { name: /^Fronti/ });
    expect(result()).toHaveTextContent("+7,5 p.p.");
    change("Indicatore", "perThousand");
    expect(within(result()).getByText("10")).toBeVisible();
    change("Indicatore", "demandGap");
    expect(result()).toHaveTextContent("-20 p.p.");
    expect(screen.getByRole("button", { name: "Scarica CSV" })).toBeEnabled();
    await audit(container);
    change("Anno", "2026");
    expect(result()).toHaveTextContent("n.d.");
    expect(
      screen.getByText(/Base insufficiente o non confrontabile/),
    ).toHaveTextContent("almeno 5 unità");
    change("Tema", "scuola_educazione");
    fireEvent.click(result());
    expect(screen.getByLabelText("Luogo")).toHaveValue(fronti);
    expect(screen.getByLabelText("Tema")).toHaveValue("scuola_educazione");
    expect(
      screen.getByRole("link", { name: /Scuole di Fronti/ }),
    ).toBeVisible();
    expect(
      screen.queryByRole("link", { name: /Marciapiedi di Fronti/ }),
    ).toBeNull();
    expect(new URLSearchParams(location.search).get("anno")).toBe("2026");
    expect(profile().queryByText(/p\.p\.$/)).toBeNull();
  });
  it("also opens areas with no recorded references and distinguishes them from a failed search", () => {
    openAtlas();
    fireEvent.click(screen.getByRole("link", { name: "Confronta territori" }));
    expect(screen.getByLabelText("Livello territoriale")).toHaveValue(
      "quartieri",
    );
    expect(
      screen.queryByRole("option", { name: "Attenzione e residenti" }),
    ).toBeNull();
    change("Livello territoriale", "localita");
    change("Cerca un luogo", "Zangarona");
    const toggle = screen.getByLabelText("Solo con riferimenti");
    fireEvent.click(toggle);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Nessun luogo corrispondente",
    );
    expect(screen.getByRole("button", { name: "Scarica CSV" })).toBeDisabled();
    fireEvent.click(toggle);
    fireEvent.click(
      screen.getByRole("link", { name: /Zangarona.*Nessun riferimento/ }),
    );
    expect(screen.getByLabelText("Luogo")).toHaveDisplayValue("Zangarona");
    expect(
      profile().getByText(/Nessun riferimento locale nell’archivio/),
    ).toBeVisible();
    expect(
      profile().getByRole("button", { name: /Atti e sedute/ }),
    ).toBeDisabled();
    expect(
      profile().getByRole("button", { name: /Fondi PNRR/ }),
    ).toHaveTextContent("n.d.");
  });
  it("opens on the zones of the catalogue when the edition has them", () => {
    const bella = "zona:bella";
    index.zones = {
      places: {
        [bella]: {
          id: bella,
          label: "Bella",
          kind: "zona",
          confidence: "alta",
          source: "Catalogo delle zone",
        },
      },
      population: { [bella]: area(3528) },
      links: { [fronti]: [[bella, 1]] },
    };
    try {
      openAtlas("?vista=territori");
      expect(screen.getByLabelText("Livello territoriale")).toHaveValue("zone");
      fireEvent.click(screen.getByRole("link", { name: /^Bella/ }));
      expect(screen.getByLabelText("Luogo")).toHaveDisplayValue("Bella");
      expect(screen.getByRole("link", { name: "Apri la zona" })).toHaveAttribute(
        "href",
        "/zone/bella",
      );
      // Inside a zone the ranking lists the places its records name.
      expect(screen.getByRole("heading", { name: "Luoghi" })).toBeVisible();
      expect(screen.getAllByRole("article")).toHaveLength(4);
    } finally {
      delete index.zones;
    }
  });
  it("exports the filtered profile, decimal shares and missing values, escaping spreadsheet formulas", () => {
    const query = new URLSearchParams(
      "vista=territori&livello=localita&misura=demandGap&anno=2026&cercaArea=fronti",
    );
    const p = territoryProfile(index, query, fronti);
    const [header, line] = comparisonCsv([p], query).split("\r\n");
    const values = line.split(";");
    const field = (key: string) =>
      values[header.split(";").indexOf('"' + key + '"')];
    expect(field("riferimenti")).toBe("4");
    expect(field("atti_sedute")).toBe("1");
    expect(field("richieste")).toBe("2");
    expect(field("quota_residenti_pct")).toBe("12,5");
    expect(field("divario_richieste_pp")).toBe("");
    expect(field("profilo_filtrato")).toBe(
      '"/temi?anno=2026&luogo=loc%3A07916010005"',
    );
    const unsafe = { ...p, place: { ...p.place, label: '=A1;"riga"' } };
    expect(comparisonCsv([unsafe], query)).toContain('"\'=A1;""riga"""');
  });
});
