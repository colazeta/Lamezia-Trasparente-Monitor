/** Stati HTTP di una scheda che manca o di un indirizzo non valido. */
const MISSING_STATUS = new Set([400, 404, 410]);

/** Serviti dall’edge: qui la stessa risposta è un guasto, non un’assenza. */
const PUBLISHED_PATH = /^\/api\/(?:public\/v1\/)?contracts(?:\/|$)/;

export function isMissingRecord(error: unknown) {
  return MISSING_STATUS.has(Number((error as { status?: unknown } | null)?.status));
}

/** Risposta dell’edge quando un servizio non fa parte della pubblicazione. */
export function isUnpublishedService(error: unknown) {
  const data = (error as { data?: unknown } | null)?.data;
  if (typeof data !== "object" || data === null) return false;
  const { status, path } = data as { status?: unknown; path?: unknown };
  return status === "source-unavailable" && !PUBLISHED_PATH.test(String(path ?? ""));
}

/**
 * Un secondo tentativo solo quando può servire. Se la scheda manca o il
 * servizio non è collegato la risposta non cambia: chi legge vede subito lo
 * stato della pagina invece di una sagoma in attesa.
 */
export function retryOnce(failureCount: number, error: unknown) {
  return failureCount < 1 && !isMissingRecord(error) && !isUnpublishedService(error);
}
