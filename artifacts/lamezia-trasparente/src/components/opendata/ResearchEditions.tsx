import { useEffect, useState } from "react";
import { ChevronDown, Download } from "lucide-react";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { withPublicBasePath } from "@/lib/publicBasePath";

type Edition = { id: string; version: string; bundleSha256: string; title: string; period: string };
const cleanLabel = (label: unknown, maximum: number): label is string =>
  typeof label === "string" && label.length > 0 && label.length <= maximum &&
  label.trim() === label && !/[\u0000-\u001f\u007f]/.test(label);

export function readResearchEditions(value: unknown): Edition[] {
  if (!value || typeof value !== "object") throw new Error("Archivio non valido");
  const payload = value as { schemaVersion?: unknown; editions?: unknown };
  if (payload.schemaVersion !== 1 || !Array.isArray(payload.editions)) throw new Error("Archivio non valido");
  const seen = new Set<string>();
  return payload.editions.map((row: unknown) => {
    if (!row || typeof row !== "object") throw new Error("Edizione non valida");
    const { id, version, bundleSha256, title, period } = row as Record<string, unknown>;
    if (typeof id !== "string" || !/^[a-z0-9][a-z0-9-]{0,100}$/.test(id) || typeof version !== "string" || !/^[a-f0-9]{12}$/.test(version) ||
      typeof bundleSha256 !== "string" || !/^[a-f0-9]{64}$/.test(bundleSha256) ||
      !cleanLabel(title, 120) || !cleanLabel(period, 32) ||
      seen.has(id + "/" + bundleSha256)) throw new Error("Edizione non valida");
    seen.add(id + "/" + bundleSha256);
    return { id, version, bundleSha256, title, period };
  });
}
function pathFor(row: Edition, filename: string) {
  return withPublicBasePath(`/ricerca/edizioni/${row.id}/${row.bundleSha256}/${filename}`);
}

export function ResearchEditions() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<Edition[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!open || rows) return;
    const controller = new AbortController();
    fetch(withPublicBasePath("/ricerca/edizioni/manifest.json"), { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Archivio non disponibile");
        const entries = readResearchEditions(await response.json());
        if (!controller.signal.aborted) setRows(entries);
      })
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [open, rows, attempt]);
  return (
    <div id="edizioni-ricerca" className="ds-explore mt-4 min-w-0">
      <button type="button" aria-expanded={open} aria-controls="edizioni-ricerca-lista"
        onClick={() => { setOpen(!open); setError(false); }}>
        <span>Edizioni conservate</span><ChevronDown size={18} aria-hidden="true" />
      </button>
      <div id="edizioni-ricerca-lista" hidden={!open}>
        {open && <>
          <p className="text-sm text-muted-foreground">Copia immutabile di ogni edizione verificata e conservata, anche dopo aggiornamenti.</p>
          {error ? <p role="status">Archivio non disponibile. <button type="button" className="min-h-11 underline"
            onClick={() => { setError(false); setAttempt((n) => n + 1); }}>Riprova</button></p>
            : !rows ? <ListSkeleton label="Caricamento delle edizioni…" rows={3} />
            : rows.length === 0 ? <p role="status">Nessuna edizione conservata.</p>
            : <ul className="divide-y divide-border" aria-label="Edizioni di ricerca conservate">
              {rows.map((row) => <li key={row.id + "/" + row.bundleSha256} className="py-3 min-w-0">
                <h3 className="font-medium">{row.title} · {row.period}</h3>
                <p className="text-xs text-muted-foreground">Versione {row.version} · copia {row.bundleSha256.slice(0, 12)}</p>
                <div className="od-links">
                  {(["csv", "xlsx", "zip"] as const).map((format) => <a key={format}
                    href={pathFor(row, row.id + "." + format)} download
                    aria-label={`${format.toUpperCase()} · ${row.title} · copia ${row.bundleSha256.slice(0, 12)}`}>
                    <Download size={16} aria-hidden="true" />{format === "xlsx" ? "Excel" : format.toUpperCase()}
                  </a>)}
                  <a href={pathFor(row, "edition.json")} target="_blank" rel="noopener noreferrer" aria-label={`Ricevuta · ${row.title} · copia ${row.bundleSha256.slice(0, 12)}`}>Ricevuta</a>
                </div>
              </li>)}
            </ul>}
        </>}
      </div>
    </div>
  );
}
