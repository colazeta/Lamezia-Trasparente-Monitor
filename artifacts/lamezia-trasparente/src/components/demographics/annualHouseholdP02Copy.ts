// Definitive ISTAT P02, municipality 079160; seven provincial source archives
// independently checked 2026-12-29. No database/API response or census composition.
// Average household size is derived from the exact integer stocks.
// 2019: https://demo.istat.it/data/p2/P2_2019_it_079_Catanzaro.zip ZIP SHA-256 ad5789cc7635f1310265ff68d1d3c7cc0001fb80b1f0f6452b491820dffb2586
// 2020: https://demo.istat.it/data/p2/P2_2020_it_079_Catanzaro.zip ZIP SHA-256 0eef9afeb94f00fd644df0aa1e164cd5eeb9b47621b8f0c20a5a02e736dd906d
// 2021: https://demo.istat.it/data/p2/P2_2021_it_079_Catanzaro.zip ZIP SHA-256 44969273f543b08c627bb4934bf989c44046f8b93d2c66b52d96ff7630022898
// 2022: https://demo.istat.it/data/p2/P2_2022_it_079_Catanzaro.zip ZIP SHA-256 e653b7cb351423f789cd2d0498dcc0d31a96ef310039e33591eeea9db2009c5d
// 2023: https://demo.istat.it/data/p2/P2_2023_it_079_Catanzaro.zip ZIP SHA-256 674b49429b7d0048250aa35671c12d4c5a59228d1e3c4ac4e5f0d2e0b0b9e402
// 2024: https://demo.istat.it/data/p2/P2_2024_it_079_Catanzaro.zip ZIP SHA-256 e9637a37128a573b2b2a1cb5d6cf4787e2893bbc3b39f1b93f16667464ac3005
// 2025: https://demo.istat.it/data/p2/P2_2025_it_079_Catanzaro.zip ZIP SHA-256 718db30318a0a2e6dd10885a0ef0c7e7e3ce7019db75f95db7cbb178efd499e9
export const annualHouseholdP02Source = {
  institution: "ISTAT",
  dataset: "P02",
  url: "https://demo.istat.it/app/?i=P02&l=it",
  licenceUrl: "https://www.istat.it/note-legali/",
  checked: "2026-12-29",
  firstPeriod: "2019",
  lastPeriod: "2025",
} as const;

export const annualHouseholdP02Copy = [
  {
    "period": "2019",
    "households": 26995,
    "householdPopulation": 67576,
    "populationTotal": 68206,
    "averageHouseholdSize": 2.50327838488609,
    "sourceStatus": "final"
  },
  {
    "period": "2020",
    "households": 27391,
    "householdPopulation": 66999,
    "populationTotal": 67569,
    "averageHouseholdSize": 2.446022416122084,
    "sourceStatus": "final"
  },
  {
    "period": "2021",
    "households": 27306,
    "householdPopulation": 66818,
    "populationTotal": 67413,
    "averageHouseholdSize": 2.4470079835933496,
    "sourceStatus": "final"
  },
  {
    "period": "2022",
    "households": 27479,
    "householdPopulation": 66686,
    "populationTotal": 67253,
    "averageHouseholdSize": 2.426798646238946,
    "sourceStatus": "final"
  },
  {
    "period": "2023",
    "households": 27597,
    "householdPopulation": 66564,
    "populationTotal": 67246,
    "averageHouseholdSize": 2.4120013044896185,
    "sourceStatus": "final"
  },
  {
    "period": "2024",
    "households": 27758,
    "householdPopulation": 66461,
    "populationTotal": 67269,
    "averageHouseholdSize": 2.3943007421283955,
    "sourceStatus": "final"
  },
  {
    "period": "2025",
    "households": 27913,
    "householdPopulation": 66291,
    "populationTotal": 67020,
    "averageHouseholdSize": 2.3749149141976855,
    "sourceStatus": "final"
  }
] as const;

// Only a real transport failure or 503 permits this separately labelled public copy.
// Do not mask authorization denials, rate limiting, invalid JSON or a missing year.
export function mayShowAnnualHouseholdCopy(
  responseReceived: boolean,
  status: number | undefined,
  error: unknown,
): boolean {
  return responseReceived ? status === 503 : error instanceof TypeError;
}
