import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DomesticChargingGrantNotice } from "@/components/opendata/DomesticChargingGrantNotice";

describe("national home charging announcement", () => {
  const region = { name: "Bonus colonnine domestiche" };

  it("labels the planned window, distinct from municipal public chargers", () => {
    render(<DomesticChargingGrantNotice now={new Date("2026-12-10T09:00:00Z")} />);
    const scope = within(screen.getByRole("region", region));
    expect(scope.getByText("Misura nazionale")).toBeVisible();
    expect(scope.getByText("11 dicembre 2026, ore 10:00")).toHaveAttribute("datetime", "2026-12-11T10:00:00+01:00");
    expect(scope.getByText("31 gennaio 2027, ore 12:00")).toHaveAttribute("datetime", "2027-01-31T12:00:00+01:00");
    expect(scope.getByText("26 giugno 2026")).toBeVisible();
    expect(scope.getByText("31 dicembre 2026")).toBeVisible();
    expect(scope.getByText(/può chiudere prima/)).toBeVisible();
    expect(scope.getByText(/Non riguarda le colonnine pubbliche del Comune/)).toBeVisible();
    expect(scope.getByRole("link", { name: /requisiti sul sito del Ministero/i })).toHaveAttribute(
      "href", "https://www.mimit.gov.it/it/incentivi/bonus-colonnine-domestiche",
    );
  });

  it("links to Invitalia’s reopening notice without asserting live availability", () => {
    render(<DomesticChargingGrantNotice now={new Date("2026-12-11T09:00:00Z")} />);
    const scope = within(screen.getByRole("region", region));
    expect(scope.getByRole("link", { name: "Istruzioni e accesso su Invitalia" })).toHaveAttribute(
      "href", "https://www.invitalia.it/incentivi-e-strumenti/bonus-colonnine-domestiche",
    );
    expect(scope.getByText(/può chiudere prima/)).toBeVisible();
  });

  it("does not display before publication or at and after the planned Rome-local cutoff", () => {
    const { rerender } = render(<DomesticChargingGrantNotice now={new Date("2026-12-08T22:59:59Z")} />);
    expect(screen.queryByRole("region", region)).not.toBeInTheDocument();
    rerender(<DomesticChargingGrantNotice now={new Date("2027-01-31T10:59:59Z")} />);
    expect(screen.getByRole("region", region)).toBeVisible();
    rerender(<DomesticChargingGrantNotice now={new Date("2027-01-31T11:00:00Z")} />);
    expect(screen.queryByRole("region", region)).not.toBeInTheDocument();
  });
});
