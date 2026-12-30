/** Nome del dataset senza la coda «Lamezia Terme», già scritta in copertina. */
export const datasetTitle = (label: string) =>
  label.replace(/ [·-] Lamezia Terme$/, "").replace(/ ed eta$/, " ed età");
