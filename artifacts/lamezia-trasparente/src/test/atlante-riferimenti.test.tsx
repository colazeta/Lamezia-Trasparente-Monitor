import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { MapContainer } from "react-leaflet";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CivicControls,
  CivicMarkers,
  CivicProfile,
  CivicSection,
  groupCivicPlaces,
  uniqueCivicStreet,
  useCivicLayer,
} from "@/components/atlas/CivicMapLayer";
import type { CivicIndex, CivicRecord } from "@/lib/civicAtlas";
import { withZones } from "@/lib/civicZones";

vi.mock("@/lib/civicAtlas", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/civicAtlas")>()),
  useCivicAtlas: (enabled: boolean) => ({
    data: enabled ? archive : undefined,
    isError: false,
  }),
}));

const locality = "loc:07916010005";
const building = "edificio:test";
const section = "0791600000053";
const proposal: CivicRecord = {
  id: "proposta:A",
  title: "Nuova scuola",
  kind: "proposta",
  date: "2025-01-03",
  href: "/proposte-civiche",
  sources: [{ url: "/fonte", label: "Fonte" }],
  themes: [
    { id: "scuola", label: "Scuola", confidence: "high", evidence: "scuola" },
  ],
  placeIds: [locality, building],
  placeConfidence: { [locality]: "alta", [building]: "media" },
  phase: "proposto",
  phaseEvidence: "Proposta",
};
const data: CivicIndex = withZones({
  version: "1+test",
  sourceHash: "test",
  places: {
    ["sez:" + section]: {
      id: "sez:" + section,
      label: "Sezione 53",
      kind: "microarea",
      sectionId: section,
      confidence: "alta",
      source: "ISTAT",
      parentId: locality,
    },
    [locality]: {
      id: locality,
      label: "Fronti",
      kind: "frazione",
      confidence: "alta",
      source: "ISTAT",
      bounds: [
        [38.98, 16.3],
        [38.99, 16.32],
      ],
    },
    [building]: {
      id: building,
      label: "Scuola di prova",
      kind: "edificio",
      confidence: "media",
      source: "Comune",
      parentId: locality,
      sectionId: section,
      lat: 38.985,
      lon: 16.31,
    },
  },
  sections: { [section]: ["sez:" + section, locality] },
  records: [
    {
      ...proposal,
      id: "delibera:B",
      kind: "delibera",
      title: "Approvazione progetto",
      phase: "deliberato",
      date: "2026-03-04",
      placeIds: [building],
      placeConfidence: { [building]: "alta" },
    },
    proposal,
  ],
});
let archive = data;

function Harness() {
  const model = useCivicLayer(true, true);
  const choose = (id: string) => {
    model.toggle(true);
    model.select(id);
  };
  return (
    <>
      <CivicControls model={model} choose={choose} />
      {model.enabled && (
        <MapContainer center={[38.985, 16.31]} zoom={12}>
          <CivicMarkers model={model} choose={choose} />
        </MapContainer>
      )}
      {model.selectedId ? (
        <CivicProfile model={model} close={() => model.select("")} />
      ) : (
        <CivicSection model={model} choose={choose} section={section} />
      )}
    </>
  );
}

afterEach(() => {
  cleanup();
  archive = data;
  window.history.replaceState({}, "", "/");
});

describe("Riferimenti nell’Atlante territoriale", () => {
  it("counts a record only once under its zone and never allocates it to every census section", () => {
    const index = groupCivicPlaces(data, { anno: "", argomento: "" });
    expect(index.groups.get("zona:fronti")?.records).toHaveLength(2);
    expect(index.groups.get(locality)?.records).toHaveLength(2);
    expect(index.groups.has("sez:" + section)).toBe(false);
    render(<Harness />);
    expect(
      screen.getByText(/Nessun riferimento specifico alla sezione/),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Confronta i territori" }),
    ).toHaveAttribute("href", "/temi?vista=territori");
    expect(
      screen.getByRole("link", { name: /Scheda della sezione/ }),
    ).toHaveAttribute("href", "/temi?luogo=sez%3A0791600000053");
    expect(
      screen.getByRole("link", { name: "Confronta le sezioni" }),
    ).toHaveAttribute(
      "href",
      "/temi?vista=territori&luogo=sez%3A0791600000053&livello=sezioni",
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Intera zona · Fronti 2/ }),
    );
    const panel = within(
      screen.getByRole("complementary", { name: "Riferimenti del luogo" }),
    );
    expect(panel.getByText("2 riferimenti")).toBeVisible();
    expect(
      panel.getByRole("heading", { name: "Memoria amministrativa" }),
    ).toBeVisible();
    expect(
      panel.getByText("Atti e sedute").nextElementSibling,
    ).toHaveTextContent("1");
    expect(
      panel.getByText("Richieste civiche").nextElementSibling,
    ).toHaveTextContent("1");
    expect(
      panel.getByText("Lotti conclusi").nextElementSibling,
    ).toHaveTextContent("0");
    expect(panel.queryByText("Quota di attenzione")).toBeNull();
    expect(panel.queryByText(/Fondi PNRR collegati/)).toBeNull();
    expect(panel.getByText("Riferimenti per anno")).toBeVisible();
    expect(panel.getByRole("link", { name: /Deliberato 1/ })).toHaveAttribute(
      "href",
      "/temi?luogo=zona%3Afronti&fase=deliberato",
    );
    // Nella zona ogni atto dice quale luogo la lega alla fonte.
    expect(panel.getByText("Scuola di prova")).toBeVisible();
    expect(panel.getByText("Fronti, Scuola di prova")).toBeVisible();
  });
  it("preserves filters from the themes atlas through marker selection and on the way back", () => {
    window.history.replaceState(
      {},
      "",
      "/atlante-territoriale?menzioni=1&argomento=scuola&anno=2025&tipo=proposta&mese=2025-01&ambito=diretto",
    );
    render(<Harness />);
    expect(
      screen.getByRole("checkbox", { name: "Menzioni nei documenti" }),
    ).toBeChecked();
    // Two co-located points, both still reachable by keyboard from the dropdown.
    expect(
      screen.getAllByRole("button", { name: / · 1 riferimento$/ }),
    ).toHaveLength(1);
    fireEvent.keyDown(
      screen.getByRole("button", { name: / · 1 riferimento$/ }),
      { key: "Enter" },
    );
    expect(screen.getByRole("heading", { name: "Fronti" })).toHaveFocus();
    fireEvent.change(screen.getByLabelText("Luoghi citati nei documenti"), {
      target: { value: building },
    });
    const panel = within(screen.getByRole("complementary"));
    expect(panel.getByText("Nuova scuola")).toBeVisible();
    expect(panel.queryByText("Approvazione progetto")).toBeNull();
    expect(panel.getByRole("link", { name: /Tutte le fonti/ })).toHaveAttribute(
      "href",
      "/temi?luogo=edificio%3Atest&argomento=scuola&anno=2025&tipo=proposta&mese=2025-01&ambito=diretto",
    );
    expect(
      panel.getByRole("link", { name: "Confronta i territori" }),
    ).toHaveAttribute(
      "href",
      "/temi?argomento=scuola&anno=2025&tipo=proposta&mese=2025-01&ambito=diretto&vista=territori&luogo=edificio%3Atest&livello=edifici",
    );
    fireEvent.click(screen.getByText("Rimuovi filtri"));
    fireEvent.change(screen.getByLabelText("Anno delle menzioni"), {
      target: { value: "2026" },
    });
    expect(panel.getByText("Approvazione progetto")).toBeVisible();
  });
  it("opens the place in the deep link and reports the absence of a match without changing focus", () => {
    window.history.replaceState(
      {},
      "",
      "/atlante-territoriale?luogo=edificio%3Atest&anno=2024",
    );
    render(<Harness />);
    expect(
      screen.getByRole("heading", { name: "Scuola di prova" }),
    ).toHaveFocus();
    expect(screen.getByText("0 riferimenti")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Scuola di prova · 0 riferimenti" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Atti e sedute")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Confronta i territori" }),
    ).toHaveAttribute(
      "href",
      "/temi?anno=2024&vista=territori&luogo=edificio%3Atest&livello=edifici",
    );
  });
  it("uses the complete ANNCSU register for uncited streets and rejects homonyms", () => {
    const street = {
      ...data.places[building],
      kind: "strada" as const,
      label: "VIA DI PROVA",
      id: "anncsu:1",
    };
    const duplicate = { ...street, id: "anncsu:2" };
    const places = { ...data.places, [street.id]: street };
    expect(uniqueCivicStreet({ ...data, places }, street.label)).toEqual(
      street,
    );
    expect(
      uniqueCivicStreet(
        { ...data, places: { ...places, [duplicate.id]: duplicate } },
        street.label,
      ),
    ).toBeUndefined();
  });
  it("shows a supported difference in percentage points and distinguishes funding from expenditure", () => {
    const other = "loc:2";
    const series = (r: CivicRecord, countHere: number) =>
      Array.from({ length: 5 }, (_, i) => ({
        ...r,
        id: r.id + i,
        placeIds: [i < countHere ? locality : other],
      }));
    archive = {
      ...data,
      places: {
        ...data.places,
        [other]: {
          ...data.places[locality],
          id: other,
          label: "Seconda località",
        },
      },
      records: [
        ...series(data.records[0], 2),
        ...series(proposal, 3),
        {
          ...proposal,
          id: "progetto:A",
          kind: "progetto",
          phase: "finanziato",
          funding: {
            cup: "A",
            funded: 15000,
            paid: 49,
            asOf: "2025-01-03",
            source: proposal.sources[0],
          },
        },
      ],
    };
    window.history.replaceState(
      {},
      "",
      "/atlante-territoriale?luogo=loc%3A07916010005",
    );
    render(<Harness />);
    const panel = within(screen.getByRole("complementary"));
    expect(panel.getByText("Quota di attenzione")).toBeVisible();
    expect(
      panel.getByText("Rispetto alla quota di richieste"),
    ).toHaveTextContent("-20 p.p.");
    expect(panel.queryByText("Rispetto alla quota di residenti")).toBeNull();
    expect(panel.getByText("Fondi PNRR collegati")).toHaveTextContent(
      "15.000,00 €",
    );
    fireEvent.click(panel.getByText("Come leggere i valori"));
    expect(panel.getByText(/non misura la spesa nel periodo/)).toBeVisible();
  });
});
