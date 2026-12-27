import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ATLANTE_INDICATORS,
  buildAtlanteDistribution,
  getSectionId,
  type AtlanteFeature,
} from "@/data/atlanteTerritoriale";
import { AreaDetail } from "./AreaDetail";

function section(
  code: string,
  previous: number | null,
  current: number,
): AtlanteFeature {
  return {
    type: "Feature",
    geometry: null,
    properties: {
      sezione_censimento_id: "079160000" + code,
      matched_istat_2021_variables: previous !== null,
      indicators_istat_2021: { pop21: previous },
      matched_istat_2023_variables: true,
      indicators_istat_2023: { p1: current },
    },
  };
}

function fixture() {
  const features = [
    section("0001", 10, 5),
    section("0002", 7, 7),
    section("0003", 3, 5),
    section("0470", null, 404),
  ];
  return {
    features,
    feature: features[3],
    pinned: features.slice(0, 3),
    activeIndicator: ATLANTE_INDICATORS.find(
      (d) => d.id === "variazione-residenti",
    )!,
    availableIndicators: ATLANTE_INDICATORS.filter(
      (d) => d.categoryId === "popolazione",
    ),
    summary: buildAtlanteDistribution([-5, 0, 2, null]),
    official: true,
    onToggle: vi.fn(),
    onClose: vi.fn(),
    onSectionSelect: vi.fn(),
    onIndicatorSelect: vi.fn(),
  };
}

describe("Navigazione tra le aree censuarie", () => {
  it("richiama una sezione fissata e mantiene distinti zero e assenza nel confronto", () => {
    const props = fixture();
    render(<AreaDetail {...props} />);
    const comparison = within(
      screen.getByRole("region", { name: "Confronto tra sezioni" }),
    );
    expect(
      screen.getByRole("button", { name: "Tre sezioni fissate" }),
    ).toBeDisabled();
    expect(comparison.getByText("Con dato 3 su 4")).toBeInTheDocument();
    fireEvent.click(comparison.getByText("Confronta tutti gli indicatori"));
    const row = comparison.getByRole("row", { name: /Variazione residenti/ });
    expect(
      within(row)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["-5", "0", "2", "—"]);
    fireEvent.click(
      comparison.getByRole("button", {
        name: "Mostra sulla mappa Area censuaria 0001",
      }),
    );
    expect(props.onSectionSelect).toHaveBeenCalledWith(
      getSectionId(props.features[0]),
    );
    expect(props.onToggle).not.toHaveBeenCalled();
  });

  it("cambia indicatore dalla scheda e sposta il focus sulla nuova area", () => {
    const props = fixture();
    const { rerender } = render(<AreaDetail {...props} pinned={[]} />);
    fireEvent.click(screen.getByText("Altri indicatori"));
    fireEvent.click(
      screen.getByRole("button", { name: /Popolazione residente/ }),
    );
    expect(props.onIndicatorSelect).toHaveBeenCalledWith(
      "popolazione-residente",
    );
    expect(
      screen.getByRole("heading", { name: "Area censuaria 0470" }),
    ).toHaveFocus();
    fireEvent.click(screen.getByText("Cerca un’area"));
    const field = screen.getByRole("searchbox");
    fireEvent.change(field, { target: { value: "0002" } });
    fireEvent.keyDown(field, { key: "Enter" });
    expect(props.onSectionSelect).toHaveBeenCalledWith(
      getSectionId(props.features[1]),
    );
    rerender(<AreaDetail {...props} feature={props.features[1]} pinned={[]} />);
    expect(
      screen.getByRole("heading", { name: "Area censuaria 0002" }),
    ).toHaveFocus();
    expect(
      screen.getByText("Cerca un’area").closest("details"),
    ).not.toHaveAttribute("open");
    expect(screen.getByText(/Zero è un valore reale/)).toBeInTheDocument();
  });
});
