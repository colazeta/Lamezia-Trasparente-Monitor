import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Feeds } from "@/pages/Feeds";
import { BeniConfiscati } from "@/pages/BeniConfiscati";

const api = vi.hoisted(() => ({ data: "<html>Anteprima statica</html>" as unknown }));
vi.mock("@workspace/api-client-react", async (original) => ({
  ...await original<typeof import("@workspace/api-client-react")>(),
  useListThemes: () => api,
  useGetConfiscatedAssetsSummary: () => api,
  useListConfiscatedAssets: () => api,
}));

afterEach(() => {
  vi.unstubAllGlobals();
  api.data = "<html>Anteprima statica</html>";
});

it("mantiene le schede documentate quando l’API della mappa restituisce HTML", () => {
  render(<BeniConfiscati />);
  expect(screen.getByText("Primi siti di riuso documentati")).toBeVisible();
  expect(screen.getByText(/Mappa temporaneamente indisponibile/)).toBeVisible();
});

it("distingue un RSS raggiungibile da un errore 503 e da una pagina HTML", async () => {
  vi.stubGlobal("fetch", vi.fn(async (url: string) => new Response(null, {
    status: url.endsWith("albo.xml") ? 503 : 200,
    headers: { "Content-Type": url.endsWith("delibere.xml") ? "text/html" : "application/xml; charset=utf-8" },
  })));
  render(<Feeds />);
  const link = await screen.findByRole("link", { name: /Abbonati al feed: Appalti e contratti/ });
  expect(link.getAttribute("href")).toMatch(/\/api\/feeds\/contratti\.xml$/);
  expect(screen.getAllByRole("link", { name: "Apri la sezione" }).map((a) => a.getAttribute("href")))
    .toEqual(["/albo", "/delibere"]);
  expect(screen.getByText(/servizio dei feed tematici non è disponibile/)).toBeVisible();
});

it("mantiene i temi validi quando l’API è collegata", () => {
  api.data = [{ id: "acqua", title: "Acqua" }];
  vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 503 })));
  render(<Feeds />);
  expect(screen.getByRole("link", { name: "Acqua" })).toHaveAttribute("href", "/temi/acqua");
});
