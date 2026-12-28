import axe from "axe-core";
import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { councilSessionV0ReviewedRecords as archive } from "@/data/councilSessionV0Reviewed";
import DecisionAgenda, { calendarDays } from "./DecisionAgenda";

const now = Date.parse("2026-12-28T13:00:00+01:00");
const ids = ["297640", "297027", "296164"];
const sample = ids.map(
  (id) => archive.find((s) => s.id.startsWith("albo-2026-" + id + "-"))!,
);
function Agenda() {
  const [picked, onPick] = useState("");
  return <DecisionAgenda picked={picked} onPick={onPick} records={sample} />;
}

afterEach(() => vi.restoreAllMocks());

describe("Decisioni", () => {
  it("uses the reviewed dates including the archive, and opens every point with its source", async () => {
    vi.spyOn(Date, "now").mockReturnValue(now);
    const { container } = render(<Agenda />);
    const selected = screen.getByRole("button", { name: "30 dicembre 2026" });
    expect(selected).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByText("Prevenire gli allagamenti in via Raul Morelli"),
    ).toBeVisible();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.queryByRole("button", { name: /29 dicembre/ })).toBeNull();
    expect(
      (
        await axe.run(container, {
          rules: {
            "color-contrast": { enabled: false },
            region: { enabled: false },
          },
        })
      ).violations,
    ).toEqual([]);
    for (const [i, n] of [16, 28, 1].entries()) {
      const session = sample[i];
      const day = session.scheduledAt.value!.slice(8, 10);
      const button = screen.getByRole("button", {
        name: day + " dicembre 2026",
      });
      fireEvent.click(button);
      expect(screen.getByRole("button", { pressed: true })).toBe(button);
      fireEvent.click(
        screen.getByRole("button", { name: /^Vedi tutti|Leggi il punto/ }),
      );
      const dialog = within(
        screen.getByRole("dialog", { name: "Ordine del giorno" }),
      );
      expect(
        dialog.getByRole("link", { name: "Scheda e fonti" }),
      ).toHaveAttribute("href", "/convocazioni/" + session.id);
      expect(dialog.getAllByRole("listitem")).toHaveLength(n);
      expect(
        dialog.getAllByRole("listitem").map((item) => item.textContent),
      ).toEqual(session.agenda.value);
      fireEvent.click(dialog.getByRole("button", { name: "Chiudi" }));
    }
  });

  it("keeps all meetings on a day and never assigns a multi-day agenda to one date", () => {
    vi.spyOn(Date, "now").mockReturnValue(
      Date.parse("2026-12-07T12:00:00+01:00"),
    );
    const records = archive.filter((r) =>
      /^albo-2026-(289929|289930)-/.test(r.id),
    );
    const { container } = render(
      <DecisionAgenda picked="" onPick={() => {}} records={records} />,
    );
    const link = container.querySelector(
      'a[href="/convocazioni/albo-2026-289929-commissione-iv-2026-12-09"]',
    )!;
    expect(link).toHaveTextContent("L’avviso riguarda più date");
    expect(link.closest("article")?.querySelector("ol")).toBeNull();
    expect(
      screen.getByRole("heading", { name: "V Commissione" }),
    ).toBeVisible();
  });

  it("keeps Rome dates over a year boundary, drops unverified dates, postponements and demos, falls back to the latest", () => {
    const r = sample[0];
    const next = {
      ...r,
      scheduledAt: { ...r.scheduledAt, value: "2026-12-31T23:15:00Z" },
    };
    const later = Date.parse("2026-12-31T00:00:00Z");
    expect(calendarDays([sample[1], next, r], later).initial).toBe(
      "2027-01-01",
    );
    expect(calendarDays([sample[1], r], later).initial).toBe("2026-12-30");
    expect(
      calendarDays(
        [
          { ...r, isDemoFixture: true },
          { ...r, sessionStatus: { ...r.sessionStatus, value: "rinviata" } },
          {
            ...r,
            scheduledAt: { ...r.scheduledAt, sourceStatus: "da_verificare" },
          },
          { ...r, provenance: undefined },
        ],
        now,
      ).days,
    ).toEqual([]);
  });

  it("displays neither an invented time nor an unverified agenda", () => {
    const r = sample[0];
    const { container } = render(
      <DecisionAgenda
        picked=""
        onPick={() => {}}
        records={[
          {
            ...r,
            scheduledAt: { ...r.scheduledAt, value: "2026-12-30" },
            agenda: { ...r.agenda, sourceStatus: "da_verificare" },
          },
        ]}
      />,
    );
    expect(container.querySelector("time, ol")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Apri la convocazione" }),
    ).toHaveAttribute("href", "/convocazioni/" + r.id);
  });
});
