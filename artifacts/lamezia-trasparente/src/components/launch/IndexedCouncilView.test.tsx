import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { indexedCouncils } from "@/data/indexedCouncils";
import { IndexedCouncilView } from "./IndexedCouncilView";

const sitting = indexedCouncils[0]!;
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("keeps the player unloaded until a chapter is chosen", () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({status:404}));
  const {container} = render(<IndexedCouncilView sitting={sitting} />);
  expect(container.querySelectorAll("details")).toHaveLength(18);
  expect(container.querySelector("iframe")).toBeNull();
  expect(container.querySelector("input[type=file]")).toBeNull();
  fireEvent.click(screen.getByText("3. Mensa scolastica"));
  fireEvent.click(screen.getByRole("button", {name:/Ascolta il punto 3 /}));
  expect(container.querySelector("iframe")?.src).toContain("start=1657&");
});

it("compares only documents tied to this recording", async () => {
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    const session = url.split("/").pop()!;
    const text = session.endsWith("-revisione") ? "Revisione di prova" : "Originale di prova";
    return { status: 200, json: async () => ({
      format: "lt-seduta-1", session, updated: "2026-01-01", until: "2099-01-01T00:00:00+00:00",
      maker: "Prova", people: [], days: [{ day: sitting.day, video: sitting.video,
        chapters: [{key:"1", title:"Apertura", act:null, turns:[{ms:2000, text, read:true, by:null, who:null}]}] }],
    }) };
  }));
  render(<IndexedCouncilView sitting={sitting} />);
  fireEvent.click(await screen.findByRole("button", {name:"Confronto"}));
  expect(await screen.findByText("Originale di prova")).toBeTruthy();
  expect(screen.getByText("Revisione di prova")).toBeTruthy();
});

it("keeps grouped agenda numbers and distinct vote times for the City One recording", () => {
  vi.stubGlobal("fetch", vi.fn(async () => ({ status: 404 })));
  const december = indexedCouncils.find(s => s.day === "2026-12-28")!;
  const times = [december.opening!, ...december.points.flatMap(p => [p.at, ...(p.results ?? [])]), december.end];
  expect(times).toHaveLength(34);
  expect(times.every((t, i) => t < 23426 && (!i || t > times[i-1]!))).toBe(true);
  const {container} = render(<IndexedCouncilView sitting={december} />);
  expect(screen.getByText("12–19. Debiti fuori bilancio")).toBeTruthy();
  fireEvent.click(screen.getByText("20. Debito fuori bilancio"));
  const button = container.querySelectorAll("details")[12]!.querySelectorAll("button")[2]!;
  fireEvent.click(button);
  expect(container.querySelector("iframe")?.src).toMatch(/R51NsBJswlo.*start=21540&/);
});

it.each([...indexedCouncils])("compares edited and automatic passages inside $day", (s) => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({status:404}));
  const {container} = render(<IndexedCouncilView sitting={s} />);
  const passages = () => container.querySelectorAll("[data-passage]");
  expect(passages().length).toBeGreaterThan(0);
  expect(passages()[0]!.querySelectorAll("p")).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", {name:"Confronto"}));
  expect(passages()[0]!.querySelectorAll("p")).toHaveLength(2);
  fireEvent.change(screen.getByRole("combobox"), {target:{value:"1"}});
  expect(passages()).toHaveLength(1);
  fireEvent.click(passages()[0]!.querySelector("button")!);
  expect(container.querySelector("iframe")?.src).toContain("start=" + passages()[0]!.getAttribute("data-passage"));
});
