import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContractsPublicSnapshot, parsePublicContractSnapshot } from "@/pages/contracts/ContractsPublicSnapshot";

const fixture = {
  schemaVersion: "lamezia-contracts-multisource.v1",
  source: { scope: "known-public-sources" },
  generatedAt: "2026-12-19T13:00:00Z",
  coverage: { multiSourceContracts: 2, unionInvariantSatisfied: true },
  contracts: [
    { cig: "B123456789", title: "Lavori scuola", cup: "C86F24000150006" },
    { cig: "B234567890", title: "Manutenzione strade" },
  ],
};
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/contratti");
  vi.unstubAllGlobals();
});

describe("Copia pubblica Contratti", () => {
  it("riconcilia i CIG e rifiuta pubblicazioni incomplete o duplicate", () => {
    expect(parsePublicContractSnapshot(fixture).rows).toHaveLength(2);
    expect(() => parsePublicContractSnapshot({ ...fixture, contracts: [fixture.contracts[0]] })).toThrow();
    expect(() => parsePublicContractSnapshot({ ...fixture, contracts: Array(2).fill(fixture.contracts[0]) })).toThrow();
    expect(() => parsePublicContractSnapshot("<html>")).toThrow();
  });

  it("espone una ricerca per CIG quando è disponibile un JSON verificabile", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(fixture), {
      headers: { "content-type": "application/json" },
    }));
    vi.stubGlobal("fetch", fetch);
    render(<ContractsPublicSnapshot />);
    await screen.findByText("Manutenzione strade");
    const input = screen.getByLabelText("Cerca per CIG, CUP o oggetto");
    fireEvent.change(input, { target: { value: "b123456789" } });
    expect(screen.getByText("Lavori scuola")).toBeTruthy();
    expect(screen.queryByText("Manutenzione strade")).toBeNull();
    expect(window.location.search).toBe("?q=b123456789");
    expect(screen.getByRole("status")).toHaveTextContent(/^1 risultato$/);
    expect(screen.getByRole("listitem").querySelector("code")?.textContent).toBe("B123456789");
    expect(screen.getByRole("link", { name: /Lavori scuola.*Cerca su ANAC/ })).toHaveAttribute(
      "href", "https://dati.anticorruzione.it/superset/dashboard/dettaglio_cig/?cig=B123456789",
    );
    expect(screen.getByText(/Questa copia del.*Non è un elenco completo/)).toBeVisible();
    fireEvent.change(input, { target: { value: "c86f24000150006" } });
    expect(screen.getByRole("listitem")).toHaveTextContent("Lavori scuola");
    expect(screen.getByRole("listitem")).toHaveTextContent("CUP C86F24000150006");
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/data/processed/contracts/lamezia-contracts-current.json"),
      expect.objectContaining({ signal: expect.anything() }),
    );
  });

  it("non genera una scheda ANAC da un codice non valido né pubblica CUP malformati", async () => {
    const data = {
      ...fixture,
      contracts: [
        { cig: "WWWWWWWWWW", title: "Servizio mensa", cup: "in verifica" },
        fixture.contracts[1],
      ],
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify(data), {
      headers: { "content-type": "application/json" },
    })));
    render(<ContractsPublicSnapshot />);
    const row = (await screen.findByText("Servizio mensa")).closest("li");
    expect(row).toHaveTextContent("WWWWWWWWWW");
    expect(row?.querySelector("a")).toBeNull();
    expect(row).not.toHaveTextContent("in verifica");
  });
});
