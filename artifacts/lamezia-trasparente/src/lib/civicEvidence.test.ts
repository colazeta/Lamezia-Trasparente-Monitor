import { expect, it } from "vitest";
import { ALBO_PUBLIC_AREA_THEME_TAXONOMY } from "@workspace/publication-standardisation/albo-area-theme";
import { EVIDENCE_THEMATIC_AREAS } from "@/data/evidenceInterventions";
import { publicStudies } from "./evidenceSource";
import { evidenceForTopic, topicsForEvidence } from "./civicEvidence";

it("links each mapped area to published evaluations and back to the same topic", () => {
  const available = new Set(
    publicStudies
      .filter((item) => item.evaluationStudies.length)
      .map((item) => item.primaryArea),
  );
  for (const area of EVIDENCE_THEMATIC_AREAS) {
    const links = topicsForEvidence(area);
    expect(links.length > 0).toBe(available.has(area));
    for (const { href } of links) {
      const topic = href.split("?argomento=")[1];
      expect(evidenceForTopic(topic).map((link) => link.href)).toContain(
        `/interventi-locali?area=${area}`,
      );
    }
  }
  for (const { id } of ALBO_PUBLIC_AREA_THEME_TAXONOMY.themes) {
    for (const { href } of evidenceForTopic(id)) {
      expect([...available]).toContain(href.split("?area=")[1]);
    }
  }
  expect(evidenceForTopic("non_classificato")).toEqual([]);
});
