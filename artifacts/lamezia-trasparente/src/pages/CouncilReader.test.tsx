import { describe, expect, it } from "vitest";
import { sourceLink } from "@/lib/sessionPlayback";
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

it("keeps local Facebook readings distinct from YouTube", () => {
  const video = "facebook:12345678";
  expect(readingSchema.safeParse({ ...draft, video }).success).toBe(true);
  expect(
    readingSchema.safeParse({ ...draft, video: video + "&x=1" }).success,
  ).toBe(false);
  expect(sourceLink(video, 12345)).toBe(
    "https://www.facebook.com/watch/?v=12345678&t=12",
  );
  expect(sourceLink(draft.video, 12345)).toBe(
    "https://www.youtube.com/watch?v=abcdefghijk&t=12s",
  );
});
