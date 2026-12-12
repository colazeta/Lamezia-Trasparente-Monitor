// Some CSV subjects include escaped apostrophes or formatting from a rich-text
// field. Always render plain text. The archive retains the source characters.
export function procurementText(value: string) {
  return value
    .replace(/<\/?(?:p|br|div|span|strong|em|b|i|u)\b[^>]*>/gi, " ")
    .replace(/&#(\d{1,7});/g, (original, digits) => {
      const n = Number(digits);
      return n >= 32 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff)
        ? String.fromCodePoint(n)
        : original;
    })
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "’")
    .replace(/\s+/gu, " ")
    .trim();
}

// Only change all-caps headings. Keep the unshortened subject in the dossier.
export function procurementHeading(text: string) {
  if (/[a-z]/.test(text)) return text;
  return text.replace(/[\p{L}\p{N}]+/gu, (word, offset: number) => {
    if (
      /\d|^(?:ANAC|BDNCP|CIG|CUP|IVA|PNRR|PON|POR|UE|MEPA|CONSIP|CAM|CED|TARI|IMU|PEC|ISTAT|SPID|CIE|FESR|CSE|RUP|TUEL|PIP|SAI|CPI|CNR|ASL|ASP|CIS|DURC|CSP|SUE|SUAP|[IVX]+|L[IVX]+)$/.test(
        word,
      )
    )
      return word;
    if (word.length === 1 && text[offset + 1] === ".") return word;
    const lower = word.toLocaleLowerCase("it");
    return offset === 0 ||
      /^(LAMEZIA|TERME|CALABRIA|NICASTRO|SAMBIASE|EUFEMIA|COMUNE|MAZZINI|NAPOLI|BORBONI|CATANZARO|REGIONE|ITALIA|DIPPOLITO|RENDA|GUIDO|CARONTE|SANT|SANTA|SAN|PIETRO|PAOLO|FRANCESCO)$/.test(
        word,
      )
      ? word[0] + lower.slice(1)
      : lower;
  });
}
