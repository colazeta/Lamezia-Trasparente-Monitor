import { readFileSync } from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  isDark,
  memories,
  modeOf,
  snowDaysIn,
  weekIndexAt,
  weekLabel,
  weeks,
} from "@/data/stagioni";
import { Stagioni } from "@/pages/Stagioni";

const christmas = new Date("2026-12-24T12:00:00Z");
const summer = new Date("2026-07-29T12:00:00Z");
const weekOf = (date: Date) => weeks[weekIndexAt(date)];

describe("settimane", () => {
  it("coprono tutto l’anno e contengono la data di oggi", () => {
    expect(weeks).toHaveLength(52);
    expect(weekLabel(weekOf(christmas))).toBe("21–27 dicembre");
    expect(weekLabel(weekOf(summer))).toBe("27 luglio – 2 agosto");
    expect(weekLabel(weekOf(new Date("2027-01-02T12:00:00Z")))).toBe(
      "28 dicembre – 3 gennaio",
    );
    expect(weekLabel(weekOf(new Date("2027-01-04T12:00:00Z")))).toBe("5–11 gennaio");
    expect(weekLabel(weekOf(new Date("2028-02-29T12:00:00Z")))).toBe(
      "23 febbraio – 1 marzo",
    );
  });

  it("riportano le medie della serie climatica del sito", () => {
    const { daily } = JSON.parse(
      readFileSync(
        path.resolve(import.meta.dirname, "../data/generated/lameziaClimateDaily.json"),
        "utf8",
      ),
    ) as { daily: { date: string; tMax: number; precipitation: number }[] };
    for (const week of [weekOf(christmas), weekOf(summer)]) {
      const days = daily.filter(({ date }) => {
        const year = Number(date.slice(0, 4));
        const day = date.slice(5);
        return year >= 1996 && year <= 2025 && day >= week.from && day <= week.to;
      });
      expect(days).toHaveLength(210);
      const max = days.reduce((sum, day) => sum + day.tMax, 0) / 210;
      const rain = days.reduce((sum, day) => sum + day.precipitation, 0) / 30;
      expect(Math.abs(week.max - max)).toBeLessThan(0.3);
      expect(Math.abs(week.rain - rain)).toBeLessThan(1);
    }
  });

  it("scelgono neve d’inverno, poi freddo, pioggia o caldo", () => {
    expect(modeOf(weekOf(christmas))).toBe("neve");
    expect(modeOf(weekOf(summer))).toBe("caldo");
    expect(modeOf(weekOf(new Date("2026-03-10T12:00:00Z")))).toBe("freddo");
    expect(modeOf(weekOf(new Date("2026-11-18T12:00:00Z")))).toBe("pioggia");
  });
});

it("conta la neve solo dove si conoscono i singoli giorni", () => {
  expect(snowDaysIn(weekOf(christmas))).toBe(0);
  expect(snowDaysIn(weekOf(new Date("2026-12-16T12:00:00Z")))).toBe(2);
  expect(snowDaysIn(weekOf(new Date("2026-01-14T12:00:00Z")))).toBeNull();
  expect(snowDaysIn(weekOf(new Date("2027-01-01T12:00:00Z")))).toBeNull();
});

it("segue il tramonto di Lamezia", () => {
  const week = weekOf(christmas);
  expect(isDark(week, new Date("2026-12-24T15:15:00Z"))).toBe(false);
  expect(isDark(week, new Date("2026-12-24T16:15:00Z"))).toBe(true);
  expect(isDark(week, new Date("2026-12-24T05:30:00Z"))).toBe(true);
});

it("si apre sulla settimana in corso e cambia con la stagione", () => {
  render(<Stagioni now={christmas} />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    "Che tempo fa di solito",
  );
  expect(screen.getByText("In questi giorni, 21–27 dicembre")).toBeTruthy();
  expect(document.querySelector(".sg-value")?.textContent).toBe("0 cm");
  expect(screen.getByRole("button", { name: "Neve" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  fireEvent.click(screen.getByRole("button", { name: "Caldo" }));
  expect(document.querySelector(".sg-value")?.textContent).toMatch(/^2\d°$/);
  expect(screen.getByRole("heading", { name: /Minima e massima/ })).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Torna a oggi" }));
  expect(screen.getByText("In questi giorni, 21–27 dicembre")).toBeTruthy();
});

it("legge gli anni anche da tastiera", () => {
  render(<Stagioni now={christmas} />);
  const chart = screen.getByRole("slider", { name: "Pioggia per anno" });
  expect(chart).toHaveAttribute("aria-valuenow", "2019");
  fireEvent.keyDown(chart, { key: "ArrowLeft" });
  expect(chart).toHaveAttribute("aria-valuenow", "2018");
});

it("dichiara limiti e fonti e permette di fermare l’animazione", () => {
  render(<Stagioni now={christmas} />);
  expect(screen.getByText(/da un modello meteorologico/)).toBeTruthy();
  expect(screen.getByText(/Non sono previsioni né allerte/)).toBeTruthy();
  for (const { url } of memories) {
    expect(new URL(url).protocol).toBe("https:");
    expect(document.querySelector(`a[href="${url}"]`)).toBeTruthy();
  }
  const button = screen.getByRole("button", { name: "Ferma l’animazione" });
  fireEvent.click(button);
  expect(button.textContent).toBe("Avvia l’animazione");
  expect(document.querySelector('.sg-hero[data-paused="true"]')).toBeTruthy();
});
