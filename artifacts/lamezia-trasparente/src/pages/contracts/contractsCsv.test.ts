import { describe, expect, it } from "vitest";
import type { Contract } from "@workspace/api-client-react";
import type { ContractReference } from "@/lib/contractIndex";
import { contractProcess } from "@/lib/contractProcess";
import { contractsCsv } from "./contractsCsv";

const contract: Contract = {
  id: 7,
  cig: "B123456780",
  title: '=SOMMA(1;2) "Lavori"',
  description: "",
  supplier: "Non disponibile",
  amount: 0,
  procedureType: "Affidamento diretto",
  status: "",
  awardDate: "2026-01-03",
};
const ref: ContractReference = {
  day: null,
  source: "ANAC",
  tender: 1234.5,
  publication: "2026-01-02",
  cpvCode: "45000000-7",
  suppliers: [{ name: "ALFA S.R.L.", key: "a", solo: true }],
};

describe("Esportazione CSV", () => {
  const csv = contractsCsv([contract], {
    processes: new Map([[7, contractProcess(contract, null, ref)]]),
    refs: { B123456780: ref },
    origin: "https://example.test",
  });
  const [header, row] = csv.split("\r\n");

  it("è leggibile da un foglio di calcolo in italiano", () => {
    expect(csv.startsWith("\uFEFFCIG;CUP;Oggetto")).toBe(true);
    expect(header.split(";").length).toBe(18);
    expect(row).toContain(";1234,50;");
    expect(row).toContain(";Alfa S.r.l.;");
    expect(row).toContain("https://example.test/contratti/7");
  });

  it("neutralizza le formule e conserva fonte e limiti", () => {
    expect(row).toContain('"\'=SOMMA(1;2) ""Lavori"""');
    expect(row).toContain("Un segnale non dimostra irregolarità.");
    expect(row).not.toContain("Non disponibile");
  });
});
