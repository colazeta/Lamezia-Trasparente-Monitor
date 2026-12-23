import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { atlases } from "@/components/atlas/editions";
import { Home } from "@/pages/Home";
import { captions } from "./motion/atlasMaps";
import { RollingAmount } from "./motion/reveal";

describe("home movement", () => {
  it("leaves a finished page where the browser cannot animate", () => {
    vi.stubGlobal("fetch", async () => new Response(null, { status: 503 }));
    render(<Home />);
    expect(
      document.querySelector("canvas, [data-motion], .home-controls"),
    ).toBeNull();
    expect(document.querySelector(".home-sky img")).not.toBeNull();
    expect(
      screen.getByRole("heading", { level: 1, name: /^Lamezia in chiaro/ }),
    ).toBeVisible();
    vi.unstubAllGlobals();
  });

  it("writes amounts as plain text", () => {
    render(<RollingAmount>{"804.338,02 €"}</RollingAmount>);
    expect(screen.getByText("804.338,02 €").innerHTML).toBe("804.338,02 €");
  });

  it("draws maps only for atlases that exist", () => {
    const published = Object.values(atlases).map(({ href }) => href);
    expect(published).toEqual(expect.arrayContaining(Object.keys(captions)));
  });
});
