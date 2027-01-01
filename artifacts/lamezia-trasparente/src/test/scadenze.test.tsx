import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SourceLink } from "@/components/civic/SourceLink";
import { AirportTerminalWorks } from "@/components/opendata/AirportTerminalWorks";
import { WasteSourceReferences } from "@/components/opendata/WasteSourceReferences";
import {
  ALBO_PUBLICATION_ENDS,
  daysAfter,
  isClosedAlboAct,
  isCurrent,
  nextRomeDayBoundary,
  romeDay,
} from "@/lib/scadenze";
import { MacchinaComunale } from "@/pages/MacchinaComunale";

const src = path.resolve(import.meta.dirname, "..");
const files = readdirSync(src, { recursive: true, encoding: "utf8" })
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => !/(?:^|\/)test\/|\.test\.tsx?$/.test(file));
const read = (file: string) => readFileSync(path.join(src, file), "utf8");
const act = (id: number) =>
  `https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/${id}?p_p_state=pop_up`;

// 23:00 UTC in inverno è già il giorno dopo a Lamezia.
const lastMinute = (day: string) => new Date(day + "T22:59:59Z");
const nextDay = (day: string) => new Date(day + "T23:00:00Z");

describe("Scadenze", () => {
  it("conta i giorni a Lamezia, primo e ultimo compresi", () => {
    const notice = { from: "2026-12-12", until: "2026-12-27" };
    expect(romeDay(nextDay("2026-12-11"))).toBe("2026-12-12");
    expect(isCurrent(notice, lastMinute("2026-12-11"))).toBe(false);
    expect(isCurrent(notice, nextDay("2026-12-11"))).toBe(true);
    expect(isCurrent(notice, lastMinute("2026-12-27"))).toBe(true);
    expect(isCurrent(notice, nextDay("2026-12-27"))).toBe(false);
    expect(daysAfter("2026-12-12", 30)).toBe("2027-01-11");
  });

  it("trova la mezzanotte italiana anche nel cambio dell’ora legale", () => {
    for (const [at, next] of [
      ["2027-01-05T22:59:59.999Z", "2027-01-05T23:00:00.000Z"],
      ["2027-03-28T00:00:00Z", "2027-03-28T22:00:00.000Z"],
      ["2027-10-31T00:00:00Z", "2027-10-31T23:00:00.000Z"],
    ]) {
      expect(nextRomeDayBoundary(new Date(at))).toBe(Date.parse(next));
    }
  });

  it("rispetta una scadenza con orario esplicito nel giorno italiano", () => {
    const notice = { from: "2026-12-22", until: "2027-01-05", untilAt: "2027-01-05T12:00:00+01:00" };
    expect(isCurrent(notice, new Date("2026-12-21T22:59:59Z"))).toBe(false);
    expect(isCurrent(notice, new Date("2027-01-05T10:59:59Z"))).toBe(true);
    expect(isCurrent(notice, new Date("2027-01-05T11:00:00Z"))).toBe(false);
    for (const untilAt of ["2027-01-05T12:00:00", "2027-01-06T12:00:00+01:00", "invalid"]) {
      expect(isCurrent({ ...notice, untilAt }, new Date("2027-01-05T10:59:59Z"))).toBe(false);
    }
    const summer = { until: "2027-07-01", untilAt: "2027-07-01T12:00:00+02:00" };
    expect(isCurrent(summer, new Date("2027-07-01T09:59:59Z"))).toBe(true);
    expect(isCurrent(summer, new Date("2027-07-01T10:00:00Z"))).toBe(false);
  });

  it("conosce la fine di pubblicazione di ogni atto dell’Albo citato", () => {
    const missing = files
      .filter((file) => /\.(?:tsx?|json)$/.test(file))
      .flatMap((file) =>
        [
          ...read(file).matchAll(
            /papca-ap\/-\/papca\/display\/(\d+)|\$\{alboAct\}(\d+)|recordId: (\d+)/g,
          ),
        ].map((match) => ({ file, id: match[1] ?? match[2] ?? match[3] })),
      )
      .filter(({ id }) => !ALBO_PUBLICATION_ENDS[id]);
    expect(missing).toEqual([]);
  });

  it("usa per le sedute la stessa data di fine pubblicazione", () => {
    const notices = [
      ...read("data/councilSessionV0Reviewed.ts").matchAll(
        /recordId: (\d+),[^}]*?publicationEnd: "([^"]+)"/g,
      ),
    ];
    expect(notices.length).toBeGreaterThan(10);
    for (const [, id, end] of notices) {
      expect([id, ALBO_PUBLICATION_ENDS[id]]).toEqual([id, end]);
    }
  });

  it("dà una scadenza a chi scrive un termine nella pagina", () => {
    const month =
      "(?:gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)";
    const deadline = new RegExp(
      `\\b(?:entro|fino al|scade|termine)\\b(?:[^.<>]|<[^>]*>){0,60}?\\b\\d{1,2}°?\\s+${month}\\s+202[6-9]`,
      "i",
    );
    const found = files
      .filter((file) => /^(?:components|pages)\/.*\.tsx$/.test(file))
      .filter((file) => !/\/Admin/.test(file))
      .filter((file) => {
        const text = read(file);
        return deadline.test(text) && !text.includes("@/lib/scadenze");
      });
    expect(found).toEqual([]);
  });

  it("toglie il link a un atto non più pubblicato, non il riferimento", () => {
    const { rerender } = render(
      <SourceLink href={act(292582)} now={lastMinute("2026-12-27")}>
        Determina n. 2033
      </SourceLink>,
    );
    expect(screen.getByRole("link", { name: "Determina n. 2033" })).toHaveAttribute(
      "href",
      act(292582),
    );
    rerender(
      <SourceLink href={act(292582)} now={nextDay("2026-12-27")}>
        Determina n. 2033
      </SourceLink>,
    );
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText(/Determina n. 2033/)).toHaveTextContent(
      "Determina n. 2033 pubblicazione conclusa",
    );
    expect(isClosedAlboAct("https://www.comune.lamezia-terme.cz.it/")).toBe(false);
    expect(isClosedAlboAct(null)).toBe(false);
  });
});

describe("Contenuti a tempo", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("chiude il controllo sulle tariffe TARI dopo trenta giorni", () => {
    const heading = "TARI 2027: tariffe definitive non confermate";
    const { rerender } = render(
      <WasteSourceReferences now={lastMinute("2027-01-29")} />,
    );
    expect(screen.getByRole("heading", { name: heading })).toBeVisible();
    rerender(<WasteSourceReferences now={nextDay("2027-01-29")} />);
    expect(screen.queryByRole("heading", { name: heading })).not.toBeInTheDocument();
    expect(screen.getByText(/raccolta differenziata nel/)).toBeVisible();
  });

  it("distingue il resoconto del Consiglio dal controllo ufficiale MEF", () => {
    const { rerender } = render(
      <WasteSourceReferences now={lastMinute("2026-12-29")} />,
    );
    expect(screen.getByText(/la Giunta ha proposto al Consiglio/)).toBeVisible();
    expect(screen.queryByText(/14 favorevoli e 8 contrari/)).not.toBeInTheDocument();
    rerender(<WasteSourceReferences now={nextDay("2026-12-29")} />);
    const section = screen.getByRole("heading", {
      name: "TARI 2027: tariffe definitive non confermate",
    }).parentElement!;
    expect(within(section).getByText(/Secondo il Lametino/)).toHaveTextContent(
      "14 favorevoli e 8 contrari",
    );
    expect(within(section).getByText(/Al 30 dicembre/)).toHaveTextContent(
      "non risultano delibere TARI 2027 di Lamezia",
    );
    expect(within(section).getByText(/Il testo definitivo non è stato verificato/)).toBeVisible();
    expect(within(section).getByRole("link", { name: "Resoconto del Consiglio (il Lametino)" }))
      .toHaveAttribute("href", "https://www.lametino.it/ultime/consiglio-comunale-di-lamezia-conferma-aliquote-irpef-imu-e-tari-approvate-anche-alcune-variazioni-di-bilancio.html");
    expect(within(section).getByRole("link", { name: /Verifica le delibere 2027/ })).toHaveAttribute(
      "href", expect.stringContaining("annosel=2027"),
    );
    expect(within(section).queryByRole("link", { name: /Proposta di Giunta/ })).not.toBeInTheDocument();
  });

  it("tiene le misure sulla TARI 2027 e lascia il consiglio sull’ISEE al 2026", () => {
    const { rerender } = render(
      <WasteSourceReferences now={lastMinute("2026-12-31")} />,
    );
    expect(screen.getByText(/dopo il 20 dicembre/)).toBeInTheDocument();
    rerender(<WasteSourceReferences now={nextDay("2026-12-31")} />);
    expect(screen.queryByText(/dopo il 20 dicembre/)).not.toBeInTheDocument();
    expect(screen.getByText(/Bonus TARI e compostiera/)).toBeVisible();
    rerender(<WasteSourceReferences now={nextDay("2027-12-31")} />);
    expect(screen.queryByText(/Bonus TARI e compostiera/)).not.toBeInTheDocument();
  });

  it("toglie la previsione sul cantiere del terminal, non il contratto", () => {
    const { rerender } = render(
      <AirportTerminalWorks now={lastMinute("2026-12-31")} />,
    );
    expect(screen.getByText(/ha indicato fine dicembre/)).toBeVisible();
    rerender(<AirportTerminalWorks now={nextDay("2026-12-31")} />);
    expect(screen.queryByText(/ha indicato fine dicembre/)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /ANSA/ })).not.toBeInTheDocument();
    expect(screen.getByText(/La consegna dei lavori non è verificata/)).toBeVisible();
    expect(screen.getByText("60.878.340,87 €")).toBeVisible();
  });

  it("non tiene oltre sei mesi una notizia mai confermata", () => {
    vi.setSystemTime(lastMinute("2026-12-03"));
    const { unmount } = render(<MacchinaComunale />);
    expect(
      screen.getByRole("region", { name: "Segnali pubblici da verificare" }),
    ).toBeVisible();
    unmount();
    vi.setSystemTime(nextDay("2026-12-03"));
    render(<MacchinaComunale />);
    expect(
      screen.queryByRole("region", { name: "Segnali pubblici da verificare" }),
    ).not.toBeInTheDocument();
  });
});
