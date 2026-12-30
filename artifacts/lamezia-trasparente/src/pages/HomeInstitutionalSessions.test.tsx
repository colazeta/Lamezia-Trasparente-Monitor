import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomeComune from "@/components/home/HomeComune";
import HomeSessions, {
  HomeInstitutionalSessions,
  HomeUpcomingSessions,
  selectUpcomingHomeSessions,
} from "@/pages/HomeSessions";
import type { CouncilSessionV0 } from "@/data/councilSessionV0";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";

describe("HomeInstitutionalSessions", () => {
  const afterLastNotice = Date.parse("2026-12-12T08:00:00+01:00");

  it("uses a single archive action and separates future convocations from the archive", () => {
    const afterCalendar = Date.parse("2026-12-19T08:00:00+01:00");
    render(<HomeSessions now={afterCalendar} />);
    const upcoming = screen.getByRole("region", {
      name: "Prossime convocazioni documentate",
    });
    expect(
      upcoming.querySelector(
        'a[href="/convocazioni/albo-2026-294864-commissione-i-2026-12-21"]',
      ),
    ).toBeVisible();
    expect(
      upcoming.querySelector(
        'a[href="/convocazioni/albo-2026-295333-commissione-ii-2026-12-21"]',
      ),
    ).toBeVisible();
    expect(
      upcoming.querySelector(
        'a[href="/convocazioni/albo-2026-296164-commissione-v-2026-12-22"]',
      ),
    ).toBeVisible();
    expect(within(upcoming).getAllByText("09:30")).toHaveLength(2);
    expect(within(upcoming).getByText("10:30")).toBeVisible();
    expect(document.querySelectorAll('a[href="/convocazioni"]')).toHaveLength(
      1,
    );
    expect(
      document.querySelectorAll(".civic-archive .civic-date-stamp"),
    ).toHaveLength(2);
    const archive = screen.getByRole("region", {
      name: "Dall’archivio delle sedute",
    });
    expect(
      within(archive).getByRole("heading", { name: "V Commissione" }),
    ).toBeVisible();
  });

  it("shows the calendar linked to publication 2026/4054 before its first meetings", () => {
    render(<HomeSessions now={afterLastNotice} />);
    const upcoming = screen.getByRole("region", {
      name: "Prossime convocazioni documentate",
    });
    expect(
      upcoming.querySelector(
        'a[href="/convocazioni/albo-2026-292767-commissione-v-2026-12-14"]',
      ),
    ).toBeVisible();
    for (const day of [14, 15]) {
      expect(
        upcoming.querySelector(
          `a[href="/convocazioni/albo-2026-292267-commissione-iv-2026-12-${day}"]`,
        ),
      ).toBeVisible();
    }
    expect(document.querySelectorAll('a[href="/convocazioni"]')).toHaveLength(
      1,
    );
  });

  it("keeps meetings still to come out of the archive selection", () => {
    const now = Date.parse("2026-12-10T12:00:00+01:00");
    render(<HomeSessions now={now} />);
    const archive = screen.getByRole("region", {
      name: "Dall’archivio delle sedute",
    });
    const upcoming = screen.getByRole("region", {
      name: "Prossime convocazioni documentate",
    });
    expect(within(upcoming).getAllByRole("link").length).toBeGreaterThan(0);
    for (const link of within(upcoming).getAllByRole("link")) {
      expect(
        archive.querySelector(`a[href="${link.getAttribute("href")}"]`),
      ).toBeNull();
    }
  });

  it("shows three archive examples and links to the complete archive", () => {
    render(<HomeInstitutionalSessions now={afterLastNotice} />);
    const region = screen.getByRole("region", {
      name: "Dall’archivio delle sedute",
    });
    expect(within(region).getAllByRole("listitem")).toHaveLength(3);
    expect(
      screen.getByRole("link", { name: "Vedi tutte le sedute" }),
    ).toHaveAttribute("href", "/convocazioni");
    expect(
      screen
        .getByText("9 ottobre 2026 alle ore 09:30", { exact: false })
        .closest("a"),
    ).toHaveAttribute(
      "href",
      "/convocazioni/albo-2026-3221-consiglio-comunale-2026-10-09",
    );
    expect(
      screen.getByText(/11 dicembre 2026 alle ore 11:00/),
    ).toBeInTheDocument();
  });
  it("keeps uncertainty beside the record without operational counts", () => {
    render(<HomeInstitutionalSessions now={afterLastNotice} />);
    expect(screen.getByText(/Seduta sospesa/)).toBeInTheDocument();
    expect(screen.getByText("Solo fonti editoriali")).toBeInTheDocument();
    expect(
      screen.getByText(/non prova che la seduta si sia svolta/),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/da verificare|non verificat/i),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/articoli ·/)).not.toBeInTheDocument();
  });
});

it("shows the two documented Council notices on the homepage with verified dates and separate research counts", () => {
  const {container}=render(<HomeComune now={new Date("2026-12-26T05:31:41+01:00")} />);
  expect(container.querySelector('time[datetime^="2026-12-28"]')?.closest("a")).toHaveAttribute(
    "href", "/convocazioni/albo-2026-297027-consiglio-comunale-2026-12-28",
  );
  expect(container.querySelector('time[datetime^="2026-12-30"]')?.closest("a")).toHaveAttribute(
    "href", "/convocazioni/albo-2026-297640-consiglio-comunale-2026-12-30",
  );
  expect(screen.getByText("Fonti collegate · 10 articoli · 1 video").closest("a")).toHaveAttribute(
    "href", "/convocazioni/albo-2026-297027-consiglio-comunale-2026-12-28",
  );
  expect(screen.getByText("Fonti collegate · 8 articoli · 1 video").closest("a")).toHaveAttribute(
    "href", "/convocazioni/albo-2026-297640-consiglio-comunale-2026-12-30",
  );
  for (const link of container.querySelectorAll('a[href^="/convocazioni/"]')) {
    expect(link.textContent).not.toMatch(/aliquot|trasporto scolastico/i);
  }
});

describe("HomeUpcomingSessions", () => {
  const now = Date.parse("2026-11-29T18:00:00+01:00");
  const firstId = "albo-2026-287733-commissione-v-2026-11-30";
  const secondId = "albo-2026-287714-commissione-iii-2026-11-30";
  const thirdId = "albo-2026-287718-commissione-iv-2026-11-30";
  const official = councilSessionV0ReviewedRecords.find(
    (session) => session.id === firstId,
  )!;
  const sample = [
    "albo-2026-287720-commissione-vi-2026-11-30",
    thirdId,
    firstId,
    secondId,
  ].map(
    (id) =>
      councilSessionV0ReviewedRecords.find((session) => session.id === id)!,
  );

  it("selects the earliest three verified future convocations, not dataset order", () => {
    expect(
      selectUpcomingHomeSessions(sample, now).map((session) => session.id),
    ).toEqual([firstId, secondId, thirdId]);
  });

  it("excludes fixtures, editorial-only or unverified notices, past or date-only records and non-upcoming statuses", () => {
    const variants: CouncilSessionV0[] = [
      { ...official, id: "fixture", isDemoFixture: true },
      { ...official, id: "editorial", provenance: undefined },
      {
        ...official,
        id: "unverified",
        scheduledAt: { ...official.scheduledAt, sourceStatus: "da_verificare" },
      },
      {
        ...official,
        id: "metadata-only",
        provenance: {
          ...official.provenance!,
          sourceReviewStatus: "official_metadata_only",
        },
      },
      {
        ...official,
        id: "past",
        scheduledAt: {
          ...official.scheduledAt,
          value: "2026-11-28T10:00:00+01:00",
        },
      },
      {
        ...official,
        id: "date-only",
        scheduledAt: { ...official.scheduledAt, value: "2026-12-01" },
      },
      {
        ...official,
        id: "no-zone",
        scheduledAt: {
          ...official.scheduledAt,
          value: "2026-12-01T10:00:00",
        },
      },
      ...(["sospesa", "rinviata", "svolta"] as const).map((value) => ({
        ...official,
        id: value,
        sessionStatus: { ...official.sessionStatus, value },
      })),
      official,
    ];
    expect(selectUpcomingHomeSessions(variants, now).map((s) => s.id)).toEqual([
      firstId,
    ]);
  });

  it("links the documented convocations to the existing detail pages without certifying occurrence", () => {
    render(<HomeUpcomingSessions records={sample} now={now} />);
    const region = screen.getByRole("region", {
      name: "Prossime convocazioni documentate",
    });
    expect(within(region).getAllByRole("listitem")).toHaveLength(3);
    expect(
      within(region)
        .getByText(/30 novembre 2026 alle ore 09:00/)
        .closest("a"),
    ).toHaveAttribute("href", `/convocazioni/${firstId}`);
    expect(
      within(region).getByText("Possono mancare altre date o variazioni."),
    ).toBeInTheDocument();
  });

  it("does not assign a shared agenda to one date, even if the other dates are outside the visible subset", () => {
    const dates = ["09", "10", "11"].map(
      (day) =>
        councilSessionV0ReviewedRecords.find(
          (session) =>
            session.id === `albo-2026-289929-commissione-iv-2026-12-${day}`,
        )!,
    );
    const oneDay = councilSessionV0ReviewedRecords.find(
      (session) => session.id === "albo-2026-289930-commissione-v-2026-12-09",
    )!;
    render(
      <HomeUpcomingSessions
        records={[...dates, oneDay]}
        now={Date.parse("2026-12-10T12:00:00+01:00")}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText(/L’avviso riguarda più date/)).toBeInTheDocument();
    expect(
      screen.queryByText(/Ordine del giorno \(primo punto\)/),
    ).not.toBeInTheDocument();
  });

  it("keeps the first verified agenda item for a single-date notice", () => {
    const oneDay = councilSessionV0ReviewedRecords.find(
      (session) => session.id === "albo-2026-289930-commissione-v-2026-12-09",
    )!;
    render(
      <HomeUpcomingSessions
        records={[oneDay]}
        now={Date.parse("2026-12-07T12:00:00+01:00")}
      />,
    );
    expect(
      screen.getByText(/Ordine del giorno \(primo punto\)/),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/L’avviso riguarda più date/),
    ).not.toBeInTheDocument();
  });

  it("does not turn an empty source result into a claim of no scheduled meetings", () => {
    const { container } = render(
      <HomeUpcomingSessions records={[]} now={now} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
