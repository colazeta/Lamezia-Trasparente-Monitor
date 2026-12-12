import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { civilDayKey, CivicDateStamp } from "./CivicDateStamp";

describe("Civil day in Lamezia", () => {
  it("preserves printed dates and localises timed instants to Rome across DST and year changes", () => {
    expect(civilDayKey("2024-02-29")).toBe("2024-02-29");
    expect(civilDayKey("2026-08-03T22:15:00Z")).toBe("2026-08-04");
    expect(civilDayKey("2026-12-31T23:15:00Z")).toBe("2027-01-01");
    expect(civilDayKey("2026-12-31T23:15:00+01:00")).toBe("2026-12-31");
    expect(civilDayKey("2026-08-03T23:15")).toBe("2026-08-03");
  });
  it("never substitutes a plausible date for an invalid or incomplete value", () => {
    for (const value of [
      "2026-02-29",
      "2026-00-01",
      "2026-09-04T27:00",
      "2026-04",
      "ieri",
      undefined,
      null,
    ]) {
      expect(civilDayKey(value)).toBeNull();
    }
    const { container, rerender } = render(<CivicDateStamp value={null} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<CivicDateStamp value="2026-08-03T22:15:00Z" />);
    expect(container.querySelector("time")).toHaveAttribute(
      "datetime",
      "2026-08-04",
    );
  });
});
