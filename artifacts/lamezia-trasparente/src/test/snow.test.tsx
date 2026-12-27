import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { SnowToggle } from "@/components/season/SnowToggle";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { setSnow, snowsOn } from "@/lib/snow";

const christmas = new Date("2026-12-25T12:00:00Z");

afterEach(() => {
  setSnow(false);
  window.localStorage.clear();
  window.history.replaceState({}, "", "/");
  vi.useRealTimers();
});

describe("snow", () => {
  it.each([
    ["2026-12-07T12:00:00Z", false],
    ["2026-12-25T12:00:00Z", true],
    ["2027-01-06T22:59:00Z", true],
    ["2027-01-06T23:01:00Z", false],
    ["2027-07-01T12:00:00Z", false],
  ])("at %s it falls: %s", (at, falls) => {
    expect(snowsOn("/", new Date(at))).toBe(falls);
  });

  it("covers ordinary pages and leaves maps, weather and crime news alone", () => {
    for (const path of ["/", "/esplora", "/contratti/42", "/natale", "/albo/"])
      expect(snowsOn(path, christmas)).toBe(true);
    for (const path of [
      "/atlante-territoriale",
      "/temi",
      "/esplora/mappe",
      "/stagioni/",
      "/cronaca",
      "/beni-confiscati",
      "/legalita/trame-festival",
      "/esplora/legalita",
    ])
      expect(snowsOn(path, christmas)).toBe(false);
  });

  it("can be stopped and started, and remembers the choice", () => {
    setSnow(true);
    render(<SnowToggle />);
    fireEvent.click(screen.getByRole("button", { name: "Ferma la neve" }));
    expect(window.localStorage.getItem("lt-neve")).toBe("0");
    fireEvent.click(screen.getByRole("button", { name: "Fai nevicare" }));
    expect(window.localStorage.getItem("lt-neve")).toBe("1");
  });

  it.each([
    ["2026-12-25T12:00:00Z", "/contratti", 0],
    ["2026-12-25T12:00:00Z", "/cronaca", 0],
    ["2027-01-07T12:00:00Z", "/contratti", 0],
  ])("at %s the header of %s has %i snow buttons", (at, path, count) => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(at) });
    window.localStorage.setItem("lt-neve", "1");
    window.history.replaceState({}, "", path);
    render(
      <ThemeProvider>
        <Router>
          <Navbar />
        </Router>
      </ThemeProvider>,
    );
    expect(
      screen.queryAllByRole("button", { name: /neve|nevicare/ }),
    ).toHaveLength(count);
  });
});
