import { describe, expect, it } from "vitest";
import { analyseContracts, type Evidence } from "../pages/contracts/contractChecks";

function row(id: number): Evidence {
  return { id, title:"Lotto", cig:String(id), procedure:"Affidamento diretto",
    lot:id, cpv:"45210000-2", day:"2026-03-01", cup:"C86F24000150006", tenderId:String(id) };
}
const run = (rows: Evidence[]) => analyseContracts(rows, new Set([1]));
describe("Verifiche dei contratti", () => {
  it("distinguishes procedure cancellation from CIG status and unsuccessful tenders", () => {
    for (const procedureOutcome of ["ANNULLATA", "REVOCATA", "ANNULLATA/REVOCATA"]) {
      const result = run([{...row(1),procedureOutcome},row(2)]);
      expect(result[0]!.hits[0]!.note).toContain(procedureOutcome);
      expect(result[1]!.count).toBe(0);
    }
    for (const procedureOutcome of ["DESERTA", "NON AGGIUDICATA", null])
      expect(run([{...row(1),excluded:true,procedureOutcome}])[0]!.hits.length).toBe(0);
  });
  it("uses other CIGs outside the selection within 30 days", () => {
    expect(run([row(1),{...row(2),day:"2026-03-31"}])[1]!.hits.length).toBe(1);
    for(const patch of [{day:"2026-04-01"},{cup:null},{excluded:true},{framework:"X"},{tenderId:"1"},{issues:["CUP"]}])
      expect(run([row(1),{...row(2),...patch}])[1]!.hits.length).toBe(0);
  });
  it("requires ten distinct comparable positive lots", () => {
    const rows = Array.from({length:9},(_,i) => row(i+2));
    const big = {...row(1),lot:500};
    expect(run([big,...rows])[2]!.hits.length).toBe(1);
    for(const patch of [{framework:"X"},{lot:null},{lot:0},{cpv:"00312345-2"},{day:"2025-03-01"},{procedure:"Altra"}])
      expect(run([big,big,...rows.slice(1),{...row(2),...patch}])[2]!.count).toBe(0);
  });
  it("separates conflicts and unknown participation from one tenderer", () => {
    const one = {...row(1),procedure:"Procedura aperta",bidders:1};
    expect(run([one])[3]!.hits.length).toBe(1);
    expect(run([{...one,bidders:0}])[3]!.count).toBe(0);
    const conflict = run([{...one,issues:["CUP"]}]);
    expect(conflict[0]!.hits.length).toBe(1);
    expect(conflict[3]!.count).toBe(0);
  });
});
