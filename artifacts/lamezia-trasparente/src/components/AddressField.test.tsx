import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AddressField } from "./AddressField";

describe("AddressField", () => {
  it("apre un indirizzo completo", () => {
    render(<AddressField url="https://example.test/api/catalog.jsonld" name="Catalogo" open />);
    expect(screen.getByRole("link", { name: /Catalogo/ })).toHaveAttribute(
      "href",
      "https://example.test/api/catalog.jsonld",
    );
  });

  it("mostra le graffe di un modello e non lo apre", () => {
    render(
      <AddressField
        url="https://example.test/api/datasets/%7Bid%7D/dcat.jsonld"
        name="Dataset"
        open
      />,
    );
    expect(screen.getByText("/api/datasets/{id}/dcat.jsonld")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("button", { name: "Copia indirizzo: Dataset" })).toBeInTheDocument();
  });
});
