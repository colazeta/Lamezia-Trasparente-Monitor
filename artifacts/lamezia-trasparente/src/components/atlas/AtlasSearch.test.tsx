import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ATLANTE_INDICATORS,
  type AtlanteFeature,
} from "@/data/atlanteTerritoriale";
import { AtlasSearch } from "./AtlasSearch";

function feature(id: string, place: string): AtlanteFeature {
  return {
    type: "Feature",
    geometry: null,
    properties: {
      sezione_censimento_id: id,
      istat_location_2021: { loc21_id: place, tipo_loc: 1 },
    },
  };
}

function setup() {
  const handlers = {
    onIndicator: vi.fn(),
    onLocality: vi.fn(),
    onSelect: vi.fn(),
    onStreet: vi.fn(),
  };
  render(
    <AtlasSearch
      features={[
        feature("0791600000470", "07916010005"),
        feature("0791600000001", "07916010009"),
        feature("0791600000011", "07916010011"),
      ]}
      indicators={ATLANTE_INDICATORS}
      {...handlers}
    />,
  );
  const field = screen.getByLabelText(
    "Cerca via, località, sezione o indicatore",
  );
  const type = (value: string) =>
    fireEvent.change(field, { target: { value } });
  return { field, type, ...handlers };
}

describe("AtlasSearch", () => {
  it("only offers shortcuts for represented localities and restores the input on Escape", () => {
    const { field } = setup();
    fireEvent.focus(field);
    expect(screen.queryByText("Nicastro-Sambiase")).toBeNull();
    const first = screen.getByRole("button", {
      name: "Santa Eufemia Lamezia Località",
    });
    fireEvent.keyDown(field, { key: "ArrowDown" });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: "Escape" });
    expect(first).not.toBeInTheDocument();
    expect(field).toHaveFocus();
  });

  it("ranks short section numbers, accepts full codes and keeps leading zeros", () => {
    const { type, field, onSelect } = setup();
    type("1");
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onSelect).toHaveBeenLastCalledWith("0791600000001");
    type("sezione 470");
    fireEvent.click(
      screen.getByRole("button", { name: "Area censuaria 0470 Sezione" }),
    );
    expect(onSelect).toHaveBeenLastCalledWith("0791600000470");
    type("0791600000011");
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onSelect).toHaveBeenLastCalledWith("0791600000011");
    expect(field).toHaveValue("");
  });

  it("handles accents, abbreviated streets, indicator categories and approximate locations", () => {
    const { field, type, onLocality, onStreet, onIndicator, onSelect } =
      setup();
    type("san mina");
    fireEvent.click(screen.getByRole("button", { name: "San Minà Località" }));
    expect(onLocality).toHaveBeenCalledWith("07916010009");
    type("corso nicotera");
    expect(screen.getByRole("link", { name: /ANNCSU/ })).toHaveAttribute(
      "href",
      expect.stringContaining("dati.gov.it/"),
    );
    expect(
      screen.getByText(/senza attribuzione alle sezioni/),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", {
        name: "CORSO GIOVANNI NICOTERA Via · circa",
      }),
    );
    expect(onStreet).toHaveBeenCalledWith(
      expect.objectContaining({ name: "CORSO GIOVANNI NICOTERA" }),
    );
    expect(onSelect).not.toHaveBeenCalled();
    type("densita");
    expect(fireEvent.keyDown(field, { key: "Enter" })).toBe(false);
    expect(onIndicator).toHaveBeenCalledWith("residenti-per-kmq");
  });

  it("allows results beyond the first batch and resets the search on a miss", () => {
    const { field, type, onStreet } = setup();
    type("via");
    const count = () =>
      within(screen.getByRole("search")).getAllByRole("button", {
        name: /Via · circa/,
      }).length;
    expect(count()).toBe(8);
    fireEvent.click(screen.getByRole("button", { name: /Altri risultati/ }));
    expect(count()).toBe(16);
    type("zzzzqx");
    expect(screen.getByRole("status")).toHaveTextContent(/indice parziale/);
    fireEvent.keyDown(field, { key: "Enter" });
    expect(onStreet).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cancella ricerca" }));
    expect(field).toHaveValue("");
    expect(field).toHaveFocus();
  });
});
