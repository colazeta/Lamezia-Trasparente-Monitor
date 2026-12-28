import { describe, expect, it } from "vitest";
import { readingSchema } from "./CouncilReader";

const draft = {
  version: "lt-reading-1",
  type: "lt:InstitutionalSession",
  authority: "079160",
  organ: "CC",
  date: "2026-03-15",
  video: "abcdefghijk",
  mode: "automatic",
  publish: false,
  inputHash: "f".repeat(64),
  gaps: [],
  chapters: [
    {
      key: "1",
      title: "Apertura",
      decision: null,
      type: null,
      blocks: [{ ms: 400, text: "Intervento", label: "", evidence: "" }],
    },
  ],
};
describe("Local council reading", () => {
  it("keeps local drafts separate from approved editions", () => {
    expect(readingSchema.safeParse(draft).success).toBe(true);
    for (const change of [
      { publish: true },
      { video: "https://example.org" },
      { chapters: [] },
      { chapters: [...draft.chapters, ...draft.chapters] },
      { date: "2026-02-31" },
    ]) {
      expect(readingSchema.safeParse({ ...draft, ...change }).success).toBe(
        false,
      );
    }
  });
});
