import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HomeSearch } from "./HomeSearch";

describe("Search on the home page", () => {
  it("shows links in place, supports arrow keys and closes without losing the query", async () => {
    render(<HomeSearch />);
    const field = screen.getByRole("searchbox");
    fireEvent.click(screen.getByRole("button", { name: "Scordovillo" }));
    expect(field).toHaveFocus();
    expect(field).toHaveValue("Scordovillo");
    const link = await screen.findByRole(
      "link",
      { name: /Consiglio comunale aperto su Scordovillo/i },
      { timeout: 5000 },
    );
    expect(link.getAttribute("href")).toMatch(/^\/convocazioni\//);
    expect(screen.getAllByRole("link").length).toBeLessThanOrEqual(3);
    fireEvent.keyDown(field, { key: "ArrowDown" });
    expect(screen.getAllByRole("link")[0]).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(field).toHaveFocus();
    expect(field).toHaveValue("Scordovillo");
    expect(screen.queryByRole("link")).toBeNull();
  });

  it.each([
    ["PGTU", "Piano urbano del traffico", "#municipal-traffic-plan"],
    ["PRT", "Piano regionale dei trasporti", "#opendata-regional-transport-plan"],
    ["nuovo terminal", "Nuovo terminal dell’aeroporto", "#opendata-airport-terminal-works"],
  ])("exposes the document shortcut for %s", async (query,label,fragment)=>{
    render(<HomeSearch />);
    fireEvent.change(screen.getByRole("searchbox"),{target:{value:query}});
    const link=await screen.findByRole("link",{name:new RegExp(label)});
    expect(link).toHaveAttribute("href","/opendata?tema=mobility-connections"+fragment);
  });

  it("discards stale results and passes the current term to full search", async () => {
    const listener = vi.fn();
    document.addEventListener("lamezia:open-civic-search", listener);
    try {
      render(<HomeSearch />);
      const field = screen.getByRole("searchbox");
      fireEvent.change(field, { target: { value: "Microforesta" } });
      await waitFor(
        () => expect(screen.getAllByRole("link").length).toBeGreaterThan(0),
        { timeout: 5000 },
      );
      fireEvent.change(field, { target: { value: "aeroporto" } });
      expect(screen.queryByRole("link", { name: /microforesta/i })).toBeNull();
      fireEvent.submit(screen.getByRole("search"));
      expect(listener.mock.calls[0][0].detail).toEqual("aeroporto");
      expect(screen.queryByRole("link")).toBeNull();
    } finally {
      document.removeEventListener("lamezia:open-civic-search", listener);
    }
  });
});
