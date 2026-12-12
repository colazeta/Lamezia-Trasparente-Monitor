import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LAMEZIA_PNRR_STATIC_VIEW } from "@/data/lameziaPnrr";
import { matchPayments, paymentData, paymentSummary } from "@/lib/pnrrPayments";
import { linkPnrrSpending, pnrrLiquidations } from "@/lib/pnrrSpending";
import { ActExport, ProjectExport } from "@/pages/PnrrExport";

const projects = LAMEZIA_PNRR_STATIC_VIEW.projects;
const project = projects.find((p) => p.cup === "C81B21003550001")!;
const entry = paymentData.projects.find((p) => p.cup === project.cup)!;
const local = "Comune di Lamezia Terme";

describe("ReGiS payments", () => {
  it("uses a unique CUP on both sides before filtering", () => {
    const sameCup = { ...project, key: "second", cup: " c81b21003550001 " };
    expect(matchPayments([sameCup]).get("second")).toEqual(entry);
    expect(matchPayments([project, sameCup]).size).toBe(0);
    expect(matchPayments([project], [entry, entry]).size).toBe(0);
    expect(matchPayments([{ ...project, cup: null }]).size).toBe(0);
  });

  it("separates implementers and limits each denominator to projects with recorded PNRR payments", () => {
    const index = matchPayments(projects);
    const municipality = paymentSummary(projects, index, local);
    expect(municipality).toMatchObject({
      matched: 18,
      count: 16,
      paid: 15563187.44,
      funded: 42579609.52,
    });
    expect(municipality.share).toBeCloseTo(15563187.44 / 42579609.52);
    expect(paymentSummary(projects, index, "Regione Calabria")).toMatchObject({
      matched: 1,
      count: 1,
      paid: 51160.35,
      funded: 308817.67,
    });
  });

  it("represents missing payments differently from a recorded zero", () => {
    const run = (paidPnrr: number | null) =>
      paymentSummary(
        [project],
        matchPayments([project], [{ ...entry, paidPnrr }]),
        local,
      );
    expect(run(null)).toEqual({
      matched: 1,
      count: 0,
      paid: null,
      funded: null,
      share: null,
    });
    expect(run(0)).toEqual({
      matched: 1,
      count: 1,
      paid: 0,
      funded: entry.fundedPnrr,
      share: 0,
    });
    expect(run(Number.NaN).count).toBe(0);
  });
});

function csv(name: RegExp) {
  const anchor = screen.getByRole("link", { name });
  expect(anchor).toHaveAttribute("download", expect.stringMatching(/\.csv$/));
  const href = anchor.getAttribute("href")!;
  expect(href).toMatch(/^data:text\/csv;charset=utf-8,%EF%BB%BF/);
  const lines = decodeURIComponent(href.slice(href.indexOf(",") + 1))
    .slice(1)
    .trimEnd()
    .split("\r\n");
  expect(lines).toHaveLength(2);
  return lines[1];
}

describe("PNRR downloads", () => {
  it("uses only the selected projects, keeps financial scopes separate and escapes spreadsheet formulas", () => {
    const selection = { ...project, title: '\t=ALERT("demo");\nseconda riga' };
    const spending = linkPnrrSpending(projects, {
      A015882CCD: {
        id: 1,
        cup: entry.cup,
        awardAmount: 83.91,
        events: [],
        outcome: null,
        method: null,
      },
    });
    render(
      <ProjectExport
        projects={[selection]}
        spending={spending}
        payments={matchPayments(projects)}
        edition="2026-09-11"
        registerDate="2026-10-12"
      />,
    );
    const row = csv(/Scarica i progetti/);
    expect(row).toContain('"\'=ALERT(""demo""); seconda riga"');
    expect(row).toContain(project.projectSourceUrl);
    expect(row).toContain('"A015882CCD";1;"83,91";"2026-10-12"');
    expect(row).toContain(
      '"7800000,00";"6500000,00";"2850143,19";"2850143,19"',
    );
    expect(row).toContain(paymentData.referenceDate);
    expect(row).toContain(paymentData.notesUrl);
    expect(row).not.toContain("C83J23000100006");
  });

  it("leaves missing amounts empty while retaining reported zeroes", () => {
    const payments = matchPayments(
      [project],
      [{ ...entry, paidTotal: 0, paidPnrr: null }],
    );
    render(
      <ProjectExport
        projects={[{ ...project, importoFinanziato: null }]}
        spending={new Map()}
        payments={payments}
        edition="2026-09-11"
      />,
    );
    const row = csv(/Scarica i progetti/);
    expect(row).toContain(';;"2026-09-11"');
    expect(row).toContain('"6500000,00";"0,00";;');
  });

  it("exports the active liquidation selection with its source and warning", () => {
    const act = pnrrLiquidations.find((a) => a.amount === 64816.16)!;
    render(<ActExport acts={[act]} />);
    const row = csv(/Scarica gli atti/);
    for (const text of [
      act.cup,
      act.date,
      act.source,
      act.url,
      "64816,16",
      "non attestano il pagamento",
    ])
      expect(row).toContain(text);
  });

  it("does not offer an empty CSV", () => {
    render(<ActExport acts={[]} />);
    expect(screen.queryByRole("link")).toBeNull();
  });
});
