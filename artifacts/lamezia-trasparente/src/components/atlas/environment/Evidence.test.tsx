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

it("shows age at the source check separately from health and original measurement dates",()=>{
  const feed = {...initial,airChecked:"2027-01-02T03:33:32Z",
    air:[
      {name:"NO2" as const,t:"2026-12-29T21:00:00Z",v:39.097,median:17.93,n:15},
      {name:"PM10" as const,t:"2026-12-30",v:4.718,median:12.981,n:28},
    ]};
  const {rerender}=render(<Air feed={feed}/>);
  expect(screen.getByText("Ultimo controllo aria: 02/01/2027 · 04:33.")).toBeVisible();
  expect(screen.getByText(/Al controllo, 2 misure su 2 risalivano a oltre 24 ore prima/)).toBeVisible();
  expect(within(screen.getByRole("table")).getByText("29/12/2026 · 22:00")).toBeVisible();
  expect(within(screen.getByRole("table")).getByText("30/12/2026")).toBeVisible();
  rerender(<Air feed={{...feed,air:[feed.air[0]!,{...feed.air[1]!,t:"2027-01-01"}]}}/>);
  expect(screen.getByText(/Al controllo, 1 misura su 2 risaliva a oltre 24 ore prima/)).toBeVisible();
  rerender(<Air feed={{...feed,airChecked:undefined}}/>);
  expect(screen.queryByText(/oltre 24 ore prima/)).not.toBeInTheDocument();
});
