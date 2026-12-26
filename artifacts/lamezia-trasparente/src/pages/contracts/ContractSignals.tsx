import { useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  CalendarRange,
  ChevronDown,
  FilePenLine,
  FileQuestion,
  Gauge,
  Repeat2,
  Signature,
  Timer,
  TrendingUp,
  UserRound,
  WalletCards,
  X,
  type LucideIcon,
} from "lucide-react";
import type { ContractReferences } from "@/lib/contractIndex";
import type { Journeys } from "@/lib/contractJourney";
import { cpvLabel, plainTitle } from "@/lib/contractProcess";
import { withPublicBasePath } from "@/lib/publicBasePath";
import {
  directLimit,
  revocation,
  type CheckId,
  type Evidence,
} from "./contractChecks";
import type { Flag, SignalItem } from "./contractFlags";
import { formatDate, formatEuro } from "./contractValues";
import {
  azioni,
  families,
  guide,
  limiti,
  type SignalFilter,
} from "./signalGuide";
import "./contractSignals.css";

const icons: Record<CheckId, LucideIcon> = {
  offerte: UserRound,
  termine: Timer,
  limite: Gauge,
  impresa: Repeat2,
  ravvicinati: CalendarRange,
  modifiche: FilePenLine,
  avvio: Signature,
  importi: WalletCards,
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

const small = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(max-width: 48rem)").matches;

function GroupToggle({
  value,
  selected,
  onToggle,
  children,
}: {
  value: SignalFilter;
  selected: string;
  onToggle: (value: SignalFilter) => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected === value}
      onClick={() => onToggle(value)}
    >
      {children}
      {selected === value && <X size={15} aria-hidden="true" />}
    </button>
  );
}

// Ogni segnale è anche un filtro: un tocco e l'elenco mostra solo quei contratti.
export function SignalPanel({
  items,
  flagged,
  multiple,
  total,
  selected,
  onSelect,
  onJump,
}: {
  items: SignalItem[];
  flagged: number;
  multiple: number;
  total: number;
  selected: string;
  onSelect: (value: SignalFilter | "all") => void;
  onJump: () => void;
}) {
  // Sul telefono i gruppi partono chiusi: prima quanti, poi quali.
  const [closed] = useState(small);
  const [expanded, setExpanded] = useState(selected !== "all");
  const current = items.find((item) => item.code === selected);
  const toggle = (value: SignalFilter) =>
    onSelect(value === selected ? "all" : value);
  const groups = families
    .map(({ title, codes }) => ({
      title,
      items: codes.flatMap(
        (code) =>
          items.find(
            (item) =>
              item.code === code && (item.hits > 0 || code === selected),
          ) ?? [],
      ),
      contracts: new Set(
        items
          .filter(({ code }) => codes.includes(code))
          .flatMap(({ contracts }) => contracts),
      ).size,
    }))
    .filter((group) => group.items.length > 0);
  return (
    <section className="signal-panel" aria-labelledby="signal-title">
      <div className="signal-overview">
        <h2 id="signal-title">
          {flagged || groups.length ? (
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls="contract-signal-groups"
              aria-describedby="contract-signal-count"
              onClick={() => setExpanded(!expanded)}
            >
              Segnali da verificare <ChevronDown size={17} aria-hidden="true" />
            </button>
          ) : (
            "Segnali da verificare"
          )}
        </h2>
        <p id="contract-signal-count">
          {flagged ? (
            <>
              <strong>
                {`${flagged} ${flagged === 1 ? "contratto" : "contratti"} su ${total}.`}
              </strong>{" "}
              Un segnale non dimostra irregolarità.
            </>
          ) : (
            "Nessun segnale in questa selezione. Non equivale a un controllo di regolarità."
          )}
        </p>
      </div>
      <div id="contract-signal-groups" hidden={!expanded}>
        {flagged > 0 && (
          <div className="signal-head">
            <GroupToggle value="tutti" selected={selected} onToggle={toggle}>
              {flagged === 1
                ? "Mostra il contratto"
                : `Mostra tutti: ${flagged}`}
            </GroupToggle>
            {(multiple > 0 || selected === "multipli") && (
              <GroupToggle
                value="multipli"
                selected={selected}
                onToggle={toggle}
              >
                {`Con più segnali: ${multiple}`}
              </GroupToggle>
            )}
          </div>
        )}
        {groups.length > 0 && (
          <div className="signal-groups">
            {groups.map((group) => (
              <details
                key={group.title}
                open={
                  !closed || group.items.some(({ code }) => code === selected)
                }
              >
                <summary>
                  <span>{group.title}</span>
                  <span className="signal-total">
                    {group.contracts}
                    <span className="sr-only">
                      {group.contracts === 1 ? " contratto" : " contratti"}
                    </span>
                  </span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                {group.items.map(({ code, label, hits, count, pool }) => {
                  const Icon = icons[code];
                  return (
                    <button
                      key={code}
                      type="button"
                      aria-pressed={code === selected}
                      onClick={() => toggle(code)}
                    >
                      <Icon size={20} aria-hidden="true" />
                      <span className="signal-label">{label}</span>{" "}
                      <strong>{hits}</strong>{" "}
                      <span className="signal-pool">
                        su {count} {pool}
                      </span>
                    </button>
                  );
                })}
              </details>
            ))}
          </div>
        )}
      </div>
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
      {expanded && flagged > 0 && (
        <button className="signal-results" type="button" onClick={onJump}>
          Vai ai risultati <ArrowRight size={16} aria-hidden="true" />
        </button>
      )}
    </section>
  );
}

export function SignalLines({
  flags,
  first,
  limit = Infinity,
}: {
  flags?: Flag[];
  first?: string;
  limit?: number;
}) {
  if (!flags?.length) return null;
  const ordered = [...flags].sort(
    (a, b) => Number(b.code === first) - Number(a.code === first),
  );
  const more = ordered.length - limit;
  return (
    <span className="signal-lines">
      {ordered.slice(0, limit).map(({ code, text }) => {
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
      {more > 0 && (
        <span className="signal-more">
          {more === 1 ? "e un altro segnale" : `e altri ${more} segnali`}
        </span>
      )}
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
  const value = (row: Evidence) =>
    flag.code === "ravvicinati" ? row.lot : row.award;
  const when = (row: Evidence) =>
    (flag.code === "ravvicinati" ? row.day : row.awardDate) ?? null;
  // I lotti di una stessa gara contano come un solo affidamento.
  const tenders = new Map<string, Evidence[]>();
  for (const row of [flag.row, ...flag.peers]) {
    const id = row.tenderId ?? row.cig;
    tenders.set(id, [...(tenders.get(id) ?? []), row]);
  }
  const own = [...tenders.values()][0];
  const rows = [...tenders.values()]
    .map((lots) => ({
      lots,
      row: lots[0],
      day: when(lots[0]),
      value: lots.every((lot) => value(lot))
        ? lots.reduce((sum, lot) => sum + Math.round(value(lot)! * 100), 0) /
          100
        : null,
    }))
    .sort(
      (a, b) =>
        (a.day ?? "").localeCompare(b.day ?? "") ||
        a.row.cig.localeCompare(b.row.cig),
    );
  const total = rows.every((row) => row.value != null)
    ? rows.reduce((sum, row) => sum + Math.round(row.value! * 100), 0) / 100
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
      {rows.map(({ row, lots, day, value }) => (
        <li key={row.cig}>
          <time dateTime={day ?? undefined}>{formatDate(day, "short")}</time>
          {lots === own ? (
            <strong aria-current="true">Questo contratto</strong>
          ) : (
            <Link
              href={"/contratti/" + row.id}
              state={{ contractsSearch: window.history.state?.contractsSearch }}
            >
              {name(row)}
              {lots.length > 1 && ` · ${lots.length} lotti`}
            </Link>
          )}
          <span>
            {value != null ? formatEuro(value) : "Valore non disponibile"}
          </span>
        </li>
      ))}
      {total != null && flag.code !== "importi" && (
        <li className="signal-sum">
          <span>
            {flag.code === "ravvicinati"
              ? "Valore dei lotti, insieme"
              : "Aggiudicazioni, insieme"}
          </span>
          <strong>{formatEuro(total)}</strong>
        </li>
      )}
    </ol>
  );
}

function Facts(props: {
  flag: Flag;
  journeys: Journeys;
  refs: ContractReferences;
}) {
  const { code, row, peers } = props.flag;
  if (peers.length) return <Peers {...props} />;
  if (code === "fonti")
    return [...(row.issues ?? []), revocation(row)].map(
      (note) => note && <p key={note}>{note}</p>,
    );
  if (code === "modifiche")
    return (
      <ul className="signal-peers">
        {row.changes?.map((change) => (
          <li key={change.source + change.date + change.label}>
            <time dateTime={change.date ?? undefined}>
              {formatDate(change.date, "short")}
            </time>
            {change.url ? (
              <a
                href={
                  change.url.startsWith("/")
                    ? withPublicBasePath(change.url as `/${string}`)
                    : change.url
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                {change.label}
              </a>
            ) : (
              <span>{change.label}</span>
            )}
          </li>
        ))}
      </ul>
    );
  if (code === "limite")
    return (
      <p>
        La gara vale {formatEuro(row.total!)}. Il limite per{" "}
        {row.type === "Lavori" ? "i lavori" : "servizi e forniture"} è{" "}
        {formatEuro(directLimit(row))}.
      </p>
    );
  if (code === "termine")
    return (
      <p>
        Pubblicazione {formatDate(row.day)}, termine {formatDate(row.deadline)}.
      </p>
    );
  if (code === "avvio")
    return (
      <p>
        Avvio o consegna {formatDate(row.started)}, firma{" "}
        {formatDate(row.signed)}.
      </p>
    );
  return <p>{guide[code].meaning}</p>;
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
            <Facts flag={flag} journeys={journeys} refs={refs} />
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
