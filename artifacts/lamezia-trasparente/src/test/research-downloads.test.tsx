import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ResearchDownloads, ResearchPackage } from "@/components/opendata/ResearchDownloads";
import { OPEN_DATA_DATASET_REGISTRY } from "@/data/openDataDatasetRegistry";
import { readAtlasView } from "@/lib/spatial/atlasView";
import stays from "@/data/lameziaTouristStays2025.json";
import raw from "@/data/lamezia-arrivi-pernottamenti-2025.csv?raw";

import { PreviewTable, selectionCsv } from "@/components/opendata/ResearchPreview";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

it("connects catalogue IDs to static packages and preserves a subdirectory deployment", () => {
  vi.stubEnv("BASE_URL", "/monitor/");
  render(<ResearchDownloads />);
  const region = within(screen.getByRole("region", { name: "Dati per la ricerca" }));
  for (const id of ["lamezia-tourist-stays-2025", "lamezia-demographic-trend", "istat-census-sections-lamezia-2023", "lamezia-household-composition-2023"]) {
    expect(OPEN_DATA_DATASET_REGISTRY.some((row) => row.id === id)).toBe(true);
    const article = region.getAllByRole("article").find((el) => el.querySelector('a[href$="?dataset=' + id + '"]'));
    expect(article).toBeDefined();
    for (const format of ["csv", "xlsx", "zip"]) {
      expect(article?.querySelector('a[download][href="/monitor/ricerca/' + id + '/' + id + '.' + format + '"]')).toBeTruthy();
    }
  }
  const link = region.getByRole("link", { name: "Residenti sulla mappa" }) as HTMLAnchorElement;
  expect(readAtlasView(link.search)).toMatchObject({ layers: ["census-sections"], indicator: "residenti-2021" });
  expect(region.getByText(/censimento 2021 per sezione/)).toBeVisible();
});

it("reconciles all twelve monthly observations with the download and explains the summer share", () => {
  const observations = raw.trim().split(/\r?\n/).slice(1).map((line) => {
    const [, period, arrivals, nights] = line.split(";");
    return { period, arrivals: Number(arrivals), nights: Number(nights) };
  });
  expect(observations).toEqual(stays.months);
  expect(observations.reduce((sum, row) => sum + row.nights, 0)).toEqual(stays.totals.nights);
  render(<ResearchDownloads />);
  expect(screen.getByText("39,3%")).toBeVisible();
  expect(screen.getByText(/Nel 2025 rientrano anche gli affitti privati/)).toBeVisible();
  expect(screen.getByText(/30.786 pernottamenti estivi divisi per 78.320/)).toBeInTheDocument();
});

it("avoids a download for other datasets", () => {
  const { container } = render(<ResearchPackage id="unpublished" />);
  expect(container).toBeEmptyDOMElement();
});

it("previews only on request, pages the table and exports the selected interval", async () => {
  const rows = stays.months.map(({ period, arrivals, nights }) => ({
    comune_istat: "079160", mese: period, arrivi: arrivals, pernottamenti: nights,
  }));
  const fetchFile = vi.fn().mockResolvedValue({ ok: true, json: async () => rows });
  vi.stubGlobal("fetch", fetchFile);
  vi.stubEnv("BASE_URL", "/monitor/");
  render(<ResearchDownloads />);
  expect(fetchFile).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: /Anteprima e filtri · Arrivi/ }));
  const table = await screen.findByRole("table");
  expect(fetchFile.mock.calls[0][0]).toBe("/monitor/ricerca/lamezia-tourist-stays-2025/data.json");
  expect(within(table).queryByText("2025-12")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Righe successive" }));
  expect(within(table).getByText("2025-12")).toBeVisible();
  fireEvent.change(screen.getByLabelText("Da"), { target: { value: "5" } });
  fireEvent.change(screen.getByLabelText("A"), { target: { value: "7" } });
  expect(within(table).getAllByRole("row")).toHaveLength(4);
  expect(within(table).getByText("2025-06")).toBeVisible();
  expect(screen.getByText("CSV della selezione (3)")).toBeVisible();
  expect(selectionCsv(rows.slice(5, 8), "month").trim().split("\r\n")).toEqual(
    ["comune_istat;mese;arrivi;pernottamenti", ...raw.trim().split(/\r?\n/).slice(6, 9)
      .map((line) => line.split(";").slice(0, 4).join(";"))],
  );
});

it("keeps measured zero distinct from a missing census observation in the preview, coverage filter and CSV", async () => {
  const rows = [0, null, 2].map((n, i) => ({
    comune_istat: "079160", sezione_censimento_id: "079160000000" + (i + 1),
    residenti_2021: n, residenti_2023: 3, famiglie_2021: n, famiglie_2023: 2,
    abitazioni_2021: n, abitazioni_2023: 1,
  }));
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => rows }));
  render(<PreviewTable id="istat-census-sections-lamezia-2023" title="Sezioni" count={3} kind="section" />);
  const table = await screen.findByRole("table");
  expect(within(table).getAllByText("—")).toHaveLength(3);
  fireEvent.change(screen.getByLabelText("Copertura"), { target: { value: "both" } });
  expect(screen.getByText("CSV della selezione (2)")).toBeVisible();
  expect(within(table).getAllByText("0")).toHaveLength(3);
  expect(within(table).queryByText("—")).toBeNull();
  expect(selectionCsv(rows, "section")).toContain("079160;0791600000002;;3;;2;;1\r\n");
  fireEvent.change(screen.getByLabelText("Codice sezione"), { target: { value: "002" } });
  expect(screen.getByText("Nessuna sezione trovata")).toBeVisible();
  expect(screen.queryByText(/CSV della selezione/)).toBeNull();
});

it("rejects unexpected data before exporting it and allows retry", async () => {
  const row = { comune_istat: "079160", anno: 2020, residenti: 1, stato: null };
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce({ ok: true, json: async () => [{ ...row, stato: "=1+2" }] })
    .mockResolvedValueOnce({ ok: true, json: async () => [row] }));
  render(<PreviewTable id="lamezia-demographic-trend" title="Residenti" count={1} kind="year" />);
  fireEvent.click(await screen.findByRole("button", { name: "Riprova" }));
  expect(await screen.findByRole("table")).toBeVisible();
});
