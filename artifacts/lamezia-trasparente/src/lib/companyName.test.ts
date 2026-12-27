import { describe, expect, it } from "vitest";
import { companyName } from "./companyName";
import { supplierId, supplierLine } from "./contractSuppliers";
import type { ContractReference } from "./contractIndex";

describe("Nomi delle imprese", () => {
  it.each([
    ["BROKERITALY CONSULTING S.R.L.", "Brokeritaly Consulting S.r.l."],
    ["TIM S.P.A.", "TIM S.p.A."],
    ["IMPRESA ALFA SRL", "Impresa Alfa S.r.l."],
    ["ASSOCIAZIONE COMUNITA' PROGETTO SUD ETS", "Associazione Comunità Progetto Sud ETS"],
    ["D'AURIA COSTRUZIONI S.R.L.", "D'Auria Costruzioni S.r.l."],
    ["LE PERA STEFANO S.R.L.", "Le Pera Stefano S.r.l."],
    ["CO.M.I.T.EL. S.R.L.", "CO.M.I.T.EL. S.r.l."],
    ["Impresa già leggibile", "Impresa già leggibile"],
  ])("rende leggibile %s", (raw, shown) => {
    expect(companyName(raw)).toBe(shown);
  });

  it("distingue impresa unica, raggruppamento e componenti non riportati", () => {
    const ref = (suppliers: ContractReference["suppliers"]) =>
      ({ day: null, source: "ANAC", tender: null, publication: null, suppliers }) as ContractReference;
    const alfa = { name: "ALFA S.R.L.", key: "a", solo: true };
    expect(supplierLine(ref([alfa]))).toBe("Alfa S.r.l.");
    expect(supplierLine(ref([{ ...alfa, solo: false }]))).toBe("Alfa S.r.l. e altri");
    expect(supplierLine(ref([alfa, { ...alfa, name: "BETA S.P.A." }]))).toBe(
      "Alfa S.r.l. con Beta S.p.A.",
    );
    expect(supplierLine(ref(undefined), "Gamma")).toBe("Gamma");
    expect(supplierLine(null, null)).toBeNull();
    expect(supplierId(ref([{ ...alfa, name: "HERA COMM S.P.A." }]))).toBe(
      supplierId(null, "Hera Comm Spa"),
    );
  });
});
