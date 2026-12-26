import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Route, Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";

import {
  clockHands,
  TownHallScene,
  WorksScene,
} from "@/components/home/PlaceScenes";
import { Raccolta } from "@/pages/Esplora";

function open(path: string) {
  const { hook } = memoryLocation({ path });
  return render(
    <Router hook={hook}>
      <Route path="/esplora/:ramo" component={Raccolta} />
    </Router>,
  );
}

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
    const { container } = render(<TownHallScene />);
    expect(container.querySelector(".hs-clock")).toBeNull();
  });
});

describe("le scene di Decisioni e Spesa", () => {
  it("sono mute per i lettori di schermo", () => {
    for (const scene of [<TownHallScene key="a" />, <WorksScene key="b" />]) {
      const { container, unmount } = render(scene);
      expect(container.querySelectorAll(".home-scene")).toHaveLength(1);
      expect(container.querySelectorAll("img").length).toBeGreaterThan(5);
      expect(screen.queryByRole("img")).toBeNull();
      unmount();
    }
  });

  it("aprono solo le loro raccolte", async () => {
    for (const [slug, scene] of [
      ["decisioni", ".hs-comune"],
      ["spesa", ".hs-cantiere"],
    ]) {
      const { container, unmount } = open(`/esplora/${slug}`);
      await expect
        .poll(() => container.querySelector(scene), { timeout: 10000 })
        .not.toBeNull();
      unmount();
    }
    const { container } = open("/esplora/dati");
    expect(container.querySelector(".home-scene")).toBeNull();
    expect(container.querySelector(".branch-head img")).not.toBeNull();
  });
});
