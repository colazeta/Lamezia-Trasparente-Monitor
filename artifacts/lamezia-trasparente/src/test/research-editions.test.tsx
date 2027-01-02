import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readResearchEditions, ResearchEditions } from "../components/opendata/ResearchEditions";

const first = {
  id: "istat-census-sections-lamezia-2023", title: "Sezioni censuarie", period: "2021 e 2023",
  version: "247886a9c489", bundleSha256: "3a497a1ce98ba185ab70e4c72b550ce35ad379ee0c0fc37ba8e2db6e2507f622",
};
const payload = { schemaVersion: 1, editions: [first] };

describe("Research editions", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("uses only validated identity and constructs content-addressed paths locally", () => {
    expect(readResearchEditions({ ...payload, editions: [{ ...first, distributions: { zip: "https://example.net" } }] })).toEqual([first]);
    for (const row of [{ ...first, id: "../bad" }, { ...first, bundleSha256: "x" }, { ...first, title: "" }]) {
      expect(() => readResearchEditions({ ...payload, editions: [row] })).toThrow();
    }
    expect(() => readResearchEditions({ ...payload, editions: [first, first] })).toThrow();
  });

  it("defers the catalogue and exposes immutable direct downloads, including two distinct versions", async () => {
    const second = { ...first, version: "000000000001", bundleSha256: "a".repeat(64) };
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ ...payload, editions: [first, second] }) }));
    vi.stubGlobal("fetch", fetchMock);
    render(<ResearchEditions />);
    expect(fetchMock).not.toHaveBeenCalled();
    const button = screen.getByRole("button", { name: "Edizioni conservate" });
    fireEvent.click(button);
    const results = await screen.findByRole("list", { name: "Edizioni di ricerca conservate" });
    expect(within(results).getAllByRole("listitem")).toHaveLength(2);
    expect(fetchMock).toHaveBeenCalledWith("/ricerca/edizioni/manifest.json", expect.any(Object));
    const links = within(results).getAllByRole("link", { name: /^ZIP ·/ });
    expect(links[0]).toHaveAttribute("href", "/ricerca/edizioni/" + first.id + "/" + first.bundleSha256 + "/" + first.id + ".zip");
    expect(links[1]).toHaveAttribute("href", "/ricerca/edizioni/" + second.id + "/" + second.bundleSha256 + "/" + second.id + ".zip");
    const receipt = within(results).getAllByRole("link", { name: /^Ricevuta ·/ })[0];
    expect(receipt).toHaveAttribute("target", "_blank");
    expect(receipt).not.toHaveAttribute("download");
    fireEvent.click(button);
    expect(results).not.toBeVisible();
  });

  it("reports an unavailable or malformed catalogue without displaying a false archive", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ editions: [{}] }) })));
    render(<ResearchEditions />);
    fireEvent.click(screen.getByRole("button", { name: "Edizioni conservate" }));
    expect(await screen.findByText("Archivio non disponibile.")).toBeVisible();
    expect(screen.queryByRole("list", { name: "Edizioni di ricerca conservate" })).not.toBeInTheDocument();
  });
});
