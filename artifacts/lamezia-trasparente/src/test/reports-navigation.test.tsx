import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Reports } from "@/pages/Reports";

const api = vi.hoisted(() => ({
  data: undefined as unknown,
  isError: false,
  error: undefined as unknown,
  refetch: vi.fn(),
  mutate: vi.fn(),
}));

vi.mock("@workspace/api-client-react", () => ({
  getListReportsQueryKey: () => ["/api/reports"],
  useListReports: () => api,
  useCreateReport: () => ({ mutate: api.mutate }),
}));

function openPage(path: string) {
  window.history.replaceState(null, "", path);
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <Reports />
    </QueryClientProvider>,
  );
}

const example = {
  id: 1,
  title: "Illuminazione in centro",
  category: "viabilita",
  location: "Centro",
  initialSourceType: "delibera",
  verificationStatus: "in_verifica",
  outcome: "aperta",
  updatedAt: "2026-11-15T23:10:00Z",
  description: "Manutenzione dei lampioni",
  formalAct: "Delibera pubblicata",
  interpretiveCaution: "Verifica ancora in corso.",
};

describe("Reports navigation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.data = undefined;
    api.isError = false;
    api.error = undefined;
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
  });

  it("distinguishes a disconnected registry from an empty list and offers another way forward", () => {
    api.isError = true;
    openPage("/criticita-pubbliche/");
    expect(screen.getByText("Registro non disponibile")).toBeVisible();
    expect(screen.queryByText(/Nessuna scheda/)).toBeNull();
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Prepara una segnalazione" }),
    ).toHaveAttribute("href", "/segnalazioni");
    fireEvent.click(screen.getByRole("button", { name: "Riprova" }));
    expect(api.refetch).toHaveBeenCalledOnce();
    expect(api.mutate).not.toHaveBeenCalled();
  });

  it("does not offer retries or a name field for a known static deployment", () => {
    api.isError = true;
    api.error = {
      status: 503,
      data: { scope: "static-frontend", status: "source-unavailable" },
    };
    openPage("/segnalazioni");
    expect(screen.getByText(/Invio non attivo/)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Riprova" })).toBeNull();
    expect(screen.queryByRole("textbox", { name: /Il tuo nome/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Copia bozza" })).toBeVisible();
  });

  it("opens a public reference from the atlas and links back by ID only", () => {
    api.data = [
      { ...example, publishedAt: "2026-11-16T08:00:00Z" },
      { ...example, id: 2, title: "Altro dossier" },
    ];
    openPage("/criticita-pubbliche?segnalazione=1");
    expect(screen.getByText(example.description)).toBeVisible();
    expect(screen.queryByText("Altro dossier")).toBeNull();
    expect(screen.getByRole("link", { name: /Temi e luoghi/ })).toHaveAttribute(
      "href",
      "/temi?rif=segnalazione%3A1",
    );
    fireEvent.click(screen.getByText("Tutte le segnalazioni pubbliche"));
    expect(screen.getByRole("status")).toHaveTextContent("2 schede");
  });

  it("does not offer an unpublished reference as an atlas destination", () => {
    api.data = [{ ...example, publishedAt: null }];
    openPage("/criticita-pubbliche?segnalazione=1");
    expect(screen.getByRole("status")).toHaveTextContent(/Scheda non disponibile/);
    expect(screen.queryByText(example.title)).toBeNull();
    expect(screen.queryByRole("link", { name: /Temi e luoghi/ })).toBeNull();
  });

  it("shows a real empty registry without search controls", () => {
    api.data = [];
    openPage("/criticita-pubbliche");
    expect(screen.getByText(/Nessuna scheda pubblicata/)).toBeVisible();
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(screen.queryByText("Registro non disponibile")).toBeNull();
  });

  it("keeps source and status in the row, combines search with filters and clears the selection", () => {
    api.data = [
      example,
      {
        ...example,
        id: 2,
        title: "Spazio verde",
        category: "verde",
        location: "Nicastro",
        verificationStatus: "documentata",
      },
    ];
    openPage("/criticita-pubbliche");
    expect(screen.getByRole("status")).toHaveTextContent("2 schede");
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "viabilita   centro" } });
    expect(screen.getByRole("status")).toHaveTextContent("1 scheda");
    expect(screen.getByText("In verifica", { selector: "span" })).toBeVisible();
    expect(screen.getByText(/Fonte delibera/)).toBeVisible();
    expect(document.querySelector("time")).toHaveAttribute(
      "dateTime",
      "2026-11-16",
    );
    expect(screen.getByText(example.formalAct)).not.toBeVisible();
    fireEvent.click(screen.getByText(example.title));
    expect(screen.getByText(example.formalAct)).toBeVisible();
    expect(screen.getByText(example.interpretiveCaution)).toBeVisible();
    fireEvent.click(screen.getByText("Filtri"));
    fireEvent.change(screen.getByRole("combobox", { name: "Luogo" }), {
      target: { value: "Nicastro" },
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Nessuna corrispondenza",
    );
    fireEvent.click(screen.getByRole("button", { name: "Azzera" }));
    expect(search).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("2 schede");
  });

  it("allows a local draft with manual copy when the endpoint returns HTML and the clipboard is unavailable", async () => {
    api.data = "<!doctype html>";
    openPage("/segnalazioni/");
    expect(screen.getByText("Invio non disponibile.")).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "Invia alla redazione" }),
    ).toBeNull();
    expect(screen.queryByRole("textbox", { name: /Il tuo nome/ })).toBeNull();
    fireEvent.change(screen.getByLabelText("Titolo"), {
      target: { value: example.title },
    });
    fireEvent.submit(screen.getByRole("form"));
    fireEvent.click(screen.getByRole("button", { name: "Copia bozza" }));
    expect(await screen.findByLabelText("Bozza da copiare")).toHaveValue(
      example.title,
    );
    expect(api.mutate).not.toHaveBeenCalled();
    expect(location.search).toBe("");
  });

  it("copies only non-contact fields and sends solely on the explicit action when connected", async () => {
    api.data = [];
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    openPage("/segnalazioni");
    fireEvent.change(screen.getByLabelText("Titolo"), {
      target: { value: example.title },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Ambito" }), {
      target: { value: example.category },
    });
    fireEvent.change(screen.getByLabelText("Luogo o quartiere"), {
      target: { value: example.location },
    });
    fireEvent.change(screen.getByLabelText("Descrizione"), {
      target: { value: example.description },
    });
    fireEvent.change(screen.getByLabelText("Il tuo nome (facoltativo)"), {
      target: { value: "Nome riservato" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Copia bozza" }));
    expect(await screen.findByText(/Bozza copiata/)).toBeVisible();
    expect(writeText.mock.calls[0][0]).toContain(example.description);
    expect(writeText.mock.calls[0][0]).not.toContain("Nome riservato");
    expect(api.mutate).not.toHaveBeenCalled();
    fireEvent.click(
      screen.getByRole("button", { name: "Invia alla redazione" }),
    );
    await waitFor(() => expect(api.mutate).toHaveBeenCalledOnce());
    expect(api.mutate.mock.calls[0][0].data.citizenName).toBe("Nome riservato");
  });
});
