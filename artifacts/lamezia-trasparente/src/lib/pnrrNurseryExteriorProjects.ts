/**
 * Giunta del Comune di Lamezia Terme, 7 dicembre 2026.
 * Each executive project has its own municipal CUP and budget, separate from
 * both the PNRR buildings and the older shared demolition/retaining works.
 * Do not import these entries into the buildings' timelines or totals.
 */
const alboAct =
  "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/";

const exteriorProjectsByBuilding = {
  C86F24000180006: {
    cup: "C85E26000570004",
    approvedBudget: 267779.01,
    decisionNumber: 302,
    sourceUrl: `${alboAct}290774`, // Albo 2026/4014
  },
  C86F24000150006: {
    cup: "C85E26000580004",
    approvedBudget: 262639.50,
    decisionNumber: 303,
    sourceUrl: `${alboAct}290771`, // Albo 2026/4013
  },
} as const;

export function getNurseryExteriorProject(cup: string | null | undefined) {
  if (cup !== "C86F24000180006" && cup !== "C86F24000150006") return null;
  return exteriorProjectsByBuilding[cup];
}
