import { describe, expect, it } from "vitest";
import { isPublicationAtReading } from "./scadenze";

describe("publication window at the archive reading", () => {
  const reading = "2026-12-28T15:42:03.231Z";
  it("uses the inclusive starting and ending day, not the current browser date", () => {
    expect(isPublicationAtReading({start:"2026-12-28",end:"2027-01-12"}, reading)).toBe(true);
    expect(isPublicationAtReading({start:"2026-12-01",end:"2026-12-28"}, reading)).toBe(true);
    expect(isPublicationAtReading({start:"2026-12-01",end:"2026-12-27"}, reading)).toBe(false);
    expect(isPublicationAtReading({start:"2026-12-29",end:"2027-01-12"}, reading)).toBe(false);
  });
  it("uses the civil date in Rome, even when UTC is still the previous day", () => {
    expect(isPublicationAtReading({start:"2026-12-29",end:"2026-12-29"}, "2026-12-28T23:15:00Z")).toBe(true);
  });
  it("does not misrepresent malformed intervals or an invalid observation", () => {
    expect(isPublicationAtReading({start:"2026-02-31",end:"2027-01-12"}, reading)).toBe(false);
    expect(isPublicationAtReading({start:"2026-12-28",end:"2026-12-27"}, reading)).toBe(false);
    expect(isPublicationAtReading({start:"2026-12-01",end:"2026-12-28"}, "not a timestamp")).toBe(false);
  });
});
