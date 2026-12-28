/** Risposta dell’edge quando un servizio non fa parte della pubblicazione. */
export function isUnpublishedService(error: unknown) {
  const data = (error as { data?: unknown } | null)?.data;
  return (
    typeof data === "object" &&
    data !== null &&
    (data as { status?: unknown }).status === "source-unavailable"
  );
}

/**
 * Un secondo tentativo solo quando può servire. Se il servizio non è
 * collegato la risposta non cambia: chi legge vede subito lo stato della
 * pagina invece di una sagoma in attesa.
 */
export function retryOnce(failureCount: number, error: unknown) {
  return failureCount < 1 && !isUnpublishedService(error);
}
