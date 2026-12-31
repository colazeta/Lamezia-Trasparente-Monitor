const sourceName: Readonly<Record<string, string>> = {
  FCI: "Meteosat-12",
  N: "Suomi NPP",
  N20: "NOAA-20",
  N21: "NOAA-21",
  LICA: "vento",
  NO2: "NO₂",
  CO: "CO",
  O3: "O₃",
  PM10: "PM₁₀",
  "PM2.5": "PM₂,₅",
};

/** The problem list reports checks, while missing counts report Meteosat scans. */
export function partialAcquisitionMessage(problems: readonly string[], missing: number) {
  const sources = [...new Set(problems.map(code => Object.hasOwn(sourceName, code)
    ? sourceName[code] : "fonte non identificata"))];
  if (!sources.length && !missing) return null;
  const detail = [
    sources.length ? "Verifica non riuscita: " + sources.join(", ") + "." : "",
    missing > 0 ? (missing === 1 ? "1 ciclo Meteosat da recuperare." : `${missing} cicli Meteosat da recuperare.`) : "",
  ].filter(Boolean);
  return ["Acquisizione parziale.", ...detail, "I dati già acquisiti restano visibili."].join(" ");
}
