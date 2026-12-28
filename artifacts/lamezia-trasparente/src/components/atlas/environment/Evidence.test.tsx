import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { Air } from "./Evidence";
import { initial } from "./model";

it("distingue l’ultimo controllo del feed aria dalle date delle misure", () => {
  const feed = {
    ...initial,
    airChecked: "2026-12-28T07:37:56Z",
    air: [
      { name: "NO2" as const, t: "2026-12-28T01:00:00Z", v: 6.233, median: 5.634, n: 12 },
      { name: "PM10" as const, t: "2026-12-27", v: 4.718, median: 12.981, n: 28 },
    ],
  };
  const { rerender } = render(<Air feed={feed} />);
  expect(screen.getByText("Ultimo controllo aria: 28/12/2026 · 08:37.")).toBeVisible();
  const table = screen.getByRole("table");
  expect(within(table).getByText("28/12/2026 · 02:00")).toBeVisible();
  expect(within(table).getByText("27/12/2026")).toBeVisible();
  rerender(<Air feed={{ ...feed, airChecked: undefined }} />);
  expect(screen.queryByText(/Ultimo controllo aria:/)).not.toBeInTheDocument();
  expect(within(screen.getByRole("table")).getByText("27/12/2026")).toBeVisible();
});
