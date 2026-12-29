import { afterEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import type { ContractReference } from "@/lib/contractIndex";
import type { Evidence } from "@/pages/contracts/contractChecks";
import { ContractRoutes } from "@/pages/contracts/ContractRoutes";

afterEach(cleanup);

const award = (id: number, total: number): Evidence => ({
  id,
  cig: "C" + id,
  title: "Acquisto " + id,
  procedure: "Affidamento diretto",
  day: "2025-03-01",
  type: "Servizi",
  tenderId: "T" + id,
  ordinary: true,
  total,
});
const ref = (tender?: number): ContractReference => ({
  day: null,
  source: "ANAC",
  tender,
});
const journey = (id: number, method: string) => ({
  id,
  method,
  outcome: null,
  events: [],
});

it("answers in plain words, opens a column and filters by route", () => {
  const rows = [
    award(1, 139000),
    award(2, 200000),
    ...[3, 4, 5, 6].map((id) => award(id, 20000)),
  ];
  const onSelect = vi.fn();
  const props = {
    contracts: rows.map(({ id, cig }) => ({ id, cig })),
    refs: Object.fromEntries(rows.map((r) => [r.cig, ref(r.total)])),
    journeys: Object.fromEntries(
      rows.map((r) => [
        r.cig,
        journey(r.id, r.id > 2 ? "Procedura aperta" : "Affidamento diretto"),
      ]),
    ),
    rows,
    title: (id: number) => (id === 1 ? "Mensa" : undefined),
    onSelect,
    onJump: vi.fn(),
  };
  const { rerender } = render(<ContractRoutes {...props} selected="all" />);
  expect(
    screen.getByRole("heading", { name: "2 contratti su 6 senza gara" }),
  ).toBeVisible();
  expect(screen.queryByRole("link", { name: "Mensa" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /^da 126\.000.*: 1$/ }));
  expect(screen.getByRole("link", { name: "Mensa" })).toHaveAttribute(
    "href",
    "/contratti/1",
  );
  expect(screen.getByText(/^1\.000\s€ sotto il limite$/)).toBeVisible();
  expect(screen.getByRole("link", { name: "Acquisto 2" })).toBeVisible();
  expect(screen.getByText("1,4 volte il limite")).toBeVisible();

  const filter = within(screen.getByRole("group", { name: "Filtra per modalità" }));
  fireEvent.click(filter.getByRole("button", { name: /^Affidamento diretto/ }));
  expect(onSelect).toHaveBeenLastCalledWith("diretto");
  rerender(<ContractRoutes {...props} selected="diretto" />);
  expect(
    screen.getByRole("button", { name: "Vai all’elenco: 2 contratti" }),
  ).toBeVisible();
  fireEvent.click(filter.getByRole("button", { name: /^Affidamento diretto/ }));
  expect(onSelect).toHaveBeenLastCalledWith("all");
});
