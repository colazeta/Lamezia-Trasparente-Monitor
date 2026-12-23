import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContractsPublicSnapshot, parsePublicContractSnapshot } from "@/pages/contracts/ContractsPublicSnapshot";

const fixture = {
  schemaVersion: "lamezia-contracts-multisource.v1",
  source: { scope: "known-public-sources" },
  generatedAt: "2026-12-19T13:00:00Z",
  coverage: { multiSourceContracts: 2, unionInvariantSatisfied: true },
  contracts: [
    { cig: "B123456789", title: "Lavori scuola" },
    { cig: "B234567890", title: "Manutenzione strade" },
  ],
};
afterEach(() => {
  cleanup();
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
    fireEvent.change(screen.getByLabelText("Cerca per CIG o oggetto"), { target: { value: "b123456789" } });
    expect(screen.getByText("Lavori scuola")).toBeTruthy();
    expect(screen.queryByText("Manutenzione strade")).toBeNull();
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining("/data/processed/contracts/lamezia-contracts-current.json"),
      expect.objectContaining({ signal: expect.anything() }),
    );
  });
});
