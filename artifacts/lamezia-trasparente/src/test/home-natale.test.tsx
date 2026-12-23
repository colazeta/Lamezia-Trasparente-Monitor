import { afterEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { HomeNatale } from "@/components/home/HomeNatale";
import { isChristmasSeason } from "@/lib/christmasSeason";
import { Home } from "@/pages/Home";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("segue il calendario italiano dall’Immacolata all’Epifania", () => {
  // Mezzanotte a Roma corrisponde alle 23 UTC del giorno prima.
  expect(isChristmasSeason(new Date("2026-12-07T22:59:00Z"))).toBe(false);
  expect(isChristmasSeason(new Date("2026-12-07T23:00:00Z"))).toBe(true);
  expect(isChristmasSeason(new Date("2026-12-31T23:30:00Z"))).toBe(true);
  expect(isChristmasSeason(new Date("2027-01-06T22:59:00Z"))).toBe(true);
  expect(isChristmasSeason(new Date("2027-01-06T23:00:00Z"))).toBe(false);
  expect(isChristmasSeason(new Date("2027-07-15T10:00:00Z"))).toBe(false);
});

it("sparisce fuori stagione", () => {
  const { container } = render(
    <HomeNatale now={new Date("2027-03-01T10:00:00Z")} />,
  );
  expect(container.innerHTML).toBe("");
});

it("nella pagina iniziale porta alla sezione Natale dopo gli atlanti", () => {
  vi.setSystemTime(new Date("2026-12-23T12:00:00Z"));
  vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
  render(<Home />);
  const banner = screen.getByRole("link", { name: /Natale lametino/ });
  expect(banner.getAttribute("href")).toBe("/natale");
  const atlases = screen.getByRole("navigation", {
    name: "Gli atlanti di Lamezia",
  });
  expect(
    atlases.compareDocumentPosition(banner) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
});
