import { expect, it } from "vitest";
import { selectProgramme } from "../components/launch/SessionProgramme";
import { councilSessionV0ReviewedRecords } from "../data/councilSessionV0Reviewed";
const record = councilSessionV0ReviewedRecords.find(
  (r) => r.id === "albo-2026-297027-consiglio-comunale-2026-12-28",
)!;
it("keeps the alternative call within the same notice", () => {
  const at = (day: number) =>
    selectProgramme([record], Date.parse("2026-12-" + day + "T12:00:00+01:00"));
  expect(at(27).map((x) => x.date)).toEqual([record.scheduledAt.value]);
  expect(at(28).map((x) => x.date)).toEqual([record.secondConvocationAt]);
  expect(at(29)).toHaveLength(0);
});
it("omits demo and unverified dates", () => {
  expect(
    selectProgramme(
      [
        { ...record, isDemoFixture: true },
        { ...record, scheduledAt: { ...record.scheduledAt, value: null } },
      ],
      0,
    ),
  ).toEqual([]);
});
