import { fireEvent, render, screen, within } from "@testing-library/react";
import { MapContainer } from "react-leaflet";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CivicControls,
  CivicMarkers,
  CivicProfile,
  CivicSection,
  groupCivicPlaces,
  useCivicLayer,
} from "@/components/atlas/CivicMapLayer";
import type { CivicIndex, CivicRecord } from "@/lib/civicAtlas";

vi.mock("@/lib/civicAtlas", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/civicAtlas")>()),
  useCivicAtlas: (enabled: boolean) => ({
    data: enabled ? data : undefined,
    isError: false,
  }),
}));

const locality = "loc:07916010005";
const building = "edificio:test";
const section = "0791600000001";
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
const data: CivicIndex = {
  version: "1+test",
  sourceHash: "test",
  places: {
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
};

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

afterEach(() => window.history.replaceState({}, "", "/"));

describe("Riferimenti nell’Atlante territoriale", () => {
  it("counts a record only once under the locality and never allocates it to every census section", () => {
    const index = groupCivicPlaces(data, { anno: "", argomento: "" });
    expect(index.groups.get(locality)?.records).toHaveLength(2);
    expect(index.groups.has("sez:" + section)).toBe(false);
    render(<Harness />);
    expect(
      screen.getByText(/Nessun riferimento specifico alla sezione/),
    ).toBeVisible();
    fireEvent.click(
      screen.getByRole("button", { name: /Intera località · Fronti 2/ }),
    );
    const panel = within(
      screen.getByRole("complementary", { name: "Riferimenti del luogo" }),
    );
    expect(panel.getByText("2 riferimenti")).toBeVisible();
    expect(panel.getByText("Riferimenti per anno")).toBeVisible();
    expect(panel.getByRole("link", { name: /Deliberato 1/ })).toHaveAttribute(
      "href",
      "/temi?luogo=loc%3A07916010005&fase=deliberato",
    );
    expect(panel.getByText("Area collegata")).toBeVisible();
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
  });
});
