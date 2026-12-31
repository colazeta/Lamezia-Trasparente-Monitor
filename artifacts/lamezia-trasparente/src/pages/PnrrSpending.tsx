import { Skeleton } from "@/components/ui/skeleton";
import { ActExport } from "./PnrrExport";
import { useMemo, useState, type CSSProperties } from "react";
import { Link } from "wouter";
import { ArrowUpRight, ChevronDown, ExternalLink } from "lucide-react";
import { SourceLink } from "@/components/civic/SourceLink";
import { PaymentSummary } from "./PnrrPayments";
import type { PaymentRecord } from "@/lib/pnrrPayments";
import type { PnrrViewProject } from "@/data/lameziaPnrr";
import { withPublicBasePath } from "@/lib/publicBasePath";
import {
  pnrrByMission,
  summarisePnrr,
  type ProjectSpending,
  type PnrrSpending,
} from "@/lib/pnrrSpending";
import { PartTitle } from "./pnrrPart";

const euro = new Intl.NumberFormat("it-IT", {
  style: "currency", useGrouping: "always",
  currency: "EUR",
});
const percent = new Intl.NumberFormat("it-IT", {
  style: "percent",
  maximumFractionDigits: 1,
});
const date = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Rome",
});
function day(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? "Data non disponibile"
    : date.format(parsed);
}
function money(value?: number | null) {
  return value == null ? "Non disponibile" : euro.format(value);
}
const measures = {
  amount: "Importi",
  count: "Progetti",
  awards: "Aggiudicazioni",
};

export function PnrrOverview({
  projects,
  index,
  mission,
  onMission,
  acquired,
  registerDate,
  registerPending = false,
  payments,
  onPayment,
  authorityFilter,
}: {
  projects: PnrrViewProject[];
  index: PnrrSpending;
  mission: string;
  onMission: (value: string) => void;
  acquired: string | null;
  registerDate?: string;
  /** Il registro sta arrivando: né un importo né la sua assenza. */
  registerPending?: boolean;
  authorityFilter?: string;
  payments?: Map<string, PaymentRecord>;
  onPayment?: (value: string) => void;
}) {
  const [measure, setMeasure] = useState<keyof typeof measures>("amount");
  const totals = useMemo(
    () => summarisePnrr(projects, index),
    [projects, index],
  );
  const groups = useMemo(
    () => pnrrByMission(projects, index),
    [projects, index],
  );
  const base = measure === "awards" ? totals.awards.amount : totals[measure];
  const getValue = (group: (typeof groups)[number]) =>
    measure === "awards" ? group.awards.amount : group[measure];
  const legend: Record<string, string> = {
    M1: "Digitale e innovazione",
    M2: "Transizione ecologica",
    M4: "Istruzione e ricerca",
    M5: "Inclusione e coesione",
  };
  let offset = 0;
  const slices = groups.map((group, i) => {
    const amount = getValue(group);
    const share =
      amount != null && base != null && base > 0 ? amount / base : null;
    const code = group.mission.split(" ")[0];
    const short = legend[code] ?? group.mission;
    const start = offset;
    offset += share ?? 0;
    const tone =
      ({ M1: 4, M2: 3, M4: 2, M5: 1 } as Record<string, number>)[code] ??
      (i % 5) + 1;
    return { group, amount, share, code, short, start, tone };
  });
  return (
    <section
      aria-labelledby="pnrr-summary"
      className="pnrr-overview"
      data-tour="pnrr-stats"
    >
      <div className="pnrr-missions">
        <h2 id="pnrr-summary" className="sr-only">
          Importi nelle {totals.count} schede comunali
        </h2>
        <div className="funds-top">
          <h3>Progetti per missione</h3>
          <div
            className="pnrr-measure civic-switch"
            role="group"
            aria-label="Valore dei grafici per missione"
          >
            {(Object.keys(measures) as (keyof typeof measures)[]).map((key) => (
              <button
                type="button"
                key={key}
                aria-pressed={measure === key}
                disabled={key === "awards" && !totals.awards.known}
                onClick={() => setMeasure(key)}
              >
                {measures[key]}
              </button>
            ))}
          </div>
        </div>
        <div className="funds-ring-grid">
          <div className="funds-ring" aria-hidden="true">
            <svg
              viewBox="0 0 120 120"
              fill="none"
              strokeWidth="13"
              focusable="false"
            >
              <circle cx="60" cy="60" r="51" stroke="hsl(var(--muted))" />
              {slices.map(
                ({ group, share, start, tone }) =>
                  share != null &&
                  share > 0 && (
                    <circle
                      key={group.mission}
                      cx="60"
                      cy="60"
                      r="51"
                      pathLength="100"
                      stroke={"hsl(var(--chart-" + tone + "))"}
                      strokeDasharray={
                        Math.max(share * 100 - 0.3, share * 95) + " 100"
                      }
                      strokeDashoffset={-100 * start}
                      transform="rotate(-90 60 60)"
                      opacity={
                        mission === "all" ||
                        mission === group.mission ||
                        !groups.some((g) => g.mission === mission)
                          ? 1
                          : 0.28
                      }
                    />
                  ),
              )}
            </svg>
            <div>
              <strong>{totals.count}</strong>progetti
            </div>
          </div>
          <div
            className="funds-legend"
            role="group"
            aria-label="Filtra per missione"
          >
            {slices.map(({ group, amount, code, short, share, tone }) => {
              const selected = mission === group.mission;
              return (
                <button
                  type="button"
                  key={group.mission}
                  aria-pressed={selected}
                  title={group.mission}
                  className="funds-slice"
                  style={
                    { "--tone": "var(--chart-" + tone + ")" } as CSSProperties
                  }
                  onClick={() => onMission(selected ? "all" : group.mission)}
                >
                  <span>
                    <b>{code}</b> {short}
                  </span>
                  <strong>
                    {measure === "count" ? group.count : money(amount)}
                  </strong>
                  <span className="funds-share">
                    {share != null ? percent.format(share) : "—"}
                  </span>
                  <span className="sr-only">
                    {measure === "awards"
                      ? group.awards.known +
                        " di " +
                        group.cigs +
                        " CIG con importo"
                      : group.known +
                        " di " +
                        group.count +
                        " schede con importo"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <dl className="funds-ledger">
          <div>
            <dt>Importi delle schede</dt>
            <dd>{money(totals.amount)}</dd>
            <dt>
              {totals.known} su {totals.count} con importo
              {acquired && (
                <span className="sr-only"> · Edizione {day(acquired)}</span>
              )}
            </dt>
          </div>
          <div>
            <dt>Aggiudicazioni</dt>
            <dd>
              {registerDate ? (
                money(totals.awards.amount)
              ) : registerPending ? (
                <Skeleton aria-hidden="true" className="h-[1em] w-40 max-w-full" />
              ) : (
                "Dato assente"
              )}
            </dd>
            <dt>
              {registerDate ? (
                <>
                  {totals.awards.known} su {totals.cigs} CIG · {totals.linked}{" "}
                  progetti
                  <span className="sr-only">
                    {" "}
                    · Registro del {day(registerDate)}
                  </span>
                </>
              ) : registerPending ? (
                "Lettura del registro…"
              ) : (
                "Registro non disponibile"
              )}
            </dt>
          </div>
        </dl>
      </div>
      {payments && onPayment && (
        <PaymentSummary
          key={authorityFilter}
          regional={authorityFilter === "regione"}
          projects={projects}
          index={payments}
          onSelect={onPayment}
        />
      )}
    </section>
  );
}

type Acts = ProjectSpending["acts"];
function Liquidations({
  acts,
  linkProject,
  hideNote,
}: {
  acts: Acts;
  hideNote?: boolean;
  linkProject?: boolean;
}) {
  return (
    <div className="pnrr-acts">
      {!hideNote && (
        <p>
          IVA inclusa ove dovuta · Data di registrazione o pubblicazione. Gli
          atti non provano il pagamento.
        </p>
      )}
      <ul>
        {acts.map((act) => (
          <li key={act.url}>
            <time dateTime={act.date}>{day(act.date)}</time>
            <div>
              {linkProject && (
                <Link href={"/pnrr/" + act.cup}>
                  {act.title} <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              )}
              <p>{act.scope}</p>
              <SourceLink href={act.url} target="_blank" rel="noopener noreferrer">
                {act.source} <ExternalLink size={14} aria-hidden="true" />
              </SourceLink>
            </div>
            <strong>{money(act.amount)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PnrrActExplorer({
  acts: rows,
  years,
  year,
  onYear,
}: {
  acts: Acts;
  years: string[];
  year: string;
  onYear: (value: string) => void;
}) {
  return (
    <section aria-label="Atti di liquidazione">
      <div className="funds-top">
        <h3>
          {rows.length === 1
            ? "Un atto di liquidazione"
            : rows.length + " atti di liquidazione"}
        </h3>
        <div className="funds-switch civic-switch" role="group" aria-label="Anno dell’atto">
          {["all", ...years].map((y) => (
            <button
              type="button"
              key={y}
              aria-pressed={y === year}
              onClick={() => onYear(y)}
            >
              {y === "all" ? "Tutti gli anni" : y}
            </button>
          ))}
        </div>
        {!!rows.length && <ActExport acts={rows} />}
      </div>
      {rows.length ? (
        <Liquidations acts={rows} linkProject />
      ) : (
        <p className="py-5" role="note">
          Nessun atto con importo verificato per questa selezione.
        </p>
      )}
    </section>
  );
}

export function PnrrContracts({
  spending,
  project,
}: {
  spending: ProjectSpending;
  project: PnrrViewProject;
}) {
  const { status, contracts, acts, awards } = spending;
  return (
    <section
      className="pnrr-ledger"
      aria-labelledby={"pnrr-ledger-" + project.id}
    >
      <div className="pnrr-ledger-title">
        <PartTitle id={"pnrr-ledger-" + project.id}>Contratti e spese del progetto</PartTitle>
        {project.cup && (
          <Link href={"/contratti?q=" + encodeURIComponent(project.cup)}>
            Cerca il CUP nei contratti{" "}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
      {acts.length > 0 && <Liquidations acts={acts.slice(0, 2)} />}
      {acts.length > 2 && (
        <details className="funds-extras">
          <summary>
            Altre liquidazioni ({acts.length - 2}){" "}
            <ChevronDown size={16} aria-hidden />
          </summary>
          <Liquidations acts={acts.slice(2)} hideNote />
        </details>
      )}
      {!contracts.length ? (
        <p>
          {status === "unavailable"
            ? "Registro dei contratti non disponibile in questa vista."
            : status === "unmatched"
              ? "Il CUP manca o non identifica una sola scheda. Collegamento sospeso."
              : "Nessun CIG associato a questo CUP nel registro consultato. Possono esistere altri affidamenti."}
        </p>
      ) : (
        <>
          <p>
            Aggiudicazioni di {awards.known} CIG su {contracts.length}. Riguardano i
            singoli contratti, non il totale pagato.
          </p>
          <ul className="pnrr-contracts">
            {contracts.map((item) => (
              <li key={item.cig}>
                <div>
                  <span>
                    {[
                      item.type,
                      "CIG " + item.cig,
                      item.cpv && "CPV " + item.cpv,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  <Link href={"/contratti/" + item.id}>
                    {item.title} <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
                <div className="pnrr-money">
                  <span>Aggiudicazione</span>
                  <strong>{money(item.awardAmount)}</strong>
                </div>
                {!!item.events.length && (
                  <details>
                    <summary>
                      {item.events.some((event) =>
                        event.kinds.includes("payment"),
                      )
                        ? "Passaggi di spesa"
                        : "Liquidazioni citate"}{" "}
                      ({item.events.length}){" "}
                      <ChevronDown size={16} aria-hidden="true" />
                    </summary>
                    {item.events.map((event, i) => {
                      const url = event.url?.startsWith("/data/")
                        ? withPublicBasePath(event.url as `/${string}`)
                        : event.url?.startsWith("https://")
                          ? event.url
                          : null;
                      return (
                        <div key={i} className="pnrr-expense-event">
                          {event.date && (
                            <time dateTime={event.date}>{day(event.date)}</time>
                          )}
                          <div>
                            <p>
                              {event.dateLabel && <>{event.dateLabel} · </>}
                              {event.label ||
                                (event.kinds.includes("payment")
                                  ? "Pagamento"
                                  : "Liquidazione")}
                            </p>
                            {url ? (
                              <a
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {event.source}{" "}
                                <ExternalLink size={14} aria-hidden="true" />
                              </a>
                            ) : (
                              <span>{event.source}</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </details>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
