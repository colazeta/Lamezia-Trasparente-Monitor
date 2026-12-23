import { Link } from "wouter";
import {
  ArrowRight,
  CalendarRange,
  ChevronDown,
  FileQuestion,
  TrendingUp,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import type { ContractReferences } from "@/lib/contractIndex";
import type { Journeys } from "@/lib/contractJourney";
import { cpvLabel, plainTitle } from "@/lib/contractProcess";
import { revocation, type CheckId, type Evidence } from "./contractChecks";
import type { Flag, SignalItem } from "./contractFlags";
import { formatDate, formatEuro } from "./contractValues";
import { azioni, guide, limiti, type SignalFilter } from "./signalGuide";
import "./contractSignals.css";

const icons: Record<CheckId, LucideIcon> = {
  offerte: UserRound,
  ravvicinati: CalendarRange,
  valore: TrendingUp,
  fonti: FileQuestion,
};

function Guidance({ code }: { code: CheckId }) {
  return (
    <dl className="signal-guidance">
      <div>
        <dt>Può essere normale</dt>
        <dd>{limiti[code]}</dd>
      </div>
      <div>
        <dt>Dove controllare</dt>
        <dd>{azioni[code]}</dd>
      </div>
    </dl>
  );
}

// Ogni segnale è anche un filtro: un tocco e l'elenco mostra solo quei contratti.
export function SignalPanel({
  items,
  flagged,
  total,
  selected,
  onSelect,
}: {
  items: SignalItem[];
  flagged: number;
  total: number;
  selected: string;
  onSelect: (value: SignalFilter | "all") => void;
}) {
  const shown = items.filter((item) => item.hits > 0 || item.code === selected);
  const current = items.find((item) => item.code === selected);
  const toggle = (value: SignalFilter) =>
    onSelect(value === selected ? "all" : value);
  return (
    <section className="signal-panel" aria-labelledby="signal-title">
      <div className="signal-head">
        <h2 id="signal-title">Segnali da verificare</h2>
        {flagged > 0 && (
          <button
            type="button"
            aria-pressed={selected === "tutti"}
            onClick={() => toggle("tutti")}
          >
            {flagged === 1 ? "Mostra il contratto" : `Mostra tutti i ${flagged}`}
            {selected === "tutti" && <X size={15} aria-hidden="true" />}
          </button>
        )}
      </div>
      <p>
        {flagged
          ? `${flagged} ${flagged === 1 ? "contratto" : "contratti"} su ${total}. Un segnale non dimostra irregolarità.`
          : "Nessun segnale in questa selezione. Non equivale a un controllo di regolarità."}
      </p>
      {shown.length > 0 && (
        <div className="signal-options">
          {shown.map(({ code, label, hits, count, pool }) => {
            const Icon = icons[code];
            return (
              <button
                key={code}
                type="button"
                aria-pressed={code === selected}
                onClick={() => toggle(code)}
              >
                <Icon size={20} aria-hidden="true" />
                <span className="signal-label">{label}</span>
                <strong>{hits}</strong>{" "}
                <span className="signal-pool">
                  su {count} {pool}
                </span>
                <span className="signal-rail" aria-hidden="true">
                  <i style={{ width: `${count ? (hits / count) * 100 : 0}%` }} />
                </span>
              </button>
            );
          })}
        </div>
      )}
      {current && (
        <div className="signal-reading">
          <p role="status">
            <strong>{current.label}.</strong> {current.meaning}
          </p>
          <p>{limiti[current.code]}</p>
          <details>
            <summary>
              Dove controllare e come si calcola{" "}
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <p>{azioni[current.code]}</p>
            <p>{current.method} I confronti usano l’intero registro.</p>
            <Link href={"/monitoraggio?verifica=" + current.code}>
              Apri il controllo nel Monitor civico{" "}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </details>
        </div>
      )}
    </section>
  );
}

export function SignalLines({ flags }: { flags?: Flag[] }) {
  if (!flags?.length) return null;
  return (
    <span className="signal-lines">
      {flags.map(({ code, text }) => {
        const Icon = icons[code];
        return (
          <span key={code} className="signal-line">
            <Icon size={16} aria-hidden="true" />
            <span>
              <span className="sr-only">Da verificare: </span>
              {text}
            </span>
          </span>
        );
      })}
    </span>
  );
}

function Peers({
  flag,
  journeys,
  refs,
}: {
  flag: Flag;
  journeys: Journeys;
  refs: ContractReferences;
}) {
  const rows = [flag.row, ...flag.peers].sort(
    (a, b) =>
      (a.day ?? "").localeCompare(b.day ?? "") || a.cig.localeCompare(b.cig),
  );
  const total = rows.every((row) => row.lot && row.lot > 0)
    ? rows.reduce((sum, row) => sum + Math.round(row.lot! * 100), 0) / 100
    : null;
  function name(row: Evidence) {
    const description = refs[row.cig]?.cpvDescription;
    const title = row.title.replace(/\s*\(ANAC\)$/i, "");
    if (title === row.cig) return cpvLabel(description) ?? "CIG " + row.cig;
    return plainTitle(title, journeys[row.cig]?.anacTitle, description, "altro")
      .title;
  }
  return (
    <ol className="signal-peers">
      {rows.map((row) => (
        <li key={row.cig}>
          <time dateTime={row.day ?? undefined}>
            {formatDate(row.day, "short")}
          </time>
          {row.cig === flag.row.cig ? (
            <strong aria-current="true">Questo contratto</strong>
          ) : (
            <Link
              href={"/contratti/" + row.id}
              state={{ contractsSearch: window.history.state?.contractsSearch }}
            >
              {name(row)}
            </Link>
          )}
          <span>
            {row.lot && row.lot > 0 ? formatEuro(row.lot) : "Valore non disponibile"}
          </span>
        </li>
      ))}
      {total != null && (
        <li className="signal-total">
          <span>Valore dei lotti, insieme</span>
          <strong>{formatEuro(total)}</strong>
        </li>
      )}
    </ol>
  );
}

export function ContractSignals({
  flags,
  journeys,
  refs,
}: {
  flags: Flag[];
  journeys: Journeys;
  refs: ContractReferences;
}) {
  return (
    <section
      id="da-verificare"
      className="signal-notes"
      aria-labelledby="signal-notes-title"
    >
      <h2 id="signal-notes-title">Da verificare</h2>
      {flags.map((flag) => {
        const Icon = icons[flag.code];
        return (
          <article key={flag.code}>
            <h3>
              <Icon size={20} aria-hidden="true" />
              {flag.text}
            </h3>
            {flag.peers.length > 0 ? (
              <Peers flag={flag} journeys={journeys} refs={refs} />
            ) : flag.code === "fonti" ? (
              [...(flag.row.issues ?? []), revocation(flag.row)].map(
                (note) => note && <p key={note}>{note}</p>,
              )
            ) : (
              <p>{flag.code === "offerte" ? guide.offerte.meaning : flag.note}</p>
            )}
            <Guidance code={flag.code} />
          </article>
        );
      })}
      <p className="signal-caveat">
        Un segnale orienta la lettura. Non dimostra irregolarità.
      </p>
    </section>
  );
}
