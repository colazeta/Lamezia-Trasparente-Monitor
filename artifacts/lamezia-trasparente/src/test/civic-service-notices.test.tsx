import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CivicServiceNotices } from "@/components/CivicServiceNotices";

afterEach(cleanup);

describe("Carta Dedicata a te civic notice", () => {
  it("distinguishes purchase from letter collection and links only public notices", () => {
    render(<CivicServiceNotices now={new Date("2026-12-12T10:00:00Z")} />);
    const card = screen.getByRole("region", { name: /primo acquisto entro il 16 dicembre/i });
    expect(within(card).getByText(/mercoledì 16 dicembre 2026/i)).toHaveAttribute("datetime", "2026-12-16");
    expect(within(card).getByText(/non perdere la quota 2026 di 500 euro/i)).toBeInTheDocument();
    expect(within(card).getByText(/09:00–13:00.*ritiro della lettera/s)).toBeInTheDocument();
    expect(within(card).getByText(/lettera allo sportello comunale.*carta a Poste Italiane/s)).toBeInTheDocument();
    const links = within(card).getAllByRole("link");
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", "https://comune.lamezia-terme.cz.it/it/news/115184/carta-dedicata-a-te-2026-2027");
    expect(links[1].getAttribute("href")).toMatch(/^https:\/\/www\.inps\.it\//);
  });

  it("stays visible until midnight on the deadline day in Lamezia", () => {
    const { rerender } = render(<CivicServiceNotices now={new Date("2026-12-16T22:59:59Z")} />);
    expect(screen.getByRole("region")).toBeInTheDocument();
    rerender(<CivicServiceNotices now={new Date("2026-12-16T23:00:00Z")} />);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("does not render before the source check day", () => {
    render(<CivicServiceNotices now={new Date("2026-12-05T22:59:59Z")} />);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });
});
