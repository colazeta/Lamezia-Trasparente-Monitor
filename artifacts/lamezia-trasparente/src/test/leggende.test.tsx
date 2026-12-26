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
  expect(screen.getAllByRole("article")).toHaveLength(3);
  expect(screen.getByText("Il colle di fronte al castello")).toBeTruthy();
  expect(screen.getByText(/Apri l’Atlante/).getAttribute("href")).toContain(
    "quartiere%3Anicastro",
  );
});
it("apre il racconto dal link permanente", () => {
  history.replaceState(null, "", "/leggende/?storia=ligea");
  render(<Leggende />);
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(screen.getByText("L’ultima riva di Ligea")).toBeTruthy();
  expect(screen.getByText("Fonti e illustrazioni")).toBeTruthy();
  expect(screen.getByText(/generate con IA/)).toBeTruthy();
});

it("mantiene la ricerca passando dalla mappa al racconto e ritorno", () => {
  render(<Leggende />);
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "fate" },
  });
  fireEvent.click(screen.getByRole("link", { name: "Mappa" }));
  expect(screen.getAllByRole("article")).toHaveLength(2);
  fireEvent.click(screen.getByText("Le fate del Canne"));
  expect(screen.getByText(/Fonte ·/)).toBeTruthy();
  fireEvent.click(screen.getByText(/Torna alla mappa/));
  expect(screen.getByRole("searchbox").getAttribute("value")).toBe("fate");
  expect(screen.getAllByRole("article")).toHaveLength(2);
});
it("azzera anche la zona quando la ricerca non restituisce risultati", () => {
  history.replaceState(null, "", "/leggende/?area=nicastro&q=jestima");
  render(<Leggende />);
  fireEvent.click(screen.getByText("Azzera i filtri"));
  expect(screen.getAllByRole("article")).toHaveLength(stories.length);
});

it.each(stories)("mostra contesto e fonti distinte per $id", (s) => {
  history.replaceState(null, "", "/leggende/?storia=" + s.id);
  render(<Leggende />);
  const block = screen.getByRole("region", { name: s.context.heading });
  for (const p of s.context.paragraphs) expect(block.textContent).toContain(p);
  expect(block.querySelector("a")?.getAttribute("href")).toBe(s.context.url);
  expect(new URL(s.context.url).protocol).toBe("https:");
  expect(s.context.url).not.toBe(s.url);
});
it("trova i racconti anche dai dettagli del contesto", () => {
  render(<Leggende />);
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "Tiriolo" },
  });
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(screen.getByText("Scheria era qui?")).toBeTruthy();
});

it("accompagna la lettura attraverso l’intera raccolta", () => {
  render(<Leggende />);
  fireEvent.click(screen.getByText("Inizia il viaggio"));
  for (const [index, s] of stories.entries()) {
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(s.title);
    const paragraphs = screen
      .getByRole("article")
      .querySelectorAll(".lt-body p");
    expect(Array.from(paragraphs, (p) => p.textContent)).toEqual(s.story);
    expect(s.onward.id).toBe(stories[(index + 1) % stories.length].id);
    fireEvent.click(screen.getByText(s.onward.lead));
  }
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
    stories[0].title,
  );
});
it("non anticipa una leggenda fuori dalla zona scelta", () => {
  history.replaceState(null, "", "/leggende/?area=nicastro&storia=ingrid");
  render(<Leggende />);
  const next = screen.getByRole("link", { name: /Torna all’inizio/ });
  expect(next.getAttribute("href")).toContain("storia=canne");
  expect(next.textContent).not.toContain("Sambiase");
});

it("dalla Veterana apre il nome popolare e la traccia storica", () => {
  history.replaceState(null, "", "/leggende/?storia=veterana");
  render(<Leggende />);
  expect(screen.getByRole("link", { name: /Vocabolario · cucchiarelle/ })
    .getAttribute("href")).toBe("/vocabolario/?voce=cucchiarelle");
  expect(screen.getByRole("link", { name: /Traccia storica · La Veterana/ })
    .getAttribute("href")).toBe("/tracce/#veterana");
});

it("ritrova la testimonianza di Kircher nella piana", () => {
  history.replaceState(null, "", "/leggende/?area=eufemia&q=kircher");
  render(<Leggende />);
  expect(screen.getAllByRole("article")).toHaveLength(1);
  fireEvent.click(screen.getByText("La nube sopra Sant’Eufemia"));
  expect(screen.getByRole("link", { name: /Traccia storica · Abbazia/ })
    .getAttribute("href")).toBe("/tracce/#abbazia-santa-maria");
});
