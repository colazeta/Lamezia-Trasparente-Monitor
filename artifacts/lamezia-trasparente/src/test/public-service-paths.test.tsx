import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Domande } from "@/pages/Domande";
import { Themes } from "@/pages/Themes";
import { Subscriptions } from "@/pages/Subscriptions";

const api = vi.hoisted(() => ({
  data: undefined as unknown,
  isError: false,
  request: vi.fn(),
  mutate: vi.fn(),
}));
// Exercise the original editorial service when the atlas edition cannot load.
vi.mock("@/lib/civicAtlas", async (original) => ({
  ...(await original<typeof import("@/lib/civicAtlas")>()),
  useCivicAtlas: () => ({ data: undefined, isError: true, refreshing: false }),
}));
vi.mock("@workspace/api-client-react", () => ({
  useListQuestions: () => api,
  useListThemes: () => api,
  useRequestSubscriptionsLink: () => ({ mutate: api.mutate }),
}));
vi.mock("@/lib/apiBaseUrl", () => ({ apiFetch: api.request }));

function openSubscriptions() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Subscriptions />
    </QueryClientProvider>,
  );
}

describe("Public service navigation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.data = undefined;
    api.isError = false;
  });
  it.each([Domande, Themes])(
    "offers actual paths when %s returns a shell instead of a list",
    (Page) => {
      api.data = "<html></html>";
      render(<Page />);
      expect(screen.getByRole("status")).toHaveTextContent("non è disponibile");
      expect(
        screen.getByRole("link", { name: /Albo pretorio/ }),
      ).toHaveAttribute("href", "/albo/");
      expect(
        screen.getByRole("link", { name: "Mappa del sito" }),
      ).toHaveAttribute("href", "/guida");
      expect(screen.queryByRole("textbox")).toBeNull();
      expect(screen.queryByRole("button")).toBeNull();
    },
  );
  it.each([Domande, Themes])(
    "distinguishes an empty list in %s from a disconnected API",
    (Page) => {
      api.data = [];
      const { rerender } = render(<Page />);
      expect(screen.getByRole("status")).toHaveTextContent(/pubblicat/);
      api.isError = true;
      rerender(<Page />);
      expect(screen.getByRole("status")).toHaveTextContent("non è disponibile");
    },
  );
  it("keeps live question filters and recovers from empty results", () => {
    api.data = [
      {
        id: 1,
        topic: "Comune",
        text: "Chi amministra la città?",
        destinationPath: "/amministratori",
        ctaLabel: "Amministratori",
      },
    ];
    render(<Domande />);
    fireEvent.change(screen.getByLabelText("Cerca tra le domande"), {
      target: { value: "altro" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Azzera filtri" }));
    expect(
      screen.getByRole("link", { name: /Amministratori/ }),
    ).toHaveAttribute("href", "/amministratori");
  });
  it("keeps the form hidden if a static host serves its HTML shell", async () => {
    api.request.mockResolvedValueOnce(
      new Response("<html></html>", {
        headers: { "content-type": "text/html; charset=utf-8" },
      }),
    );
    openSubscriptions();
    expect(
      await screen.findByRole("navigation", {
        name: "Aggiornamenti senza email",
      }),
    ).toBeVisible();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(api.mutate).not.toHaveBeenCalled();
  });
  it("does not collect addresses on the static deployment", async () => {
    api.request.mockResolvedValueOnce(
      Response.json({ scope: "static-frontend" }, { status: 503 }),
    );
    openSubscriptions();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(await screen.findByRole("link", { name: /RSS/ })).toHaveAttribute(
      "href",
      "/api/feeds/contratti.xml",
    );
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(api.request).toHaveBeenCalledWith(
      "/api/healthz",
      expect.objectContaining({ signal: expect.anything() }),
    );
    expect(api.mutate).not.toHaveBeenCalled();
  });
  it.each([200, 503])(
    "keeps the normal email request after an unmarked %i",
    async (status) => {
      api.request.mockResolvedValueOnce(Response.json({}, { status }));
      openSubscriptions();
      fireEvent.change(await screen.findByLabelText("Indirizzo email"), {
        target: { value: "nome@example.org" },
      });
      expect(api.mutate).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole("button", { name: "Inviami il link" }));
      expect(api.mutate).toHaveBeenCalledWith(
        { data: { email: "nome@example.org" } },
        expect.anything(),
      );
    },
  );
});
