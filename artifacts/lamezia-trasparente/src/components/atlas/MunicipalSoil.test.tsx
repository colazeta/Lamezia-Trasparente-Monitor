import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import soil from "@/data/suolo-snpa.json";
import { MunicipalSoil } from "./MunicipalSoil";

describe("MunicipalSoil", () => {
  it("distinguishes municipal land cover from net consumption and links the release", () => {
    render(<MunicipalSoil />);
    const download = screen.getByRole("link", { name: /Serie comunale/ });
    const rows = decodeURIComponent(download.getAttribute("href")!).split(
      "\r\n",
    );
    expect(rows).toHaveLength(13);
    expect(rows.at(-1)).toContain(";4,54;ISPRA");
    expect(screen.getByText("2.391,86 ettari")).toBeVisible();
    expect(screen.getByText("14,858%")).toBeVisible();
    expect(screen.getByText(/nelle singole sezioni censuarie/)).toBeVisible();
    expect(screen.getByText("4,54 ha/anno")).toBeVisible();
    expect(screen.getByRole("link", { name: /Edizione 2026/ })).toHaveAttribute(
      "href",
      soil.url,
    );
    expect(screen.getByRole("link", { name: /Excel/ })).toHaveAttribute(
      "href",
      soil.downloadUrl,
    );
    expect(screen.getByRole("link", { name: soil.license })).toHaveAttribute(
      "href",
      soil.licenseUrl,
    );
  });

  it("normalises multi-year net totals without redistributing them to individual years", () => {
    render(<MunicipalSoil />);
    const first = screen.getByLabelText("Primo periodo");
    const last = screen.getByLabelText("Secondo periodo");
    fireEvent.change(first, { target: { value: "0" } });
    fireEvent.change(last, { target: { value: "1" } });
    expect(screen.getByText("Netto 83,95 ha")).toBeVisible();
    expect(screen.getByText("13,99 ha/anno")).toBeVisible();
    expect(screen.getByText("9,99 ha/anno")).toBeVisible();
    fireEvent.change(last, { target: { value: "9" } });
    expect(screen.getByText("Lordo 1,86 ha")).toBeVisible();
    expect(screen.getByText("Ripristini 0,47 ha")).toBeVisible();
    expect(screen.getByText("1,39 ha/anno")).toBeVisible();
  });
});
