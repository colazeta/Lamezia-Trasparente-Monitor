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
