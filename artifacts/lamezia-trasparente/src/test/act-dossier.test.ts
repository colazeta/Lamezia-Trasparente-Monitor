import { describe, it, expect } from "vitest";
import {
  indexActs,
  identifiers,
  reviewed,
  gancia,
  monitorIds,
} from "../lib/actDossier";
import { ALBO_RECORDS, isPersonal } from "../lib/alboRegister";
describe("Albo dossier", () => {
  it("binds the manual extraction to the exact PDF and checks both totals", () => {
    expect(reviewed(gancia.id, gancia.hash)?.gross).toBe(111593400);
    expect(reviewed(gancia.id, "replacement")).toBeUndefined();
    expect(reviewed("other", gancia.hash)).toBeUndefined();
  });
  it("only recognises marked identifiers and keeps procurement separate from projects", () => {
    expect(
      identifiers("C.U.P. C81B21003520001. CIG: A0187A63A4. CIG A0187A63A4"),
    ).toEqual({ cups: [gancia.cup], cigs: [gancia.cig] });
    expect(identifiers("A0187A63A4 CIG 0000000000 CUP breve")).toEqual({
      cups: [],
      cigs: [],
    });
  });
  it("never joins personal, restricted or merely similar publications", () => {
    const base = { ...ALBO_RECORDS[0], kind: "determina", cig: gancia.cig };
    const rows = [
      base,
      { ...base, number: "2020/2" },
      { ...base, number: "2020/3", cig: undefined },
      { ...base, number: "2020/4" },
      { ...ALBO_RECORDS.find(isPersonal)!, number: "2020/5", cig: gancia.cig },
    ];
    const index = indexActs(
      rows,
      [
        {
          id: "albo-2020-4",
          public_visibility: "hidden",
          presentation: { display_title: "private" },
        },
      ],
      [],
    );
    const result = index.get("albo-2020-2")!;
    expect(index.size).toBe(3);
    expect(result.related).toHaveLength(1);
    expect(
      monitorIds(
        [{ hits: [{ cig: gancia.cig }, { cig: "different" }] }],
        result,
      ),
    ).toEqual(["cig:" + gancia.cig]);
  });
});
