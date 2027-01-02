// Factual municipal aggregates verified against the ISPRA table and CSV.
// To update, cross-check both originals and replace their metadata with the rows.
export const ispraWasteSnapshot = {
  source: "Catasto Rifiuti ISPRA",
  sourceUrl: "https://www.catasto-rifiuti.isprambiente.it/index.php?aa=2024&nomecom=Lamezia+Terme&nomeprov=Catanzaro&nomereg=Calabria&pg=detComune&providb=079&regid=18079160&regidb=18",
  csvUrl: "https://www.catasto-rifiuti.isprambiente.it/get/getDettaglioComuneOracleVer1.csv.php?aa=2024&pg=comune&regid=18079160",
  csvSha256: "a014674d060fd20f249de443cb5566bd9368188a9fccf6e66a923cbb6d0cbe94",
  municipalityCode: "079160",
  catastoCode: "18079160",
  sourceUpdatedOn: "2026-12-15",
  retrievedOn: "2026-12-16",
  current: { year: 2025, separatedTonnes: 18513.437, urbanTonnes: 30654.457, percent: 60.39 },
  previous: { year: 2024, separatedTonnes: 18846.124, urbanTonnes: 30549.144, percent: 61.69 },
} as const;

// Same indicator (RD / RU), different administrative populations. Report
// figures are published to one decimal and tonnes rounded to whole tonnes.
// Do not use the report's check date to advance the municipality CSV edition.
export const ispraWasteTerritorialComparison = {
  source: "ISPRA — Rapporto Rifiuti Urbani, edizione 2026 (442/2026)",
  release: "2026-12-15",
  checkedOn: "2027-01-02",
  reportUrl: "https://www.isprambiente.gov.it/files2026/pubblicazioni/rapporti/rapportorifiutiurbani_ed-2025_n442_versione-integrale.pdf",
  reportSha256: "f0d7cd18ed922258b34b3bdce99672caa310fac1609f3d806bc80acb84db5dd6",
  regionalTable: { number: "2.12", pdfPage: 58 },
  territorialTable: { number: "2.15", pdfPage: 69 },
  years: [2024, 2025],
  areas: [
    { level: "province", name: "Provincia di Catanzaro", code: "079", values: [
      { year: 2024, separatedTonnes: 91881, urbanTonnes: 140543, percent: 65.4 },
      { year: 2025, separatedTonnes: 93507, urbanTonnes: 142528, percent: 65.6 },
    ] },
    { level: "region", name: "Calabria", code: "18", values: [
      { year: 2024, separatedTonnes: 426670, urbanTonnes: 741559, percent: 57.5 },
      { year: 2025, separatedTonnes: 450377, urbanTonnes: 754141, percent: 59.7 },
    ] },
    { level: "country", name: "Italia", code: "IT", values: [
      { year: 2024, separatedTonnes: 20264269, urbanTonnes: 29936529, percent: 67.7 },
      { year: 2025, separatedTonnes: 20598717, urbanTonnes: 30057030, percent: 68.5 },
    ] },
  ],
} as const;

// Use the same year guard in the visible panel and its search destination.
export const ispraWasteComparisonAvailable = ispraWasteTerritorialComparison.years.every(
  (year, index) => Number(year) === [ispraWasteSnapshot.previous.year, ispraWasteSnapshot.current.year][index],
);
