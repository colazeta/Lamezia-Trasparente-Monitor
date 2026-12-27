import type { LameziaPnrrStaticDataset } from "./lameziaPnrr";
import report from "./generated/lameziaPnrrVerification.json";

// Source verification is deliberately scoped to the edition being displayed.
// The report does not date payments, PDF contents, Albo records or the site build.
export function pnrrVerificationFor(dataset: LameziaPnrrStaticDataset) {
  const { metadata, coverage, projects } = dataset;
  if (
    metadata.materialized_at !== report.edition ||
    metadata.source_index_hash !== report.municipalHash ||
    metadata.opencup_source_hash !== report.openCupHash ||
    coverage.projects !== report.projects ||
    projects.length !== report.projects ||
    coverage.projects_with_opencup_fresh !== report.openCup ||
    coverage.municipal_attachments !== report.attachments ||
    projects.some(
      (project) =>
        !project.cup ||
        project.opencup?.cup !== project.cup ||
        project.opencup_acquisition?.status !== "fresh" ||
        project.opencup_acquisition.fallback_used,
    )
  )
    return null;
  const { checkedAt, openCup, attachments } = report;
  return { checkedAt, projects: report.projects, openCup, attachments };
}
