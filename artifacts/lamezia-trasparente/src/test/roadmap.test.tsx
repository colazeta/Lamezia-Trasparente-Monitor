import { fireEvent, render, screen } from "@testing-library/react";
import { it, expect } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import { ROADMAP_MODULES } from "@/data/roadmap";
import { Roadmap } from "@/pages/Roadmap";

it("filters the sections by status while keeping limits and sources beside each link", () => {
  const { hook } = memoryLocation({ path: "/novita?vista=sezioni" });
  const { container } = render(<Router hook={hook}><Roadmap /></Router>);
  const rows = () => container.querySelectorAll("details");
  expect(rows()).toHaveLength(ROADMAP_MODULES.length);
  fireEvent.click(screen.getByRole("link", { name: /^Sperimentale/ }));
  const shown = ROADMAP_MODULES.filter((item) => item.status === "sperimentale");
  expect(rows()).toHaveLength(shown.length);
  fireEvent.click(screen.getByText(shown[0].name));
  const open = container.querySelector("details[open]")!;
  expect(open).toHaveTextContent(shown[0].limits);
  expect(open).toHaveTextContent(shown[0].sources);
  expect(open.querySelector("a")).toHaveAttribute("href", shown[0].hrefs[0].href);
  fireEvent.click(screen.getByRole("link", { name: /^Tutte/ }));
  expect(rows()).toHaveLength(ROADMAP_MODULES.length);
});
