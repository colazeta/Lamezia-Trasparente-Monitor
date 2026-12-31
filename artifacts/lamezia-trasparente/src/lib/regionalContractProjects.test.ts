import { describe, expect, it } from "vitest";
import { regionalProjectForContract } from "./regionalContractProjects";

const cig = "BD80348ABC";
const cup = "C82D26000140004";
const exact = {
  publicationNumber: "2026/4370",
  date: "2026-12-31",
  contractIdentityCigs: [cig],
  cups: [cup],
  albo: {
    provider: "jcitygov",
    published: "2026-12-31",
    expires: "2027-01-15",
  },
};
describe("regional project evidence identity", () => {
  it("requires one exact municipal source relationship", () => {
    expect(regionalProjectForContract(cig, cup, [exact])?.funded).toBe(130000);
    expect(regionalProjectForContract(cig, cup, [])).toBeUndefined();
    expect(
      regionalProjectForContract(cig, cup, [exact, exact]),
    ).toBeUndefined();
    expect(
      regionalProjectForContract(cig, "C89I26002480006", [exact]),
    ).toBeUndefined();
  });
  it("does not reconcile ambiguous or conflicting CIG/CUP evidence", () => {
    expect(
      regionalProjectForContract(cig, cup, [
        { ...exact, contractIdentityCigs: [cig, "BE3D525038"] },
      ]),
    ).toBeUndefined();
    expect(
      regionalProjectForContract(cig, cup, [
        exact,
        { ...exact, publicationNumber: "2026/4371", cups: ["C89I26002480006"] },
      ]),
    ).toBeUndefined();
  });
});
