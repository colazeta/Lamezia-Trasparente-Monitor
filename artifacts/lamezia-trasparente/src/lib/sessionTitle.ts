/** The name of a meeting where its date is already beside it. */
export function shortSessionTitle(title: string | null | undefined) {
  return (
    title
      ?.replace(/ — segnalazione editoriale$/, "")
      .replace(/^Consiglio comunale su /, "")
      .replace(/ — seduta del(?:l[’']| )\d{1,2} [a-z]+ \d{4}$/i, "")
      .replace(" consiliare permanente", "") ?? "Seduta senza titolo"
  );
}
