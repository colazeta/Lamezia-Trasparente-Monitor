import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowDown, ChevronDown, TriangleAlert, X } from "lucide-react";
import { routes, routeShares, type Route } from "@/lib/contractRoute";
import type { ContractReferences } from "@/lib/contractIndex";
import type { Journeys } from "@/lib/contractJourney";
import { supplierLine } from "@/lib/contractSuppliers";
import type { Evidence } from "./contractChecks";
import {
  aboveLimit,
  limitSteps,
  reasons,
  type LimitItem,
  type Reason,
} from "./contractLimits";
import { formatEuro } from "./contractValues";
import "./contractRoutes.css";

type Props = {
  contracts: { id: number; cig?: string | null }[];
  refs: ContractReferences;
  journeys: Journeys;
  rows: Evidence[];
  title: (id: number) => string | undefined;
  selected: string;
  onSelect: (route: Route | "all") => void;
  onJump: () => void;
  arrived?: { current: boolean };
};

const short = (value: number) =>
  value < 1000000
    ? formatEuro(Math.round(value))
    : (value / 1000000).toLocaleString("it-IT", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }) + " mln €";
const percent = (share: number) => {
  const value = Math.round(share * 100);
  return value === 0 && share > 0 ? "<1%" : value + "%";
};
const people = (n: number) => (n === 1 ? "contratto" : "contratti");

export function ContractRoutes({
  contracts,
  refs,
  journeys,
  rows: evidence,
  title,
  selected,
  onSelect,
  onJump,
  arrived,
}: Props) {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!arrived?.current) return;
    arrived.current = false;
    section.current?.scrollIntoView?.({ block: "start" });
  }, [arrived]);
  const shares = routeShares(contracts, refs, journeys);
  const visible = new Set(contracts.map(({ id }) => id));
  const rows = evidence.map((row) => ({
    ...row,
    title: title(row.id) ?? row.title,
  }));
  const supplier = (cig: string) => supplierLine(refs[cig]);
  // L'elenco vuoto ha già il suo messaggio.
  if (!contracts.length) return null;
  if (!shares.count)
    return (
      <p className="py-5" role="status">
        Nessun contratto con modalità nota in questa selezione.
      </p>
    );
  const direct = shares.groups.find(({ key }) => key === "diretto");
  const active = shares.groups.find(({ key }) => key === selected);
  return (
    <section className="routes" ref={section} aria-labelledby="routes-title">
      <h2 id="routes-title" className="sr-only">
        Con o senza gara
      </h2>
      <div className="routes-block">
        <h3>
          {direct
            ? `${direct.count} ${people(direct.count)} su ${shares.count} senza gara`
            : "Nessun affidamento diretto in questa selezione"}
        </h3>
        {direct && shares.value > 0 && (
          <p>
            Il Comune ha scelto direttamente l’impresa.
            {direct.count < shares.count &&
              ` Sul valore totale sono ${direct.valueShare < 0.005 ? "meno di 1" : Math.round(direct.valueShare * 100)} € ogni 100.`}
          </p>
        )}
        <div className="routes-bars">
          {(
            [
              ["Contratti", String(shares.count), "countShare"],
              ["Valore", short(shares.value), "valueShare"],
            ] as const
          ).map(
            ([name, total, share]) =>
              (share === "countShare" || shares.value > 0) && (
                <div key={name}>
                  <span>
                    {name} <small>{total}</small>
                  </span>
                  <div
                    className="routes-bar"
                    role="img"
                    aria-label={
                      name +
                      ": " +
                      shares.groups
                        .map(
                          (group) =>
                            routes[group.key].label +
                            " " +
                            percent(group[share]),
                        )
                        .join(", ")
                    }
                  >
                    {shares.groups.map(
                      (group) =>
                        group[share] > 0 && (
                          <i
                            key={group.key}
                            data-route={group.key}
                            data-dim={!!active && active.key !== group.key}
                            style={{ flexGrow: group[share] }}
                            title={
                              routes[group.key].label +
                              " · " +
                              percent(group[share])
                            }
                          >
                            {group[share] >= 0.1 && percent(group[share])}
                          </i>
                        ),
                    )}
                  </div>
                </div>
              ),
          )}
        </div>
        <div role="group" aria-label="Filtra per modalità" className="routes-list">
          {shares.groups.map(({ key, count, value }) => (
            <button
              key={key}
              type="button"
              aria-pressed={selected === key}
              onClick={() => onSelect(selected === key ? "all" : key)}
            >
              <i data-route={key} aria-hidden="true" />
              <strong>{routes[key].label}</strong>
              <span>{routes[key].text}</span>
              <b>
                {count} <span className="sr-only">{people(count)}, </span>
              </b>
              <small>{value > 0 && short(value)}</small>
            </button>
          ))}
        </div>
        {active && (
          <button type="button" className="routes-jump" onClick={onJump}>
            Vai all’elenco: {active.count} {people(active.count)}
            <ArrowDown size={17} aria-hidden="true" />
          </button>
        )}
      </div>
      <LimitChart
        steps={limitSteps(rows, visible)}
        supplier={supplier}
      />
      <Above items={aboveLimit(rows, visible)} supplier={supplier} />
      <details className="routes-method">
        <summary>
          Come leggere questi dati <ChevronDown size={18} aria-hidden="true" />
        </summary>
        <p>
          Il valore è quello del lotto a base di gara nei dati ANAC: IVA esclusa,
          opzioni comprese quando sono indicate. Non è una spesa pagata. I
          contratti annullati non contano
          {shares.missing > 0 &&
            (shares.missing === 1
              ? ". Un contratto non ha un valore noto"
              : `. ${shares.missing} contratti non hanno un valore noto`)}
          .
        </p>
        <p>
          Il limite è quello dell’
          <a href="https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:decreto.legislativo:2023-03-31;36">
            art. 50 del D.Lgs. 36/2023
          </a>
          , in vigore dal 1° luglio 2023. Oltre il limite, e fino alle soglie
          europee, la norma prevede di consultare almeno cinque imprese, dieci
          per i lavori da un milione di euro in su. Sopra le soglie europee
          servono di norma procedure con bando.
        </p>
        <p>
          Il grafico conta gli affidamenti diretti ordinari pubblicati dal 1°
          luglio 2023, sul valore complessivo di gara. Una gara con più lotti
          conta una volta. Restano fuori accordi quadro, settori speciali e
          contratti esclusi dal Codice.
        </p>
        <p>
          Il registro è parziale: raccoglie i contratti trovati nell’Albo e in
          ANAC. Le quote descrivono questi contratti, non tutta la spesa del
          Comune.
        </p>
      </details>
    </section>
  );
}

function LimitChart({
  steps,
  supplier,
}: {
  steps: LimitItem[][];
  supplier: (cig: string) => string | null;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const total = steps.flat().length;
  // Con pochi affidamenti la forma non dice nulla: basta l'elenco.
  if (total < 5) return null;
  const last = steps[9].length;
  const peak = Math.max(...steps.map((step) => step.length));
  const range = (i: number) => {
    const part = (limit: number) =>
      `da ${formatEuro((limit * i) / 10)} a meno di ${formatEuro((limit * (i + 1)) / 10)}`;
    return { base: part(140000), works: part(150000) };
  };
  const shown = open === null ? [] : steps[open];
  return (
    <div className="routes-block">
      <h3>
        {last
          ? `${last} ${last === 1 ? "affidamento diretto si ferma" : "affidamenti diretti si fermano"} poco sotto il limite`
          : "Nessun affidamento diretto poco sotto il limite"}
      </h3>
      <p>
        {last > 0 &&
          steps[8].length > 0 &&
          `Nella fascia precedente ${steps[8].length === 1 ? "è 1" : "sono " + steps[8].length}. `}
        Restare sotto il limite è ammesso e da solo non prova nulla.
      </p>
      <div
        className="routes-plot"
        role="group"
        aria-label="Affidamenti diretti per distanza dal limite"
      >
        {steps.map((step, i) => (
          <button
            key={i}
            type="button"
            disabled={!step.length}
            aria-pressed={open === i}
            aria-label={`${range(i).base}, per i lavori ${range(i).works}: ${step.length}`}
            title={range(i).base}
            onClick={() => setOpen(open === i ? null : i)}
          >
            <span>{step.length}</span>
            <i style={{ height: `${(step.length / peak) * 100}%` }} />
          </button>
        ))}
      </div>
      <div className="routes-axis" aria-hidden="true">
        <span>0 €</span>
        <span>metà</span>
        <strong>limite</strong>
      </div>
      <p className="routes-limit">
        Limite per affidare senza gara: 140.000 € per servizi e forniture,
        150.000 € per i lavori.
      </p>
      {open === null && (
        <p className="routes-limit">
          Seleziona una colonna per vedere i contratti.
        </p>
      )}
      {open !== null && shown.length > 0 && (
        <div className="routes-open">
          <div>
            <h4 role="status">
              Da {range(open).base.slice(3)}
              <small>Lavori: {range(open).works}</small>
            </h4>
            <button
              type="button"
              aria-label="Chiudi elenco"
              onClick={() => setOpen(null)}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <Rows
            key={open}
            items={shown}
            supplier={supplier}
            note={(row) =>
              open >= 7 && formatEuro(row.limit - row.total) + " sotto il limite"
            }
          />
        </div>
      )}
    </div>
  );
}

function Above({
  items,
  supplier,
}: {
  items: ReturnType<typeof aboveLimit>;
  supplier: (cig: string) => string | null;
}) {
  if (!items.length) return null;
  const unexplained = items.filter((row) => !row.reason);
  const explained = items.filter((row) => row.reason);
  return (
    <div className="routes-block">
      <h3>
        {items.length === 1
          ? "1 affidamento supera il limite senza una nuova gara"
          : `${items.length} affidamenti superano il limite senza una nuova gara`}
      </h3>
      <p>
        {unexplained.length
          ? `${items.length === 1 ? "I" : `Per ${unexplained.length} di questi i`} dati non indicano il motivo: può esserci una deroga o un errore di registrazione.`
          : "Per tutti i dati ANAC indicano il motivo."}
      </p>
      {unexplained.length > 0 && (
        <div className="routes-check">
          <h4>
            <TriangleAlert size={18} aria-hidden="true" /> Da verificare
          </h4>
          <Rows
            items={unexplained}
            supplier={supplier}
            note={(row) =>
              `${(row.total / row.limit).toLocaleString("it-IT", { maximumFractionDigits: 1 })} volte il limite`
            }
          />
        </div>
      )}
      {explained.length > 0 && (
        <details className="routes-explained">
          <summary>
            {explained.length} con un motivo nei dati{" "}
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          {(Object.keys(reasons) as Reason[]).map((key) => {
            const group = explained.filter((row) => row.reason === key);
            return (
              group.length > 0 && (
                <div key={key}>
                  <h4>
                    {reasons[key]} · {group.length}
                  </h4>
                  <Rows items={group} supplier={supplier} />
                </div>
              )
            );
          })}
        </details>
      )}
    </div>
  );
}

function Rows<T extends LimitItem>({
  items,
  supplier,
  note,
}: {
  items: T[];
  supplier: (cig: string) => string | null;
  note?: (row: T) => string | false;
}) {
  const [all, showAll] = useState(false);
  const limit = 8;
  const rows = all || items.length <= limit + 2 ? items : items.slice(0, limit);
  return (
    <>
      <ul className="routes-rows">
        {rows.map((row) => {
          const company = supplier(row.cig);
          const text = note?.(row);
          return (
            <li key={row.cig}>
              <Link
                href={"/contratti/" + row.id}
                state={{ contractsSearch: window.location.search }}
              >
                {row.title}
              </Link>
              <strong>{formatEuro(row.total)}</strong>
              {(company || row.lots > 1) && (
                <span>
                  {[company, row.lots > 1 && `Gara con ${row.lots} lotti`]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              )}
              {text && <small>{text}</small>}
            </li>
          );
        })}
      </ul>
      {rows.length < items.length && (
        <button
          type="button"
          className="routes-more"
          onClick={() => showAll(true)}
        >
          Mostra altri {items.length - rows.length}
        </button>
      )}
    </>
  );
}
