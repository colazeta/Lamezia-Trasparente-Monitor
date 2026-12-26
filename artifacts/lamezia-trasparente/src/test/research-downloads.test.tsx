import { render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ResearchDownloads, ResearchPackage } from "@/components/opendata/ResearchDownloads";
import { OPEN_DATA_DATASET_REGISTRY } from "@/data/openDataDatasetRegistry";
import { readAtlasView } from "@/lib/spatial/atlasView";
import stays from "@/data/lameziaTouristStays2025.json";
import raw from "@/data/lamezia-arrivi-pernottamenti-2025.csv?raw";

afterEach(() => vi.unstubAllEnvs());

it("connects catalogue IDs to static packages and preserves a subdirectory deployment", () => {
  vi.stubEnv("BASE_URL", "/monitor/");
  render(<ResearchDownloads />);
  const region = within(screen.getByRole("region", { name: "Dati per la ricerca" }));
  for (const id of ["lamezia-tourist-stays-2025", "lamezia-demographic-trend"]) {
    expect(OPEN_DATA_DATASET_REGISTRY.some((row) => row.id === id)).toBe(true);
    const article = region.getAllByRole("article").find((el) => el.querySelector('a[href$="?dataset=' + id + '"]'));
    expect(article).toBeDefined();
    for (const format of ["csv", "zip"]) {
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
