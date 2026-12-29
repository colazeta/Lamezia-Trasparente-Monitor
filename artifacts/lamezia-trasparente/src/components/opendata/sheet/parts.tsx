import { lazy, Suspense, useId, type CSSProperties, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { OPEN_DATA_DATASET_REGISTRY } from "@/data/openDataDatasetRegistry";
import { resolveOpenDataDistributionUrl } from "@/data/openDataPrimaryDownload";
import "./sheet.css";

/** I colori del grafico, sempre nello stesso ordine. */
export const TONES = ["var(--ds-sun)", "var(--ds-ice)", "var(--ds-heat)", "var(--ds-fog)"] as const;

const whole = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 0, useGrouping: "always" });
const tenth = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1, useGrouping: "always" });
const signed = new Intl.NumberFormat("it-IT", {
  maximumFractionDigits: 1, useGrouping: "always", signDisplay: "exceptZero",
});
const known = (value: number | null | undefined): value is number =>
  typeof value === "number" && Number.isFinite(value);

export const count = (value: number | null | undefined) => known(value) ? whole.format(value) : "n.d.";
export const decimal = (value: number | null | undefined) => known(value) ? tenth.format(value) : "n.d.";
export const delta = (value: number | null | undefined) =>
  known(value) ? signed.format(value).replace("-", "−") : "n.d.";
/** Da 0 a 100. */
export const percent = (value: number | null | undefined) => known(value) ? `${tenth.format(value)}%` : "n.d.";

export interface Figure {
  label: ReactNode;
  value: ReactNode;
  detail?: ReactNode;
}

export function Figures({ items }: { items: Figure[] }) {
  return (
    <dl className="ds-figures">
      {items.map((item, index) => (
        <div key={index}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
          {item.detail && <dd>{item.detail}</dd>}
        </div>
      ))}
    </dl>
  );
}

export interface Key {
  label: string;
  tone: string;
  line?: "dash" | "solid";
}

/** Il pannello con il grafico principale: che cosa, quanto, e il disegno. */
export function Night({ caption, control, value, unit, aside, legend, note, children }: {
  caption: ReactNode;
  control?: ReactNode;
  value: ReactNode;
  unit?: string;
  aside?: ReactNode;
  legend?: Key[];
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="ds-night">
      <div className="ds-night-top">
        <p className="ds-cap" aria-live="polite">{caption}</p>
        {control}
      </div>
      <p className="ds-value">
        <strong>{value}{unit && <small> {unit}</small>}</strong>
        {aside && <span>{aside}</span>}
      </p>
      {children}
      {legend && (
        <ul className="ds-key">
          {legend.map((item) => (
            <li key={item.label}>
              <i data-line={item.line} style={{ "--tone": item.tone } as CSSProperties} />
              {item.label}
            </li>
          ))}
        </ul>
      )}
      {note && <p className="ds-note">{note}</p>}
    </div>
  );
}

export function YearSelect({ label, years, value, onChange }: {
  label: string;
  years: readonly number[];
  value: number;
  onChange: (year: number) => void;
}) {
  return (
    <span className="ds-year">
      <select aria-label={label} value={value} onChange={(event) => onChange(Number(event.target.value))}>
        {[...years].reverse().map((year) => <option key={year} value={year}>{year}</option>)}
      </select>
      <ChevronDown size={15} aria-hidden="true" />
    </span>
  );
}

export function Choice<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: readonly (readonly [NoInfer<T>, string])[];
  value: T;
  onChange: (value: NoInfer<T>) => void;
}) {
  return (
    <div className="ds-choice" role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>{text}</button>
      ))}
    </div>
  );
}

export interface Bar {
  label: string;
  value: number;
  text: string;
  detail?: string;
  tone?: string;
  /** In evidenza: le altre righe restano di sfondo. */
  strong?: boolean;
}

export function Bars({ label, rows, wide, mark }: {
  label: string;
  rows: Bar[];
  /** Nomi lunghi: stanno sopra la barra. */
  wide?: boolean;
  mark?: number;
}) {
  const max = Math.max(mark ?? 0, ...rows.map((row) => row.value)) || 1;
  const focus = rows.some((row) => row.strong);
  return (
    <ul className="ds-bars" aria-label={label} data-wide={wide || undefined}>
      {rows.map((row) => (
        <li key={row.label} data-strong={row.strong || undefined} data-quiet={(focus && !row.strong) || undefined}>
          <span className="ds-bars-name">{row.label}</span>
          <span className="ds-track" aria-hidden="true">
            <i style={{ width: `${(100 * row.value) / max}%`, "--tone": row.tone } as CSSProperties} />
            {mark != null && <span className="ds-mark" style={{ left: `${(100 * mark) / max}%` }} />}
          </span>
          <span className="ds-bars-value">{row.text}{row.detail && <small>{row.detail}</small>}</span>
        </li>
      ))}
    </ul>
  );
}

export interface Step {
  key: string;
  short: string;
  /** Quello che legge chi non vede il grafico. */
  text: string;
  /** `null`: il dato non c’è, ed è diverso da zero. */
  parts: number[] | null;
  before?: number | null;
}

/** Il passo tondo più vicino, per una scala di tre righe. */
function niceStep(value: number) {
  const power = 10 ** Math.floor(Math.log10(value || 1));
  return power * [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((step) => step * power >= value * 0.999)!;
}

/** Mesi o anni. Le colonne partono da zero, la linea no e lo dice la scala. */
export function Steps({ legend, steps, selected, onSelect, shape, scale }: {
  legend: string;
  steps: Step[];
  selected: string;
  onSelect: (key: string) => void;
  shape: "stack" | "group" | "line";
  scale: (value: number) => string;
}) {
  const name = useId();
  const tops = steps.flatMap(({ parts, before }) => [
    ...(parts ? (shape === "stack" ? [parts.reduce((sum, part) => sum + part, 0)] : parts) : []),
    ...(before != null ? [before] : []),
  ]);
  const highest = Math.max(...tops, 1);
  const lowest = Math.min(...tops, highest);
  const gap = niceStep(Math.max(shape === "line" ? highest - lowest : highest, 1) / 2);
  const low = shape === "line" ? Math.floor(lowest / gap) * gap : 0;
  const high = low + gap * Math.max(2, Math.ceil((highest - low) / gap));
  const lines = Array.from({ length: Math.round((high - low) / gap) + 1 }, (_, index) => low + index * gap);
  const at = (value: number) => (100 * (value - low)) / (high - low);
  const points = steps.flatMap(({ parts }, index) =>
    parts ? [`${((index + 0.5) * 100) / steps.length},${100 - at(parts[0]!)}`] : []);

  return (
    <fieldset className="ds-steps" style={{ "--n": steps.length } as CSSProperties}>
      <legend className="sr-only">{legend}</legend>
      <div className="ds-plot">
        {lines.map((value) => (
          <span key={value} className="ds-gridline" aria-hidden="true" style={{ bottom: `${at(value)}%` }}>
            <span>{scale(value)}</span>
          </span>
        ))}
        {shape === "line" && (
          <svg className="ds-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline points={points.join(" ")} fill="none" stroke="var(--ds-sun)" strokeWidth="2.5"
              strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
        )}
        <div className="ds-cols">
          {steps.map((step) => step.parts ? (
            <label key={step.key} className="ds-col">
              <input type="radio" name={name} value={step.key} aria-label={step.text}
                checked={selected === step.key} onChange={() => onSelect(step.key)} />
              {shape === "line" ? (
                <span className="ds-dot" style={{ bottom: `${at(step.parts[0]!)}%` }} />
              ) : (
                <span className="ds-stack" data-shape={shape}>
                  {step.parts.map((part, index) => part > 0 && (
                    <i key={index} style={{ height: `calc(${at(part)}% - ${shape === "stack" && index ? 2 : 0}px)`,
                      "--tone": TONES[index] } as CSSProperties} />
                  ))}
                </span>
              )}
              {step.before != null && <span className="ds-before" style={{ bottom: `${at(step.before)}%` }} />}
            </label>
          ) : <span key={step.key} className="ds-col" data-empty="" />)}
        </div>
      </div>
      <div className="ds-axis" aria-hidden="true">
        {steps.map((step) => step.key === selected
          ? <b key={step.key}>{step.short}</b> : <span key={step.key}>{step.short}</span>)}
      </div>
    </fieldset>
  );
}

export function Values({ title, caption, head, rows, text = [], children, id }: {
  title: string;
  caption: string;
  head: string[];
  rows: ReactNode[][];
  /** Colonne di parole, allineate a sinistra. */
  text?: number[];
  children?: ReactNode;
  id?: string;
}) {
  return (
    <details className="ds-table" id={id}>
      <summary>{title}<ChevronDown size={18} aria-hidden="true" /></summary>
      <div className="ds-scroll">
        <table>
          <caption className="sr-only">{caption}</caption>
          <thead><tr>{head.map((name, index) => (
            <th key={name} scope="col" data-text={text.includes(index) || undefined}>{name}</th>
          ))}</tr></thead>
          <tbody>{rows.map(([first, ...cells], index) => (
            <tr key={index}>
              <th scope="row">{first}</th>
              {cells.map((cell, at) => <td key={at} data-text={text.includes(at + 1) || undefined}>{cell}</td>)}
            </tr>
          ))}</tbody>
        </table>
      </div>
      {children}
    </details>
  );
}

const ResearchPreview = lazy(async () => ({
  default: (await import("../ResearchDownloads")).ResearchPreview,
}));

export interface SourceLink {
  label: string;
  url: string;
}

/** Il piede uguale per tutti: la tabella da filtrare, la fonte in vista, il resto a richiesta. */
export function Source({ id, from, licence, also = [], children }: {
  id: string;
  from: SourceLink[];
  licence?: Partial<SourceLink>;
  also?: SourceLink[];
  children?: ReactNode;
}) {
  const dataset = OPEN_DATA_DATASET_REGISTRY.find((entry) => entry.id === id);
  if (!dataset) return null;
  const extra = [...also, ...(dataset.distributions ?? []).filter((file) => file.metadataOnly)
    .map((file) => ({ label: `${file.label} (solo metadati)`, url: resolveOpenDataDistributionUrl(file.url) }))];
  const facts = [
    ["Territorio", dataset.geographicCoverage],
    ["Periodo", dataset.temporalCoverage?.label],
    ["Aggiornamento", dataset.updateCadence],
    ["Licenza", dataset.licence ?? licence?.label ?? "Non indicata dalla fonte"],
  ];
  return (
    <>
    {dataset.formats.includes("ZIP") && (
      <Suspense fallback={null}><ResearchPreview key={id} id={id} /></Suspense>
    )}
    <footer className="ds-source">
      <p>
        Fonte
        {from.map((item) => <span key={item.url}> · <a href={item.url}>{item.label}</a></span>)}
        {licence?.label && <> · {licence.url ? <a href={licence.url}>{licence.label}</a> : licence.label}</>}
      </p>
      <details>
        <summary>Copertura e metodo<ChevronDown size={18} aria-hidden="true" /></summary>
        <div>
          <p>{dataset.description}</p>
          <dl>
            {facts.map(([label, value]) => value && [
              <dt key={label}>{label}</dt>, <dd key={`${label}-v`}>{value}</dd>,
            ])}
          </dl>
          {children}
          {dataset.methodNote && <p>{dataset.methodNote}</p>}
          {extra.length > 0 && (
            <ul className="ds-links">
              {extra.map((item) => <li key={item.url}><a className="ds-link" href={item.url}>{item.label}</a></li>)}
            </ul>
          )}
        </div>
      </details>
    </footer>
    </>
  );
}
