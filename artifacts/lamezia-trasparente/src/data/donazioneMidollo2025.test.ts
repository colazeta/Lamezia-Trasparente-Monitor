import { describe, expect, it } from "vitest";
import snapshot from "@/data/donazioneMidollo2025.json";

describe("IBMDR 2025 snapshot", () => {
  it("preserves geography and both denominators", () => {
    expect(snapshot.regions).toHaveLength(20);
    expect(new Set(snapshot.regions.map((row) => row.name)).size).toBe(20);
    expect(snapshot.regions.find((row) => row.name === "Calabria")).toEqual({ name: "Calabria", recruitment_index: 6, donation_index: 10.5 });
    expect(snapshot.national.recruitment_index).toBe(28);
    expect(snapshot.national.donation_index).toBe(9.3);
    expect(snapshot.units.recruitment).toContain("18–35");
    expect(snapshot.units.donation).toContain("selezionabili");
  });
  it("does not turn municipal gaps into zeros or regional counts", () => {
    expect(snapshot.local.active_resident_donors).toBeNull();
    expect(snapshot.local.new_resident_donors).toBeNull();
    expect(snapshot.local.resident_first_donations).toBeNull();
    expect(snapshot.local.istat_code).toBe("079160");
    expect(snapshot.local.campaigns).toHaveLength(4);
    expect(snapshot.local.campaigns.every((event) => event.new_donors === null)).toBe(true);
  });
});
