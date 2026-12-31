import axe from "axe-core";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import calendar from "@/data/calendario.json";
import { stories } from "@/data/leggende";
import { workers } from "@/data/mestieri";
import { giorni } from "@/data/natale";
import { poems } from "@/data/poesie";
import { poets } from "@/data/poeti";
import { recipes } from "@/data/sapori";
import { placeIds } from "@/data/tracceLuoghi";
import { traces } from "@/data/tracce";
import { entries, readings } from "@/data/vocabolario";
import { daysAfter, romeDay } from "@/lib/scadenze";
import { Memorie, workerOf } from "./Memorie";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const known: Record<string, Record<string, Set<string>>> = {
  "/vocabolario/": {
    voce: new Set(entries.map((e) => e.id)),
    testo: new Set(readings.map((r) => r.id)),
  },
  "/poesie/": {
    testo: new Set(poems.map((p) => p.id)),
    firma: new Set(poets.map((p) => p.name)),
  },
  "/leggende/": { storia: new Set(stories.map((s) => s.id)) },
  "/sapori/": { ricetta: new Set(recipes.map((r) => r.id)) },
  "/tracce/": { luogo: new Set(placeIds) },
  "/calendario-civico/": { storia: new Set(calendar.episodes.map((e) => e.id)) },
};

it("racconta persone con un mestiere, una fonte e una pagina esistente", () => {
  expect(new Set(workers.map((w) => w.id)).size).toBe(workers.length);
  const sights = new Set(traces.map((t) => t.sight.id));
  const christmas = new Set(giorni.map((g) => g.id));
  for (const worker of workers) {
    expect(worker.trade.trim(), worker.id).not.toBe("");
    expect(new URL(worker.source.url).protocol, worker.id).toBe("https:");
    if (worker.photo)
      expect(Object.hasOwn(calendar.photos, worker.photo), worker.id).toBe(true);
    if (!worker.link) continue;
    const { pathname, searchParams, hash } = new URL(worker.link.href, "https://example.org");
    if (hash) {
      const anchors = pathname === "/natale/" ? christmas : sights;
      expect(anchors.has(decodeURIComponent(hash.slice(1))), worker.id).toBe(true);
      continue;
    }
    const keys = known[pathname];
    expect(keys, worker.link.href).toBeDefined();
    const [key, value] = [...searchParams].find(([k]) => k in keys)!;
    expect(keys[key].has(value), worker.link.href).toBe(true);
  }
});

it("cambia persona ogni giorno, anche a cavallo dell’anno", () => {
  const seen = workers.map((_, i) => workerOf(daysAfter("2026-12-27", i)).id);
  expect(new Set(seen).size).toBe(workers.length);
});

it.each([
  ["2026-12-28T22:59:30Z", "2026-12-29"],
  ["2027-03-28T21:59:30Z", "2027-03-29"],
  ["2027-10-31T22:59:30Z", "2027-11-01"],
])("torna alla persona del giorno dopo la mezzanotte in Italia (%s)", (time, tomorrow) => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(time) });
  render(<Memorie />);
  const region = within(screen.getByRole("region", { name: "Chi lavorava qui" }));
  const name = () => region.getByRole("heading", { level: 3 }).textContent;
  const today = workerOf(romeDay());
  expect(name()).toBe(today.name);
  fireEvent.click(region.getByRole("button", { name: /^Un’altra persona/ }));
  expect(name()).toBe(workers[(workers.indexOf(today) + 1) % workers.length].name);
  vi.setSystemTime(new Date(Date.now() + 60_000));
  fireEvent(document, new Event("visibilitychange"));
  expect(name()).toBe(workerOf(tomorrow).name);
});

it("apre le nove raccolte e i preferiti", async () => {
  const { container } = render(<Memorie />);
  const index = screen.getByRole("navigation", { name: "Raccolte di Memorie" });
  expect(within(index).getAllByRole("link")).toHaveLength(9);
  expect(screen.getByRole("link", { name: "Preferiti" })).toHaveAttribute(
    "href",
    "/preferiti",
  );
  expect(
    (
      await axe.run(container, {
        rules: {
          "color-contrast": { enabled: false },
          region: { enabled: false },
        },
      })
    ).violations,
  ).toEqual([]);
});
