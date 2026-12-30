import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import { withPublicBasePath } from "@/lib/publicBasePath";

// The schema is also the allowlist for filtered CSV downloads. Never export
// arbitrary server fields, rendered labels, or the user's filter text.
const labels: Record<string, string> = {
  mese: "Mese", anno: "Anno", arrivi: "Arrivi", pernottamenti: "Notti",
  residenti: "Residenti", stato: "Stato ISTAT", componenti: "Componenti",
  famiglie: "Famiglie", quota_percentuale: "Quota %", sezione_censimento_id: "Sezione",
  residenti_2021: "Residenti 2021", residenti_2023: "Residenti 2023",
  famiglie_2021: "Famiglie 2021", famiglie_2023: "Famiglie 2023",
  abitazioni_2021: "Abitazioni 2021", abitazioni_2023: "Abitazioni 2023",
};
const schemas = {
  month: ["mese", "arrivi", "pernottamenti"],
  year: ["anno", "residenti", "stato"],
  section: ["sezione_censimento_id", "residenti_2021", "residenti_2023", "famiglie_2021",
    "famiglie_2023", "abitazioni_2021", "abitazioni_2023"],
  household: ["componenti", "anno", "famiglie", "quota_percentuale"],
};
export type ResearchKind = keyof typeof schemas;
type Row = Record<string, string | number | null>;
const format = new Intl.NumberFormat("it-IT", { useGrouping: "always" });
const pageSize = 6;

function readRows(data: unknown, kind: ResearchKind, expected: number): Row[] {
  const valid = (field: string, value: unknown) => {
    switch (field) {
      case "stato": return value === null || (typeof value === "string" && /^[a-zA-Z0-9_]{1,12}$/.test(value));
      case "componenti": return typeof value === "string" && /^([1-5]|6\+)$/.test(value);
      case "sezione_censimento_id": return typeof value === "string" && /^079160\d{7}$/.test(value);
      case "mese": return typeof value === "string" && /^2025-(0[1-9]|1[0-2])$/.test(value);
      case "quota_percentuale": return typeof value === "number" && value >= 0 && value <= 100;
      default: return (kind === "section" && value === null) ||
        (typeof value === "number" && Number.isSafeInteger(value) && value >= 0);
    }
  };
  if (!Array.isArray(data) || data.length !== expected ||
    !data.every((row) => row?.comune_istat === "079160" && schemas[kind].every((field) => valid(field, row[field]))) ||
    new Set(data.map((row) => row[schemas[kind][0]])).size !== expected) {
    throw new Error("Estratto non valido");
  }
  return data;
}

export function selectionCsv(rows: Row[], kind: ResearchKind) {
  const fields = ["comune_istat", ...schemas[kind]];
  return [fields.join(";"), ...rows.map((row) => fields.map((key) => row[key]).join(";"))].join("\r\n") + "\r\n";
}

function saveSelection(rows: Row[], kind: ResearchKind, id: string) {
  const blob = new Blob([selectionCsv(rows, kind)], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = id + "-selezione.csv";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

type Props = { id: string; title: string; kind: ResearchKind; count: number };

export function PreviewTable({ id, title, kind, count }: Props) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState(false);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(count - 1);
  const [availability, setAvailability] = useState("all");
  const [code, setCode] = useState("");
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetch(withPublicBasePath(`/ricerca/${id}/data.json`), { signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Dati non disponibili");
        const parsed = readRows(await response.json(), kind, count);
        if (!signal.aborted) setRows(parsed);
      })
      .catch(() => { if (!signal.aborted) setError(true); });
    return () => controller.abort();
  }, [id, kind, count, attempt]);

  if (error) return <p role="status">Anteprima non disponibile. Restano i file completi.{" "}
    <button type="button" className="min-h-11 underline" onClick={() => {
      setError(false); setAttempt((n) => n + 1);
    }}>Riprova</button></p>;
  if (!rows) return <ListSkeleton label="Caricamento della tabella…" rows={3} />;

  const fields = schemas[kind];
  const key = fields[0];
  const selected = kind === "section" ? rows.filter((row) => {
    if (!String(row[key]).includes(code.trim())) return false;
    const first = row.residenti_2021 !== null;
    const last = row.residenti_2023 !== null;
    switch (availability) {
      case "both": return first && last;
      case "2021": return first;
      case "2023": return last;
      case "missing": return !first || !last;
      default: return true;
    }
  }) : rows.slice(start, end + 1);
  const lastRow = Math.min(offset + pageSize, selected.length);

  return (
    <div className="od-preview">
      <div className="od-range">
        {kind === "section" ? <>
          <label>Copertura
            <select value={availability} onChange={(e) => { setAvailability(e.target.value); setOffset(0); }}>
              <option value="all">Tutte le sezioni</option>
              <option value="both">Con dati in entrambi gli anni</option>
              <option value="2021">Con dati nel 2021</option>
              <option value="2023">Con dati nel 2023</option>
              <option value="missing">Almeno un anno mancante</option>
            </select>
          </label>
          <label>Codice sezione
            <input type="search" inputMode="numeric" placeholder="Anche parziale" maxLength={13} value={code}
              onChange={(e) => { setCode(e.target.value); setOffset(0); }} />
          </label>
        </> : <>
          <label>Da
            <select value={start} onChange={(e) => {
              const index = Number(e.target.value);
              setStart(index); setEnd(Math.max(index, end)); setOffset(0);
            }}>
              {rows.map((row, i) => <option key={i} value={i}>{row[key]}</option>)}
            </select>
          </label>
          <label>A
            <select value={end} onChange={(e) => {
              const index = Number(e.target.value);
              setEnd(index); setStart(Math.min(index, start)); setOffset(0);
            }}>
              {rows.map((row, i) => <option key={i} value={i}>{row[key]}</option>)}
            </select>
          </label>
        </>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <span role="status">{selected.length ? `${offset + 1}–${lastRow} di ${selected.length}` : "Nessuna sezione trovata"}</span>
        {selected.length > pageSize && <div>
          <button type="button" aria-label="Righe precedenti" disabled={!offset}
            onClick={() => setOffset(offset - pageSize)}><ChevronLeft aria-hidden="true" size={18}/></button>
          <button type="button" aria-label="Righe successive" disabled={lastRow === selected.length}
            onClick={() => setOffset(offset + pageSize)}><ChevronRight aria-hidden="true" size={18}/></button>
        </div>}
      </div>
      {selected.length > 0 && <>
        <div className="overflow-x-auto" role="region" tabIndex={0} aria-label={`Tabella scorrevole · ${title}`}>
          <table>
            <caption className="sr-only">{title} · Lamezia Terme</caption>
            <thead><tr>{fields.map((field) => <th key={field} scope="col">{labels[field]}</th>)}</tr></thead>
            <tbody>{selected.slice(offset, lastRow).map((row) => <tr key={String(row[key])}>
              <th scope="row">{row[key]}</th>
              {fields.slice(1).map((field) => <td key={field}>
                {row[field] === null ? "—" : typeof row[field] === "number" && field !== "anno"
                  ? format.format(row[field]) : row[field]}
              </td>)}
            </tr>)}</tbody>
          </table>
        </div>
        {(kind === "section" || kind === "year") &&
          <p className="mt-2 text-muted-foreground">— indica un valore mancante nella fonte.</p>}
        <button type="button" className="od-inline-link font-medium" onClick={() => saveSelection(selected, kind, id)}>
          <Download size={16} aria-hidden="true" /> CSV della selezione ({selected.length})
        </button>
      </>}
    </div>
  );
}
