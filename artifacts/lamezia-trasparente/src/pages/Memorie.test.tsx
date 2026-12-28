import axe from "axe-core";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { letture } from "@/data/lettureMemorie";
import { entries, readings } from "@/data/vocabolario";
import { poems } from "@/data/poesie";
import { stories } from "@/data/leggende";
import calendar from "@/data/calendario.json";
import { daysAfter, romeDay } from "@/lib/scadenze";
import { dailyStories, Memorie } from "./Memorie";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("links each editorial caption to a published record", () => {
  for (const story of letture) {
    const { pathname, searchParams: params } = new URL(
      story.href,
      "https://example.org",
    );
    expect(story.description.trim().split(/\s+/).length).toBeLessThanOrEqual(
      20,
    );
    const id = params.get("storia");
    switch (pathname) {
      case "/vocabolario/":
        if (params.get("vista") === "proverbi")
          expect(
            readings.some(
              (r) => r.genre === "Proverbio" && r.id === params.get("testo"),
            ),
          ).toBe(true);
        else
          expect(entries.some((e) => e.id === params.get("voce"))).toBe(true);
        break;
      case "/poesie/":
        expect(poems.some((p) => p.id === params.get("testo"))).toBe(true);
        break;
      case "/leggende/":
        expect(stories.some((s) => s.id === id)).toBe(true);
        break;
      case "/calendario-civico/":
        expect(
          calendar.episodes.some(
            (e) => e.id === id && e.day === params.get("giorno"),
          ),
        ).toBe(true);
        break;
      default:
        throw new Error(story.href);
    }
  }
});

it("cycles through every lead, with no repeats across adjacent days or the year boundary", () => {
  const leads = new Set<string>();
  for (let i = 0; i < letture.length; i++) {
    const day = daysAfter("2026-12-27", i);
    const current = dailyStories(day);
    const next = dailyStories(daysAfter(day, 1));
    expect(new Set(current.map((s) => s.category)).size).toBe(3);
    expect(new Set([...current, ...next].map((s) => s.href)).size).toBe(6);
    leads.add(current[0].href);
  }
  expect(leads.size).toBe(letture.length);
});

it.each([
  ["2026-12-28T22:59:30Z", "2026-12-29"],
  ["2027-03-28T21:59:30Z", "2027-03-29"],
  ["2027-10-31T22:59:30Z", "2027-11-01"],
])(
  "resets the carousel after midnight in Italy even on tab restore (%s)",
  (time, tomorrow) => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(time) });
    render(<Memorie />);
    const region = within(
      screen.getByRole("region", { name: "Le letture del giorno" }),
    );
    const current = () => region.getByRole("link").getAttribute("href");
    const today = dailyStories(romeDay());
    expect(current()).toBe(today[0].href);
    const next = region.getByRole("button", { name: "Racconto successivo" });
    fireEvent.click(next);
    expect(current()).toBe(today[1].href);
    fireEvent.click(next);
    expect(current()).toBe(today[2].href);
    fireEvent.click(next);
    expect(current()).toBe(today[0].href);
    fireEvent.click(
      region.getByRole("button", { name: "Racconto precedente" }),
    );
    expect(current()).toBe(today[2].href);
    fireEvent(window, new Event("pageshow"));
    expect(current()).toBe(today[2].href);
    vi.setSystemTime(new Date(Date.now() + 60_000));
    fireEvent(document, new Event("visibilitychange"));
    expect(current()).toBe(dailyStories(tomorrow)[0].href);
  },
);

it("keeps all nine destinations accessible, independent of the reading", async () => {
  const { container } = render(<Memorie />);
  const index = screen.getByRole("navigation", { name: "Raccolte di Memorie" });
  expect(within(index).getAllByRole("link")).toHaveLength(9);
  expect(screen.getByRole("link", { name: "Preferiti" })).toHaveAttribute(
    "href",
    "/preferiti",
  );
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
});
