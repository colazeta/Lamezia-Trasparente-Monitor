/**
 * The municipal pages for the Nike and Estia buildings include these acts for
 * the shared external works. The original PDFs (not their page placement or
 * their link labels) identify CUP C86F25000170004 and CIG B9D855CBB2.
 * Match exact page-project CUP and URL pairs; keep the imported links intact.
 */
const sharedExternalWorks = {
  cup: "C86F25000170004",
  label: "Opere nell’area comune Nike–Estia",
} as const;

const municipalPrefix =
  "https://www.comune.lamezia-terme.cz.it/s3/3458/allegati/pnrr/";
const sal1 = "liquidazione-sal-n-1-dei-lavori-atto-n-8-del-26-01-2026.pdf";
const sal2 = "liquidazione-sal-n-2-dei-lavori-atto-n-20-del-17-02-2026.pdf";
const award = "intervento-di-demolizione-di-corpi-di-fabbrica-ed-opere-murarie-in-area-di-pertinenza";
const attachmentsByBuildingCup = new Map([
  ["C86F24000150006", new Set([sal1, sal2, `${award}-atto-n-205-del-31-12-2025.pdf`]
    .map((file) => `${municipalPrefix}realizzazione-asilo-nido-nike/${file}`))],
  ["C86F24000180006", new Set([sal1, sal2, `${award}-degli-asili-nike-ed-estia-in-via-della-vittoria-atto-n-205-del-31-12-2025.pdf`]
    .map((file) => `${municipalPrefix}realizzazione-asilo-nido-estia/${file}`))],
]);

export function getRelatedMunicipalAttachment(
  projectCup: string | null | undefined,
  attachmentUrl: string,
) {
  const links = attachmentsByBuildingCup.get(projectCup?.trim().toUpperCase() ?? "");
  return links?.has(attachmentUrl) ? sharedExternalWorks : null;
}
