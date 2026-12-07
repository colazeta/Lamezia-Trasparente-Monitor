import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TemporaryRoadNotices } from "@/components/opendata/TemporaryRoadNotices";

describe("temporary municipal road notices", () => {
  it("uses the two reviewed sources and no conflicting Fronti date", () => {
    render(<TemporaryRoadNotices now={new Date("2026-12-06T16:30:00Z")} />);
    expect(screen.getByText("Corso Giovanni Nicotera e piazza Ardito")).toBeVisible();
    expect(screen.getByText(/Dalle 17:00 a fine manifestazione/)).toBeVisible();
    expect(screen.getByText(/Via delle Terme/)).toBeVisible();
    expect(screen.getByText(/pubblicazione all’Albo termina il 17 dicembre/)).toBeVisible();
    expect(screen.getByRole("link", { name: /313\/2026/ }).getAttribute("href")).toMatch(/display\/287712/);
    expect(screen.getByRole("link", { name: /324\/2026/ }).getAttribute("href")).toMatch(/display\/288743/);
    expect(screen.queryByText(/Fronti/)).not.toBeInTheDocument();
  });

  it("expires the Tuesday notice at midnight local time", () => {
    const { rerender } = render(<TemporaryRoadNotices now={new Date("2026-12-08T22:59:00Z")} />);
    expect(screen.getByRole("link", { name: /313\/2026/ })).toBeVisible();
    rerender(<TemporaryRoadNotices now={new Date("2026-12-08T23:00:00Z")} />);
    expect(screen.queryByRole("link", { name: /313\/2026/ })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /324\/2026/ })).toBeVisible();
  });

  it("keeps the active work notice after Albo posting ends, using the official index", () => {
    const { rerender } = render(<TemporaryRoadNotices now={new Date("2026-12-17T22:59:00Z")} />);
    expect(screen.getByRole("link", { name: /324\/2026/ }).getAttribute("href")).toMatch(/display\/288743/);
    rerender(<TemporaryRoadNotices now={new Date("2026-12-17T23:00:00Z")} />);
    expect(screen.getByRole("link", { name: /Albo comunale \(rif. 324\/2026\)/ }).getAttribute("href")).toMatch(/igrid\/4531\/3713/);
    rerender(<TemporaryRoadNotices now={new Date("2026-12-23T23:00:00Z")} />);
    expect(screen.queryByRole("heading", { name: "Viabilità temporanea" })).not.toBeInTheDocument();
  });
});

describe("market date amendment", () => {
  it("uses the official source and the Rome-local day without suggesting a closure", () => {
    const { rerender } = render(<TemporaryRoadNotices now={new Date("2026-12-06T22:59:59Z")} />);
    const link = { name: /avviso del comune sul mercato/i };
    expect(screen.queryByRole("link", link)).not.toBeInTheDocument();
    rerender(<TemporaryRoadNotices now={new Date("2026-12-06T23:00:00Z")} />);
    expect(screen.getByRole("link", link)).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/it/news/2090550");
    expect(screen.getByText("lunedì 7 dicembre 2026")).toHaveAttribute("datetime", "2026-12-07");
    expect(screen.getByText(/Nuova area Pino Cosentino/)).toBeVisible();
    expect(screen.getByRole("heading", { name: "Viabilità temporanea" })).toBeVisible();
    rerender(<TemporaryRoadNotices now={new Date("2026-12-07T23:00:00Z")} />);
    expect(screen.queryByRole("link", link)).not.toBeInTheDocument();
  });
});
