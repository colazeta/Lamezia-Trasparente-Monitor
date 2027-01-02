import {
  EVIDENCE_AREA_LABELS,
  EVIDENCE_IMPLEMENTABILITY,
  EVIDENCE_IMPLEMENTABILITY_LABELS,
  EVIDENCE_INTERVENTIONS as BASE_EVIDENCE_INTERVENTIONS,
  EVIDENCE_INTERVENTION_TYPE_LABELS,
  EVIDENCE_STRENGTHS,
  EVIDENCE_STRENGTH_LABELS,
  type EvidenceImplementability,
  type EvidenceIntervention,
  type EvidenceInterventionType,
  type EvidenceStrength,
  type EvidenceThematicArea,
} from "./evidenceInterventions";
import { EVIDENCE_INTERVENTIONS_DAILY } from "./evidenceInterventionsDaily";
import { EVIDENCE_INTERVENTIONS_2026_08_31 } from "./evidenceInterventions20260831";
import { EVIDENCE_INTERVENTIONS_2026_09_01 } from "./evidenceInterventions20260901";
import { EVIDENCE_INTERVENTIONS_2026_09_02 } from "./evidenceInterventions20260902";
import { EVIDENCE_INTERVENTIONS_2026_09_03 } from "./evidenceInterventions20260903";
import { EVIDENCE_INTERVENTIONS_2026_09_04 } from "./evidenceInterventions20260904";
import { EVIDENCE_INTERVENTIONS_2026_09_05 } from "./evidenceInterventions20260905";
import { EVIDENCE_INTERVENTIONS_2026_09_05_SPECIAL } from "./evidenceInterventions20260905Special";
import { EVIDENCE_INTERVENTIONS_2026_09_06 } from "./evidenceInterventions20260906";
import { EVIDENCE_INTERVENTIONS_2026_09_07 } from "./evidenceInterventions20260907";
import { EVIDENCE_INTERVENTIONS_2026_09_08 } from "./evidenceInterventions20260908";
import { EVIDENCE_INTERVENTIONS_2026_09_09 } from "./evidenceInterventions20260909";
import { EVIDENCE_INTERVENTIONS_2026_09_10 } from "./evidenceInterventions20260910";
import { EVIDENCE_INTERVENTIONS_2026_09_11 } from "./evidenceInterventions20260911";
import { EVIDENCE_INTERVENTIONS_2026_09_12 } from "./evidenceInterventions20260912";
import { EVIDENCE_INTERVENTIONS_2026_09_13 } from "./evidenceInterventions20260913";
import { EVIDENCE_INTERVENTIONS_2026_09_14 } from "./evidenceInterventions20260914";
import { EVIDENCE_INTERVENTIONS_2026_09_14_EUROPE } from "./evidenceInterventions20260914Europe";
import { EVIDENCE_INTERVENTIONS_2026_09_14_SUPPLEMENT } from "./evidenceInterventions20260914Supplement";
import { EVIDENCE_INTERVENTIONS_2026_09_15 } from "./evidenceInterventions20260915";
import { EVIDENCE_INTERVENTIONS_2026_09_16 } from "./evidenceInterventions20260916";
import { EVIDENCE_INTERVENTIONS_2026_09_17 } from "./evidenceInterventions20260917";
import { EVIDENCE_INTERVENTIONS_2026_09_18 } from "./evidenceInterventions20260918";
import { EVIDENCE_INTERVENTIONS_2026_09_19 } from "./evidenceInterventions20260919";
import { EVIDENCE_INTERVENTIONS_2026_09_20 } from "./evidenceInterventions20260920";
import { EVIDENCE_INTERVENTIONS_2026_09_21 } from "./evidenceInterventions20260921";
import { EVIDENCE_INTERVENTIONS_2026_09_22 } from "./evidenceInterventions20260922";
import { EVIDENCE_INTERVENTIONS_2026_09_23 } from "./evidenceInterventions20260923";
import { EVIDENCE_INTERVENTIONS_2026_09_24 } from "./evidenceInterventions20260924";
import { EVIDENCE_INTERVENTIONS_2026_09_25 } from "./evidenceInterventions20260925";
import { EVIDENCE_INTERVENTIONS_2026_09_26 } from "./evidenceInterventions20260926";
import { EVIDENCE_INTERVENTIONS_2026_09_27 } from "./evidenceInterventions20260927";
import { EVIDENCE_INTERVENTIONS_2026_10_25 } from "./evidenceInterventions20261025";
import { EVIDENCE_INTERVENTIONS_2026_10_26 } from "./evidenceInterventions20261026";
import { EVIDENCE_INTERVENTIONS_2026_10_28 } from "./evidenceInterventions20261028";
import { EVIDENCE_INTERVENTIONS_2026_10_29 } from "./evidenceInterventions20261029";
import { EVIDENCE_INTERVENTIONS_2026_10_30 } from "./evidenceInterventions20261030";
import { EVIDENCE_INTERVENTIONS_2026_10_30_GERMANY } from "./evidenceInterventions20261030Germany";
import { EVIDENCE_INTERVENTIONS_2026_10_30_TRELEW } from "./evidenceInterventions20261030Trelew";
import { EVIDENCE_INTERVENTIONS_2026_10_30_MAPUTO } from "./evidenceInterventions20261030Maputo";
import { EVIDENCE_INTERVENTIONS_2026_11_01 } from "./evidenceInterventions20261101";
import { EVIDENCE_INTERVENTIONS_2026_11_01_PALMA } from "./evidenceInterventions20261101Palma";
import { EVIDENCE_INTERVENTIONS_2026_11_01_MADRID } from "./evidenceInterventions20261101Madrid";
import { EVIDENCE_INTERVENTIONS_2026_11_02 } from "./evidenceInterventions20261102";
import { EVIDENCE_INTERVENTIONS_2026_11_03 } from "./evidenceInterventions20261103";
import { EVIDENCE_INTERVENTIONS_2026_11_03_PATNA } from "./evidenceInterventions20261103Patna";
import { EVIDENCE_INTERVENTIONS_2026_11_04 } from "./evidenceInterventions20261104";
import { EVIDENCE_INTERVENTIONS_2026_11_04_BELO_HORIZONTE } from "./evidenceInterventions20261104BeloHorizonte";
import { EVIDENCE_INTERVENTIONS_2026_11_05_MECHELEN } from "./evidenceInterventions20261105Mechelen";
import { EVIDENCE_INTERVENTIONS_2026_11_06_RIO_CEP } from "./evidenceInterventions20261106RioCep";
import { EVIDENCE_INTERVENTIONS_2026_11_06_PMAT } from "./evidenceInterventions20261106Pmat";
import { EVIDENCE_INTERVENTIONS_2026_11_06_MAYORS_RESEARCH } from "./evidenceInterventions20261106MayorsResearch";
import { EVIDENCE_INTERVENTIONS_2026_11_06_BARCELONA_GREEN_CORRIDORS } from "./evidenceInterventions20261106BarcelonaGreenCorridors";
import { EVIDENCE_INTERVENTIONS_2026_11_07_PHILADELPHIA_LED } from "./evidenceInterventions20261107PhiladelphiaLed";
import { EVIDENCE_INTERVENTIONS_2026_11_07_NYC_HOMEBASE } from "./evidenceInterventions20261107NycHomebase";
import { EVIDENCE_INTERVENTIONS_2026_11_09_PASOS_SEGUROS } from "./evidenceInterventions20261109PasosSeguros";
import { EVIDENCE_INTERVENTIONS_2026_11_10_BOSTON_YOUTH } from "./evidenceInterventions20261110BostonYouth";
import { EVIDENCE_INTERVENTIONS_2026_11_10_FREETOWN } from "./evidenceInterventions20261110Freetown";
import { EVIDENCE_INTERVENTIONS_2026_11_10_YOUNGSTOWN } from "./evidenceInterventions20261110Youngstown";
import { EVIDENCE_INTERVENTIONS_2026_11_10_DONDO_VILANKULO } from "./evidenceInterventions20261110DondoVilankulo";
import { EVIDENCE_INTERVENTIONS_2026_11_10_PHILADELPHIA_ATTENDANCE } from "./evidenceInterventions20261110PhiladelphiaAttendance";
import { EVIDENCE_INTERVENTIONS_2026_11_11_MADINA_GIS } from "./evidenceInterventions20261111MadinaGis";
import { EVIDENCE_INTERVENTIONS_2026_11_12_UGANDA_PROCUREMENT } from "./evidenceInterventions20261112UgandaProcurement";
import { EVIDENCE_INTERVENTIONS_2026_11_13_LOS_ANGELES_RRH } from "./evidenceInterventions20261113LosAngelesRrh";
import { EVIDENCE_INTERVENTIONS_2026_11_14_MACERATA_MICROCHIPS } from "./evidenceInterventions20261114MacerataMicrochips";
import { EVIDENCE_INTERVENTIONS_2026_11_15_ALLEGHENY_TRANSIT } from "./evidenceInterventions20261115AlleghenyTransit";
import { EVIDENCE_INTERVENTIONS_2026_11_16_BALTIMORE_SMOKE_ALARMS } from "./evidenceInterventions20261116BaltimoreSmokeAlarms";
import { EVIDENCE_INTERVENTIONS_2026_11_16_YOGYAKARTA_WOLBACHIA } from "./evidenceInterventions20261116YogyakartaWolbachia";
import { EVIDENCE_INTERVENTIONS_2026_11_17_NEWARK_LED } from "./evidenceInterventions20261117NewarkLed";
import { EVIDENCE_INTERVENTIONS_2026_11_18_WALES_RECOVERY } from "./evidenceInterventions20261118WalesRecovery";
import { EVIDENCE_INTERVENTIONS_2026_11_19_NYC_SCHOOL_WATER } from "./evidenceInterventions20261119NycSchoolWater";
import { EVIDENCE_INTERVENTIONS_2026_11_20_BELGIUM_LEZ } from "./evidenceInterventions20261120BelgiumLez";
import { EVIDENCE_INTERVENTIONS_2026_11_21_MEDWAY_TAX } from "./evidenceInterventions20261121MedwayTax";
import { EVIDENCE_INTERVENTIONS_2026_11_22_MONTEVIDEO_BINS } from "./evidenceInterventions20261122MontevideoBins";
import { EVIDENCE_INTERVENTIONS_2026_11_23_KORTRIJK_MISSION } from "./evidenceInterventions20261123KortrijkMission";
import { EVIDENCE_INTERVENTIONS_2026_11_24_ITALY_JOINT_PROCUREMENT } from "./evidenceInterventions20261124ItalyJointProcurement";
import { EVIDENCE_INTERVENTION_CORRECTIONS_2026_09_06 } from "./evidenceInterventionCorrections20260906";
import { applyEvidenceInterventionUpdates20260914 } from "./evidenceInterventionUpdates20260914";
import { applyEvidenceInterventionUpdates20260919 } from "./evidenceInterventionUpdates20260919";
import { applyEvidenceInterventionUpdates20261109 } from "./evidenceInterventionUpdates20261109";

export {
  EVIDENCE_AREA_LABELS,
  EVIDENCE_IMPLEMENTABILITY,
  EVIDENCE_IMPLEMENTABILITY_LABELS,
  EVIDENCE_INTERVENTION_TYPE_LABELS,
  EVIDENCE_STRENGTHS,
  EVIDENCE_STRENGTH_LABELS,
};

export type {
  EvidenceImplementability,
  EvidenceIntervention,
  EvidenceInterventionType,
  EvidenceStrength,
  EvidenceThematicArea,
};

const EVIDENCE_INTERVENTIONS_BEFORE_2026_09_14_UPDATES: readonly EvidenceIntervention[] = [
  ...BASE_EVIDENCE_INTERVENTIONS,
  ...EVIDENCE_INTERVENTIONS_DAILY,
  ...EVIDENCE_INTERVENTIONS_2026_08_31,
  ...EVIDENCE_INTERVENTIONS_2026_09_01,
  ...EVIDENCE_INTERVENTIONS_2026_09_02,
  ...EVIDENCE_INTERVENTIONS_2026_09_03,
  ...EVIDENCE_INTERVENTIONS_2026_09_04,
  ...EVIDENCE_INTERVENTIONS_2026_09_05,
  ...EVIDENCE_INTERVENTIONS_2026_09_05_SPECIAL,
  ...EVIDENCE_INTERVENTIONS_2026_09_06,
  ...EVIDENCE_INTERVENTIONS_2026_09_07,
  ...EVIDENCE_INTERVENTIONS_2026_09_08,
  ...EVIDENCE_INTERVENTIONS_2026_09_09,
  ...EVIDENCE_INTERVENTIONS_2026_09_10,
  ...EVIDENCE_INTERVENTIONS_2026_09_11,
  ...EVIDENCE_INTERVENTIONS_2026_09_12,
  ...EVIDENCE_INTERVENTIONS_2026_09_13,
  ...EVIDENCE_INTERVENTIONS_2026_09_14,
  ...EVIDENCE_INTERVENTIONS_2026_09_14_EUROPE,
  ...EVIDENCE_INTERVENTIONS_2026_09_14_SUPPLEMENT,
  ...EVIDENCE_INTERVENTIONS_2026_09_15,
  ...EVIDENCE_INTERVENTIONS_2026_09_16,
  ...EVIDENCE_INTERVENTIONS_2026_09_17,
  ...EVIDENCE_INTERVENTIONS_2026_09_18,
  ...EVIDENCE_INTERVENTIONS_2026_09_19,
  ...EVIDENCE_INTERVENTIONS_2026_09_20,
  ...EVIDENCE_INTERVENTIONS_2026_09_21,
  ...EVIDENCE_INTERVENTIONS_2026_09_22,
  ...EVIDENCE_INTERVENTIONS_2026_09_23,
  ...EVIDENCE_INTERVENTIONS_2026_09_24,
  ...EVIDENCE_INTERVENTIONS_2026_09_25,
  ...EVIDENCE_INTERVENTIONS_2026_09_26,
  ...EVIDENCE_INTERVENTIONS_2026_09_27,
  ...EVIDENCE_INTERVENTIONS_2026_10_25,
  ...EVIDENCE_INTERVENTIONS_2026_10_26,
  ...EVIDENCE_INTERVENTIONS_2026_10_28,
  ...EVIDENCE_INTERVENTIONS_2026_10_29,
  ...EVIDENCE_INTERVENTIONS_2026_10_30,
  ...EVIDENCE_INTERVENTIONS_2026_10_30_GERMANY,
  ...EVIDENCE_INTERVENTIONS_2026_10_30_TRELEW,
  ...EVIDENCE_INTERVENTIONS_2026_10_30_MAPUTO,
  ...EVIDENCE_INTERVENTIONS_2026_11_01,
  ...EVIDENCE_INTERVENTIONS_2026_11_01_PALMA,
  ...EVIDENCE_INTERVENTIONS_2026_11_01_MADRID,
  ...EVIDENCE_INTERVENTIONS_2026_11_02,
  ...EVIDENCE_INTERVENTIONS_2026_11_03,
  ...EVIDENCE_INTERVENTIONS_2026_11_03_PATNA,
  ...EVIDENCE_INTERVENTIONS_2026_11_04,
  ...EVIDENCE_INTERVENTIONS_2026_11_04_BELO_HORIZONTE,
  ...EVIDENCE_INTERVENTIONS_2026_11_05_MECHELEN,
  ...EVIDENCE_INTERVENTIONS_2026_11_06_RIO_CEP,
  ...EVIDENCE_INTERVENTIONS_2026_11_06_PMAT,
  ...EVIDENCE_INTERVENTIONS_2026_11_06_MAYORS_RESEARCH,
  ...EVIDENCE_INTERVENTIONS_2026_11_06_BARCELONA_GREEN_CORRIDORS,
  ...EVIDENCE_INTERVENTIONS_2026_11_07_PHILADELPHIA_LED,
  ...EVIDENCE_INTERVENTIONS_2026_11_07_NYC_HOMEBASE,
  ...EVIDENCE_INTERVENTIONS_2026_11_09_PASOS_SEGUROS,
  ...EVIDENCE_INTERVENTIONS_2026_11_10_BOSTON_YOUTH,
  ...EVIDENCE_INTERVENTIONS_2026_11_10_FREETOWN,
  ...EVIDENCE_INTERVENTIONS_2026_11_10_YOUNGSTOWN,
  ...EVIDENCE_INTERVENTIONS_2026_11_10_DONDO_VILANKULO,
  ...EVIDENCE_INTERVENTIONS_2026_11_10_PHILADELPHIA_ATTENDANCE,
  ...EVIDENCE_INTERVENTIONS_2026_11_11_MADINA_GIS,
  ...EVIDENCE_INTERVENTIONS_2026_11_12_UGANDA_PROCUREMENT,
  ...EVIDENCE_INTERVENTIONS_2026_11_13_LOS_ANGELES_RRH,
  ...EVIDENCE_INTERVENTIONS_2026_11_14_MACERATA_MICROCHIPS,
  ...EVIDENCE_INTERVENTIONS_2026_11_15_ALLEGHENY_TRANSIT,
  ...EVIDENCE_INTERVENTIONS_2026_11_16_BALTIMORE_SMOKE_ALARMS,
  ...EVIDENCE_INTERVENTIONS_2026_11_16_YOGYAKARTA_WOLBACHIA,
  ...EVIDENCE_INTERVENTIONS_2026_11_17_NEWARK_LED,
  ...EVIDENCE_INTERVENTIONS_2026_11_18_WALES_RECOVERY,
  ...EVIDENCE_INTERVENTIONS_2026_11_19_NYC_SCHOOL_WATER,
  ...EVIDENCE_INTERVENTIONS_2026_11_20_BELGIUM_LEZ,
  ...EVIDENCE_INTERVENTIONS_2026_11_21_MEDWAY_TAX,
  ...EVIDENCE_INTERVENTIONS_2026_11_22_MONTEVIDEO_BINS,
  ...EVIDENCE_INTERVENTIONS_2026_11_23_KORTRIJK_MISSION,
  ...EVIDENCE_INTERVENTIONS_2026_11_24_ITALY_JOINT_PROCUREMENT,
];

function deduplicateEvidenceInterventions(
  items: readonly EvidenceIntervention[],
): readonly EvidenceIntervention[] {
  const byId = new Map<string, EvidenceIntervention>();

  for (const item of items) {
    const previous = byId.get(item.id);
    if (!previous) {
      byId.set(item.id, item);
      continue;
    }

    const revisionHistory = Array.from(
      new Map(
        [...previous.revisionHistory, ...item.revisionHistory].map((revision) => [
          revision.date + "\\u0000" + revision.note,
          revision,
        ]),
      ).values(),
    );

    byId.set(item.id, {
      ...previous,
      ...item,
      revisionHistory,
    });
  }

  return Array.from(byId.values());
}

const DEDUPLICATED_EVIDENCE_INTERVENTIONS = deduplicateEvidenceInterventions(
  EVIDENCE_INTERVENTIONS_BEFORE_2026_09_14_UPDATES,
);

export const EVIDENCE_INTERVENTIONS: readonly EvidenceIntervention[] =
  DEDUPLICATED_EVIDENCE_INTERVENTIONS
    .map((item): EvidenceIntervention => {
      const correction = EVIDENCE_INTERVENTION_CORRECTIONS_2026_09_06.find(entry => entry.id === item.id);
      if (!correction) return item;
      return {
        ...item,
        ...correction.patch,
        revisionHistory: [...item.revisionHistory, correction.revision],
      } as EvidenceIntervention;
    })
    .map(applyEvidenceInterventionUpdates20260914)
    .map(applyEvidenceInterventionUpdates20260919)
    .map(applyEvidenceInterventionUpdates20261109);

export function getEvidenceCountries() {
  return Array.from(new Set(EVIDENCE_INTERVENTIONS.map((item) => item.country))).sort((a, b) =>
    a.localeCompare(b, "it"),
  );
}

export function getEvidenceAreas() {
  return Array.from(new Set(EVIDENCE_INTERVENTIONS.map((item) => item.primaryArea))).sort((a, b) =>
    EVIDENCE_AREA_LABELS[a].localeCompare(EVIDENCE_AREA_LABELS[b], "it"),
  );
}

export function getEvidenceInterventionTypes() {
  return Array.from(new Set(EVIDENCE_INTERVENTIONS.flatMap((item) => item.interventionTypes))).sort(
    (a, b) => EVIDENCE_INTERVENTION_TYPE_LABELS[a].localeCompare(EVIDENCE_INTERVENTION_TYPE_LABELS[b], "it"),
  );
}

export function findEvidenceIntervention(id: string) {
  return EVIDENCE_INTERVENTIONS.find((item) => item.id === id) ?? null;
}
