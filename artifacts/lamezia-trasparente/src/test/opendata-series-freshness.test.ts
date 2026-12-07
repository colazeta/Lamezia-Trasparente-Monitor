import { describe, expect, it } from "vitest";
import airTrafficMetadata from "../data/generated/lameziaAirTrafficMonthly.metadata.json";
import residentsReference from "../data/generated/lameziaIstatResidentsReference.json";
import climateMetadata from "../data/generated/lameziaClimateDaily.metadata.json";
import foreignResidentsData from "../data/generated/lameziaForeignResidentsAgeSex.json";
import {
  LAMEZIA_OPEN_DATA_SERIES,
  LAMEZIA_OPEN_DATA_SERIES_BY_ID,
  LAMEZIA_OPEN_DATA_SERIES_STATUS_SUMMARY,
} from "../data/lameziaOpenDataSeriesStatus";

describe("Lamezia Open Data monitored series freshness", () => {
  it("publishes exactly six unique source-linked documented series", () => {
    const ids = LAMEZIA_OPEN_DATA_SERIES.map((series) => series.id);

    expect(LAMEZIA_OPEN_DATA_SERIES_STATUS_SUMMARY).toEqual({
      total: 6,
      automated: 4,
      monitoredDaily: 4,
    });
    expect(new Set(ids).size).toBe(6);

    for (const series of LAMEZIA_OPEN_DATA_SERIES) {
      expect(series.source_url.startsWith("https://")).toBe(true);
      expect(["active", "manual", "paused"]).toContain(series.automation_status);
      expect(["daily", "release-driven", "paused"]).toContain(series.monitoring_cadence);
      expect(["daily", "weekly", "monthly", "release-driven"]).toContain(
        series.source_cadence,
      );
      expect(series.latest_observation_label).toBeTruthy();

      if (series.id === "lamezia-demographic-trend") {
        expect(series.materialised_at).toBeNull();
      } else {
        expect(series.materialised_at).toBeTruthy();
      }
    }
  });

  it("dates the published ISTAT reference without implying canonical API availability", () => {
    expect(
      LAMEZIA_OPEN_DATA_SERIES_BY_ID.get("lamezia-climate-daily")
        ?.latest_observation,
    ).toBe(climateMetadata.latest_data_point);
    expect(
      LAMEZIA_OPEN_DATA_SERIES_BY_ID.get("lamezia-air-traffic-monthly")
        ?.latest_observation,
    ).toBe(airTrafficMetadata.latest_data_point);

    const demographic = LAMEZIA_OPEN_DATA_SERIES_BY_ID.get(
      "lamezia-demographic-trend",
    );
    const latestReference = [...residentsReference.observations].sort(
      (a, b) => b.year - a.year,
    )[0]!;
    expect(demographic?.latest_observation).toBe(`${latestReference.year}-01-01`);
    expect(demographic?.latest_observation_label).toBe(
      `1 gen ${latestReference.year} (${latestReference.observationStatus === "e" ? "stima ISTAT" : "estratto ISTAT"})`,
    );
    expect(demographic?.latest_observation_note).toContain(
      "non alla disponibilità dell’API demografica canonica",
    );
    expect(demographic?.source).toContain("ISTAT");

    const householdComposition = LAMEZIA_OPEN_DATA_SERIES_BY_ID.get(
      "lamezia-household-composition-2023",
    );
    expect(householdComposition).toMatchObject({
      latest_observation: "2023",
      latest_observation_label: "2023",
      source_cadence: "release-driven",
      monitoring_cadence: "release-driven",
      automation_status: "manual",
      materialised_at: "2026-09-01T18:11:15.000Z",
    });
    expect(householdComposition?.latest_observation_note).toContain(
      "Fotografia censuaria",
    );

    expect(
      LAMEZIA_OPEN_DATA_SERIES_BY_ID.get("lamezia-foreign-residents-age-sex")
        ?.latest_observation,
    ).toBe(String(foreignResidentsData.metadata.latest_year));

    const families = LAMEZIA_OPEN_DATA_SERIES_BY_ID.get(
      "lamezia-families-children",
    );
    expect(families?.latest_observation).toBeNull();
    expect(families?.latest_observation_label).toBe("Risorsa corrente");
    expect(families?.latest_observation_note).toContain(
      "non espone un anno di riferimento",
    );
  });

  it("distinguishes source publication cadence from monitoring cadence", () => {
    expect(
      LAMEZIA_OPEN_DATA_SERIES_BY_ID.get("lamezia-climate-daily")
        ?.source_cadence,
    ).toBe("daily");
    expect(
      LAMEZIA_OPEN_DATA_SERIES_BY_ID.get("lamezia-air-traffic-monthly")
        ?.source_cadence,
    ).toBe("monthly");
    expect(
      LAMEZIA_OPEN_DATA_SERIES_BY_ID.get("lamezia-air-traffic-monthly"),
    ).toMatchObject({
      monitoring_cadence: "paused",
      monitoring_cadence_label: "Nessun prelievo automatico dalla fonte",
      automation_status: "paused",
      automation_status_label: "Copia pubblicata verificata; nuovi mesi inseriti dopo verifica della fonte",
      source_check_status: "integrity_only",
    });
    expect(
      LAMEZIA_OPEN_DATA_SERIES_BY_ID.get("lamezia-demographic-trend")
        ?.source_cadence,
    ).toBe("release-driven");
    expect(
      LAMEZIA_OPEN_DATA_SERIES_BY_ID.get("lamezia-household-composition-2023")
        ?.automation_status,
    ).toBe("manual");
  });
});
