import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight, ChevronDown, ExternalLink } from "lucide-react";
import type { PnrrViewProject } from "@/data/lameziaPnrr";
import { withPublicBasePath } from "@/lib/publicBasePath";
import {
  pnrrByMission,
  summarisePnrr,
  type ProjectSpending,
  type PnrrSpending,
} from "@/lib/pnrrSpending";

const euro = new Intl.NumberFormat("it-IT", {
  style: "currency",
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
}: {
  projects: PnrrViewProject[];
  index: PnrrSpending;
  mission: string;
  onMission: (value: string) => void;
  acquired: string | null;
  registerDate?: string;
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
  return (
    <section
      aria-labelledby="pnrr-summary"
      className="pnrr-overview"
      data-tour="pnrr-stats"
    >
      <div>
        <h2 id="pnrr-summary">Importi nelle {totals.count} schede comunali</h2>
        <p className="pnrr-total">{money(totals.amount)}</p>
        <p>
          {totals.known} schede con importo su {totals.count}
          {acquired && <> · Acquisite il {day(acquired)}</>}
        </p>
        {registerDate ? (
          <div className="pnrr-account">
            <h3>Aggiudicazioni collegate per CUP</h3>
            <strong>{money(totals.awards.amount)}</strong>
            <p>
              Importi per {totals.awards.known} CIG su {totals.cigs}
              {" · "}
              {totals.linked} progetti collegati su {totals.count}
            </p>
            {totals.cigs > 0 && (
              <p>
                Atti di liquidazione per {totals.withLiquidation} CIG su{" "}
                {totals.cigs} nel registro del {day(registerDate)}.
              </p>
            )}
          </div>
        ) : (
          <p className="pnrr-account">
            Registro dei contratti non disponibile in questa vista.
          </p>
        )}
        <p className="pnrr-reading">
          Gli importi delle schede e delle aggiudicazioni non si sommano. Gli
          atti di liquidazione disponibili non permettono di ricostruire il
          totale pagato.
        </p>
      </div>
      <div
        className="pnrr-missions"
        role="group"
        aria-labelledby="pnrr-missions"
      >
        <h2 id="pnrr-missions">Filtra per missione</h2>
        <div
          className="pnrr-measure"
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
        {groups.map((group) => {
          const selected = mission === group.mission;
          const value =
            measure === "awards" ? group.awards.amount : group[measure];
          const share =
            value != null && base != null && base > 0 ? value / base : null;
          return (
            <button
              type="button"
              className="pnrr-mission-row"
              key={group.mission}
              aria-pressed={selected}
              onClick={() => onMission(selected ? "all" : group.mission)}
            >
              <span>{group.mission.replace(" - ", " · ")}</span>
              <strong>
                {measure === "count" ? group.count : money(value)}
              </strong>
              <span className="pnrr-track" aria-hidden="true">
                {share != null && (
                  <span
                    style={{
                      width: Math.min(100, Math.max(0, share * 100)) + "%",
                    }}
                  />
                )}
              </span>
              <span className="pnrr-share">
                {share != null && (
                  <>
                    {percent.format(share)}
                    {" · "}
                  </>
                )}
                {measure === "awards"
                  ? group.awards.known +
                    " di " +
                    group.cigs +
                    " CIG con importo"
                  : measure === "count"
                    ? "su " + totals.count + " progetti"
                    : group.known +
                      " di " +
                      group.count +
                      " schede con importo"}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

type Acts = ProjectSpending["acts"];
function Liquidations({
  acts,
  linkProject,
}: {
  acts: Acts;
  linkProject?: boolean;
}) {
  return (
    <div className="pnrr-acts">
      <p>
        Selezione di atti con importo IVA inclusa. Le date indicano la
        registrazione o la pubblicazione. Gli atti non provano il pagamento.
      </p>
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
              <a href={act.url} target="_blank" rel="noopener noreferrer">
                {act.source} <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
            <strong>{money(act.amount)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PnrrActExplorer({ acts }: { acts: Acts }) {
  if (!acts.length) return null;
  return (
    <details className="pnrr-info">
      <summary>
        {acts.length === 1
          ? "Importo liquidato in un atto"
          : "Importi liquidati in " + acts.length + " atti"}{" "}
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <Liquidations acts={acts} linkProject />
    </details>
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
        <h4 id={"pnrr-ledger-" + project.id}>Contratti e spese del progetto</h4>
        {project.cup && (
          <Link href={"/contratti?q=" + encodeURIComponent(project.cup)}>
            Cerca il CUP nei contratti{" "}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
      {acts.length > 0 && <Liquidations acts={acts} />}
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
            Importi di aggiudicazione disponibili per {awards.known} CIG su{" "}
            {contracts.length}. Gli importi si riferiscono ai singoli contratti
            e non misurano il totale pagato.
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
