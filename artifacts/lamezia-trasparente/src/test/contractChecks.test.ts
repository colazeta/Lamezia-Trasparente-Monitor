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
  it("does not compare works with the technical services of the same project", () => {
    const works = {...row(2),type:"Lavori" as const};
    expect(run([{...row(1),type:"Servizi"},works])[1]!.hits.length).toBe(0);
    expect(run([{...row(1),type:"Lavori"},works])[1]!.hits.length).toBe(1);
  });
  it("includes negotiated procedures but never direct awards among tenders with one bidder", () => {
    const procedure = "Procedura negoziata senza previa pubblicazione";
    expect(run([{...row(1),procedure,bidders:1}])[3]!.hits.length).toBe(1);
    expect(run([{...row(1),bidders:1}])[3]!.count).toBe(0);
  });
  it("applies the direct award limit only to ordinary purchases under the current code", () => {
    const near = {...row(1),type:"Servizi" as const,total:126000,ordinary:true};
    const limit = (patch: Partial<Evidence>) => run([{...near,...patch}]).find(r => r.code === "limite")!;
    expect(limit({}).hits.length).toBe(1);
    expect(limit({total:125999.99}).hits.length).toBe(0);
    expect(limit({type:"Lavori"}).hits.length).toBe(0);
    for (const patch of [{ordinary:false},{framework:"X"},{day:"2023-06-30"},{type:undefined},{total:undefined}])
      expect(limit(patch).count).toBe(0);
  });
  it("needs the same company, a similar purchase, twelve months and 40.000 € for repetition", () => {
    const one = {...row(1),operator:"a",award:20000,awardDate:"2026-01-01"};
    const two = {...row(2),operator:"a",award:20000,awardDate:"2027-01-01"};
    const repeated = (patch: Partial<Evidence>) =>
      run([one,{...two,...patch}]).find(r => r.code === "impresa")!.hits.length;
    expect(repeated({})).toBe(1);
    for (const patch of [{operator:"b"},{operator:undefined},{awardDate:"2027-01-02"},{cpv:"79952000-2"},
      {award:19999},{award:4999},{framework:"X"},{tenderId:"1"}])
      expect(repeated(patch)).toBe(0);
  });
});
