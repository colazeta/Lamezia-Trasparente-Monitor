import { describe, expect, it } from "vitest";
import {
  buildRcsBirthPayload,
  parseRcsBirthFormContract,
  parseRcsBirthResponse,
  summarizeBirthCountry,
  type ParsedBirthCountryObservation,
} from "./populationBirthCountryCore";

function formFixture() {
  const countries = Array.from({ length: 120 }, (_, index) => {
    const code = 100 + index;
    const label =
      code === 100 ? "Italia" : code === 201 ? "Albania" : `Paese ${code}`;
    return `<option value="${code}">${label}</option>`;
  }).join("");
  return `
    <form id="form-1" action="RPCCerca.php" method="POST">
      <select name="a"><option value="2018">2018</option><option value="2025">2025</option></select>
      <select name="nascita"><option value="9999">Tutti i Paesi</option>${countries}<option value="995">Altri Paesi</option></select>
      <input type="hidden" name="hid-i" value="RCS">
      <input type="hidden" name="hid-a" value="2025">
      <input type="hidden" name="hid-l" value="it">
      <input type="hidden" name="hid-cat" value="RCS">
      <input type="hidden" name="hid-dati" value="dati-form-1">
      <input type="hidden" name="hid-tavola" value="tavola-form-1">
    </form>`;
}

function responseFixture(year: number) {
  const rows = [
    { denominazione: "Italia", maschi: 300, femmine: 300, totale: 600 },
    { denominazione: "Albania", maschi: 70, femmine: 80, totale: 150 },
    ...Array.from({ length: 10 }, (_, index) => ({
      denominazione: `Paese ${101 + index}`,
      maschi: 10,
      femmine: 10,
      totale: 20,
    })),
  ].map((row) => ({ anno: year, territorio: "Lamezia Terme", ...row }));
  return JSON.stringify({
    Status: true,
    Messaggio: null,
    datatable: { data: rows },
  });
}

describe("populationBirthCountry source contract", () => {
  it("discovers form-1 and builds a Lamezia-only country-of-birth query", () => {
    const contract = parseRcsBirthFormContract(formFixture());
    expect(contract.years).toEqual([2018, 2025]);
    expect(contract.countryLabels["100"]).toBe("Italia");

    const payload = buildRcsBirthPayload(contract, 2025);
    expect(payload).toMatchObject({
      a: "2025",
      "hid-a": "2025",
      "hid-i": "RCS",
      "hid-dati": "dati-form-1",
      "hid-tavola": "tavola-form-1",
      nascita: "9999",
      ripartizione: "4",
      regione: "18",
      provincia: "079",
      comune: "079160",
    });
  });

  it("maps response labels to country codes and preserves the historical source status", () => {
    const contract = parseRcsBirthFormContract(formFixture());
    const current = parseRcsBirthResponse(responseFixture(2025), contract, 2025);
    expect(
      current.find(
        (row) => row.birthCountry === "100" && row.sex === "total",
      ),
    ).toMatchObject({
      value: 600,
      sourceStatus: "unknown",
    });
    expect(
      current.find(
        (row) => row.birthCountry === "201" && row.sex === "female",
      )?.value,
    ).toBe(80);

    const historical = parseRcsBirthResponse(
      responseFixture(2018),
      contract,
      2018,
    );
    expect(new Set(historical.map((row) => row.sourceStatus))).toEqual(
      new Set(["reconstructed"]),
    );
    expect(
      historical.every((row) =>
        row.qualityFlags.includes("source_reconstructed"),
      ),
    ).toBe(true);
  });

  function footerFixture() {
    const result = JSON.parse(responseFixture(2025));
    const rows = result.datatable.data.map((row: Record<string, unknown>) => ({
      ordine: 1, gerarchia: 2, denominazionepaese: "Tutti i Paesi", ...row,
    }));
    const footer = { ordine: 2, gerarchia: 2, anno: 2025, denominazionepaese: null, territorio: null,
      denominazione: "Totale", maschi: 470, femmine: 480, totale: 950 };
    return { result, rows, footer };
  }

  it("accepts only the reconciled RCS grand-total footer without counting it as a country", () => {
    const { result, rows, footer } = footerFixture();
    result.datatable.data = [...rows, footer];
    const observed = parseRcsBirthResponse(JSON.stringify(result), parseRcsBirthFormContract(formFixture()), 2025);
    expect(observed.length).toBe(36);
    expect(summarizeBirthCountry(observed, "2025", 950)).toMatchObject({
      sourceStatus: "unknown", counts: { population: 950, bornInItaly: 600, bornAbroad: 350 },
      quality: { coverageDifference: 0 },
    });
  });

  it.each([
    { anno: 2026 }, { territorio: "Altro Comune" }, { denominazionepaese: "Tutti i Paesi" }, { ordine: 1 },
  ])("rejects a total lookalike outside the observed footer contract: %j", (change) => {
    const { result, rows, footer } = footerFixture();
    result.datatable.data = [...rows, { ...footer, ...change }];
    expect(() => parseRcsBirthResponse(JSON.stringify(result), parseRcsBirthFormContract(formFixture()), 2025))
      .toThrow(/unexpected or duplicate total footer/);
  });

  it("rejects duplicate, invalid and inconsistent total footers", () => {
    const { result, rows, footer } = footerFixture();
    for (const [tail, reason] of [
      [[footer, footer], /duplicate total footer/],
      [[{ ...footer, totale: 951 }], /invalid total footer/],
      [[{ ...footer, maschi: 471, totale: 951 }], /country sum differs/],
    ] as const) {
      result.datatable.data = [...rows, ...tail];
      expect(() => parseRcsBirthResponse(JSON.stringify(result), parseRcsBirthFormContract(formFixture()), 2025)).toThrow(reason);
    }
  });

  it("does not certify a footer when one country's values or municipality do not match", () => {
    const { result, rows, footer } = footerFixture();
    result.datatable.data = [{ ...rows[0], territorio: "Altro Comune" }, ...rows.slice(1), footer];
    expect(() => parseRcsBirthResponse(JSON.stringify(result), parseRcsBirthFormContract(formFixture()), 2025)).toThrow(/outside requested municipality/);
    result.datatable.data = [{ ...rows[0], maschi: "300" }, ...rows.slice(1), footer];
    expect(() => parseRcsBirthResponse(JSON.stringify(result), parseRcsBirthFormContract(formFixture()), 2025)).toThrow(/invalid country values/);
    // Introduce two opposite discrepancies leaving the overall totals unchanged.
    result.datatable.data = [{ ...rows[0], totale: 601 }, { ...rows[1], totale: 149 }, ...rows.slice(2), footer];
    expect(() => parseRcsBirthResponse(JSON.stringify(result), parseRcsBirthFormContract(formFixture()), 2025)).toThrow(/country values do not reconcile/);
  });

  it("fails closed when the source returns a country label outside the declared domain", () => {
    const contract = parseRcsBirthFormContract(formFixture());
    const payload = JSON.stringify({
      Status: true,
      datatable: {
        data: [
          {
            anno: 2025,
            denominazione: "Paese non dichiarato",
            maschi: 1,
            femmine: 1,
            totale: 2,
          },
        ],
      },
    });
    expect(() => parseRcsBirthResponse(payload, contract, 2025)).toThrow(
      /unmapped country labels/i,
    );
  });

  it("derives born-abroad counts from country of birth, independently of citizenship", () => {
    const rows: ParsedBirthCountryObservation[] = [
      ["100", "Italia", 300, 300, 600],
      ["201", "Albania", 80, 70, 150],
      ["235", "Romania", 50, 50, 100],
      ["401", "Algeria", 30, 20, 50],
      ["995", "Altri Paesi", 50, 50, 100],
    ].flatMap(([code, label, male, female, total]) =>
      ([
        { sex: "male", value: male },
        { sex: "female", value: female },
        { sex: "total", value: total },
      ] as const).map((item) => ({
        period: "2025",
        birthCountry: String(code),
        birthCountryLabel: String(label),
        sex: item.sex,
        value: Number(item.value),
        sourceStatus: "final" as const,
        rawStatus: null,
        qualityFlags: [],
      })),
    );

    const summary = summarizeBirthCountry(rows, "2025", 1000);
    expect(summary.counts).toMatchObject({
      population: 1000,
      bornInItaly: 600,
      bornAbroad: 400,
      bornAbroadShare: 40,
    });
    expect(summary.topBirthCountries[0]).toMatchObject({
      name: "Albania",
      total: 150,
    });
    expect(summary.topBirthCountries.some((row) => row.code === "995")).toBe(
      false,
    );
    expect(summary.quality.coverageDifference).toBe(0);
  });
});
