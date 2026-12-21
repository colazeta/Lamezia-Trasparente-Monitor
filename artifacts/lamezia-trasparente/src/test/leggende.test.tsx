import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { stories, zones } from "@/data/leggende";
import { Leggende } from "@/pages/Leggende";

vi.mock("react-leaflet", () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
  CircleMarker: () => null,
  TileLayer: () => null,
  Tooltip: () => null,
}));
afterEach(() => {
  cleanup();
  history.replaceState(null, "", "/");
});

it("mantiene riferimenti univoci e fonti navigabili", () => {
  expect(new Set(stories.map((s) => s.id)).size).toBe(stories.length);
  for (const s of stories) {
    expect(new URL(s.url).protocol).toBe("https:");
    expect(zones[s.zone].atlas).toBeTruthy();
  }
});
it("distingue le due tradizioni sulle fate e cerca nel testo", () => {
  render(<Leggende />);
  const input = screen.getByRole("searchbox");
  fireEvent.change(input, { target: { value: "fate" } });
  expect(screen.getAllByRole("article")).toHaveLength(2);
  fireEvent.change(input, { target: { value: "jestima" } });
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(screen.getByText(/anello delle Fate/)).toBeTruthy();
});
it("collega la zona all’Atlante", () => {
  history.replaceState(null, "", "/leggende/?area=nicastro");
  render(<Leggende />);
  expect(screen.getAllByRole("article")).toHaveLength(2);
  expect(screen.getByText(/Apri l’Atlante/).getAttribute("href")).toContain(
    "quartiere%3Anicastro",
  );
});
it("apre il racconto dal link permanente", () => {
  history.replaceState(null, "", "/leggende/?storia=ligea");
  render(<Leggende />);
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(screen.getByText("L’ultima riva di Ligea")).toBeTruthy();
});
