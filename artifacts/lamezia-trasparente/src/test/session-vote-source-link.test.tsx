import { afterEach, beforeEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { VoteAgenda } from "@/components/launch/SessionVotes";
import { decisions } from "@/data/sessionVotes";

const dialog = HTMLDialogElement.prototype;
const originalShow = Object.getOwnPropertyDescriptor(dialog, "showModal");
const originalClose = Object.getOwnPropertyDescriptor(dialog, "close");
const originalPath = window.location.pathname + window.location.search + window.location.hash;
beforeEach(() => {
  Object.defineProperty(dialog, "showModal", { configurable: true, value(this: HTMLDialogElement) { this.setAttribute("open", ""); } });
  Object.defineProperty(dialog, "close", { configurable: true, value(this: HTMLDialogElement) { this.removeAttribute("open"); } });
});
afterEach(() => {
  cleanup();
  if (originalShow) Object.defineProperty(dialog, "showModal", originalShow);
  else Reflect.deleteProperty(dialog, "showModal");
  if (originalClose) Object.defineProperty(dialog, "close", originalClose);
  else Reflect.deleteProperty(dialog, "close");
  window.history.replaceState(null, "", originalPath);
});

it.each([60, 62])("describes the source link accurately for decision %i", (number) => {
  const d = decisions.find((row) => row.number === number)!;
  window.history.replaceState(null, "", `/?delibera=${number}`);
  render(<VoteAgenda items={[`${d.title} (proposta n. ${d.proposal})`]} sources={[]} />);
  fireEvent.click(screen.getByRole("button", { name: /Voti individuali e assenze/ }));
  const link = screen.getByRole("link", { name: "Testo della delibera", exact: true });
  expect(link.getAttribute("href")).toBe(d.copy);
  if (number === 62) expect(d.copy).toContain("finanze.gov.it");
  else expect(d.copy).toContain("delibo.it");
});
