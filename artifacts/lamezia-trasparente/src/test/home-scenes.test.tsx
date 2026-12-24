import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clockHands,
  SpendingPicture,
  spendingKey,
} from "@/components/home/HomeScenes";
import { spendingLabels } from "@/lib/contractSpending";
import { HomeContracts } from "@/pages/Home";
import HomeSessions from "@/pages/HomeSessions";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("l’orologio del palazzo", () => {
  it("segna l’ora di Roma, d’inverno e d’estate", () => {
    expect(clockHands("2026-12-22T09:30:00+01:00")).toEqual({
      hour: 285,
      minute: 180,
    });
    expect(clockHands("2026-07-01T13:15:00Z")).toEqual({
      hour: 97.5,
      minute: 90,
    });
  });

  it("non inventa un’ora che la fonte non dà", () => {
    expect(clockHands("2026-12-22")).toBeNull();
    expect(clockHands(undefined)).toBeNull();
    expect(clockHands("T non valida")).toBeNull();
  });
});

describe("le scene di sedute e contratti", () => {
  it("mettono una sola illustrazione, muta per i lettori di schermo, sopra l’elenco in evidenza", () => {
    const { container, rerender } = render(
      <HomeSessions now={Date.parse("2026-12-19T08:00:00+01:00")} />,
    );
    const place = () =>
      container.querySelector(".home-scene")?.closest("section");
    expect(container.querySelectorAll(".home-scene")).toHaveLength(1);
    expect(place()).toBe(
      screen.getByRole("region", { name: "Prossime convocazioni documentate" }),
    );
    rerender(<HomeSessions now={Date.parse("2026-12-23T08:00:00+01:00")} />);
    expect(container.querySelectorAll(".home-scene")).toHaveLength(1);
    expect(place()).toBe(
      screen.getByRole("region", { name: "Dall’archivio delle sedute" }),
    );
    expect(within(place()!).queryByRole("img")).toBeNull();
  });

  it("portano ai contratti anche quando l’indice non arriva", async () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
    render(<HomeContracts />);
    expect(
      await screen.findByRole("heading", { name: "Contratti pubblici" }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Tutti i contratti" }),
    ).toHaveAttribute("href", "/contratti");
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("hanno una vignetta per ogni ambito di spesa", () => {
    for (const [key, label] of Object.entries(spendingLabels)) {
      expect(spendingKey(label)).toBe(key);
      const { container, unmount } = render(<SpendingPicture label={label} />);
      const pictures = container.querySelectorAll("img");
      expect(pictures.length).toBeGreaterThan(1);
      for (const picture of pictures)
        expect(picture.getAttribute("src")).toBeTruthy();
      unmount();
    }
    expect(spendingKey(undefined)).toBe("altro");
  });
});
