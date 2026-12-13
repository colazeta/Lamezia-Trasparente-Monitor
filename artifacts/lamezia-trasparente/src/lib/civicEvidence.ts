import { ALBO_PUBLIC_AREA_THEME_TAXONOMY } from "@workspace/publication-standardisation/albo-area-theme";
import {
  EVIDENCE_AREA_LABELS,
  EVIDENCE_THEMATIC_AREAS,
  type EvidenceThematicArea,
} from "@/data/evidenceInterventions";

const topics = ALBO_PUBLIC_AREA_THEME_TAXONOMY.themes;
type Topic = (typeof topics)[number]["id"];
type Link = { label: string; href: string };

// Navigation only. External evaluations never become events in Lamezia.
// Empty mappings are valid when no published study has the area as its
// primary subject. The archive test checks this without bundling the studies.
const byArea: Record<EvidenceThematicArea, readonly Topic[]> = {
  trasparenza_integrita_anticorruzione: ["amministrazione_personale"],
  partecipazione_democrazia_locale: ["amministrazione_personale"],
  procurement_spesa_pubblica: ["bilancio_tributi", "lavori_infrastrutture"],
  sicurezza_urbana_prevenzione: ["mobilita_sicurezza"],
  welfare_inclusione_servizi_sociali: ["welfare_salute"],
  istruzione_giovani: ["scuola_educazione"],
  salute_pubblica_locale: ["welfare_salute"],
  mobilita_spazio_pubblico: ["mobilita_sicurezza", "lavori_infrastrutture"],
  ambiente_clima_energia: ["ambiente_energia"],
  rifiuti_pulizia_urbana: ["ambiente_energia"],
  housing_politiche_abitative: ["territorio_edilizia", "welfare_salute"],
  urbanistica_rigenerazione: ["territorio_edilizia", "lavori_infrastrutture"],
  sviluppo_economico_commercio_lavoro: ["patrimonio_economia"],
  fiscalita_entrate_riscossione: ["bilancio_tributi"],
  digitalizzazione_servizi_online: ["servizi_civici"],
  capacita_amministrativa_personale: ["amministrazione_personale"],
};

export function evidenceForTopic(topic: string): Link[] {
  return EVIDENCE_THEMATIC_AREAS.filter((area) =>
    byArea[area].some((id) => id === topic),
  ).map((area) => ({
    label: EVIDENCE_AREA_LABELS[area],
    href: `/interventi-locali?area=${area}`,
  }));
}

export function topicsForEvidence(area: EvidenceThematicArea): Link[] {
  return topics
    .filter(({ id }) => byArea[area]?.includes(id))
    .map(({ id, label }) => ({ label, href: `/temi?argomento=${id}` }));
}
