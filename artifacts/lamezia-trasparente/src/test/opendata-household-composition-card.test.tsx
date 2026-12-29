import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { HouseholdCompositionDatasetCard } from "@/components/opendata/HouseholdCompositionDatasetCard";
import { LAMEZIA_HOUSEHOLD_COMPOSITION_2023_DATA_URL } from "@/data/lameziaHouseholdComposition2023";
import { Opendata } from "@/pages/Opendata";

vi.mock("@workspace/api-client-react", () => ({
  useListOpendataDatasets: vi.fn(() => ({
    data: [],
    isLoading: false,
  })),
  useGetOpendataFeedStatus: vi.fn(() => ({
    data: undefined,
  })),
}));

describe("HouseholdCompositionDatasetCard", () => {
  it("renders the real counts, the bars and the separate municipal reference", () => {
    render(<HouseholdCompositionDatasetCard />);

    expect(screen.getByText("27.591", { selector: "strong" })).toBeVisible();
    const municipal = screen.getByRole("region", { name: "Il conteggio del Comune, 2025" });
    expect(within(municipal).getByText("28.885 famiglie.")).toBeVisible();
    expect(within(municipal).getByText(/Non è una misura della variazione dal 2023/)).toBeVisible();
    expect(within(municipal).getByRole("link", { name: /Fonte: Comune.*CC BY 4.0/ })).toHaveAttribute(
      "href",
      "https://www.opendata.maggioli.cloud/dataset/comune-di-lamezia-terme---famiglie-totali",
    );
    expect(within(municipal).queryByText("27.591")).not.toBeInTheDocument();

    const bars = screen.getByRole("list", {
      name: "Famiglie di Lamezia Terme per numero di componenti nel 2023",
    });
    const rows = within(bars).getAllByRole("listitem");
    expect(rows).toHaveLength(6);
    expect(rows[0]).toHaveTextContent(/1 persona.*8\.713.*31,6%/);
    expect(rows[5]).toHaveTextContent(/6 o più.*340.*1,2%/);

    fireEvent.click(screen.getByText("Copertura e metodo"));
    expect(screen.getByText(/I conteggi interi tornano/i)).toBeInTheDocument();
    expect(screen.getByText(/Sommiamo le 246 sezioni/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Pagina fonte ISTAT" })).toHaveAttribute(
      "href",
      "https://www.istat.it/notizia/dati-per-sezioni-di-censimento/",
    );
    expect(screen.getByText(/Famiglia anagrafica.*nucleo familiare/i)).toBeInTheDocument();
  });
});

describe("Open Data household-composition deep-link", () => {
  beforeEach(() => {
    window.history.replaceState(
      {},
      "",
      "/opendata?tema=population-society&dataset=lamezia-household-composition-2023",
    );
  });

  it("opens the static 2023 dataset without requesting the demographic API", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    render(<Opendata />);

    await screen.findByRole(
      "list",
      { name: "Famiglie di Lamezia Terme per numero di componenti nel 2023" },
      { timeout: 5_000 },
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Famiglie per numero di componenti 2023" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Scarica JSON" })).toHaveAttribute(
      "href", LAMEZIA_HOUSEHOLD_COMPOSITION_2023_DATA_URL,
    );
    expect(screen.getByRole("link", { name: "Scarica JSON" })).toHaveAttribute(
      "download", "lamezia-famiglie-componenti-2023.json",
    );
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(window.location.search).toContain(
      "dataset=lamezia-household-composition-2023",
    );

    fetchSpy.mockRestore();
  });
});
