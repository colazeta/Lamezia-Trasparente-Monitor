import {
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import {
  SpendingPicture,
  TownHallScene,
  WorksScene,
} from "@/components/home/HomeScenes";
import { canAnimate, usePaused } from "@/components/home/motion/clock";
import { contractIdForCig } from "@/lib/canonicalContractsDataset";
import { spendingLabels, type SpendingKey } from "@/lib/contractSpending";
import {
  amountOf,
  anacReadUntil,
  exactEuro,
  findItem,
  inRow,
  items,
  outsideRow,
  OUTSIDE_ROWS,
  planUpdatedAt,
  shortEuro,
  STAGES,
  sum,
  YEAR_ROWS,
  type Item,
  type Stage,
  type View,
} from "@/lib/programmazione";
import { isClosedAlboAct } from "@/lib/scadenze";
import historicalPurchases from "../../../../data/curated/programmazione/acquisti-2024-2026-originale.json";
import "./programmazione.css";

const variationUrl =
  "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/296233";
function VariationLink({ children }: { children: string }) {
  return isClosedAlboAct(variationUrl)
    ? <Link href="/delibere/albo-2026-4227">{children} · scheda storica</Link>
    : <a href={variationUrl}>{children}</a>;
}

const purchasesUrl =
  "https://trasparenza.tinnvision.cloud/traspamm/documenti/00301390795/2026/987/DOC_2026_987_Piano_degli_acquisti2026_2028.pdf";
const anacUrl = "https://dati.anticorruzione.it/opendata";

const views: { key: View; label: string; one: string; many: string }[] = [
  { key: "lavori", label: "Lavori", one: "lavoro", many: "lavori" },
  { key: "acquisti", label: "Acquisti", one: "acquisto", many: "acquisti" },
  { key: "fuori", label: "Fuori programma", one: "voce", many: "voci" },
];
const viewOf = (key: View) => views.find((view) => view.key === key)!;
const counted = (key: View, n: number) =>
  `${n} ${n === 1 ? viewOf(key).one : viewOf(key).many}`;

const kinds = {
  lavori: "Lavori",
  servizi: "Servizi",
  forniture: "Forniture",
} as const;
const shortNames: Record<string, string> = {
  L201900027: "Cimiteri",
  L201900008: "Savutano",
  L202200001: "Mobilità",
  L202100011: "San Teodoro",
  L202000001: "Panoramica",
  S202600001: "Mensa",
  F202600003: "Elettricità",
  S202600005: "Città culturale",
  S202600006: "Welfare",
  S202600007: "Inclusione",
  BBC3298D5D: "Energia",
};

const longDate = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long",
  timeZone: "UTC",
});
const shortDate = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "medium",
  timeZone: "UTC",
});
const day = (value: string, format = shortDate) =>
  format.format(new Date(value + "T00:00:00Z"));

type Only =
  | "contratti"
  | "pnrr"
  | "nuovi"
  | "comprato"
  | "eseguito"
  | null;
interface Filters {
  row: number | null;
  field: SpendingKey | null;
  stage: Stage | null;
  only: Only;
  open: boolean;
}
const noFilters: Filters = {
  row: null,
  field: null,
  stage: null,
  only: null,
  open: false,
};

function passes(
  item: Item,
  { row, field, stage, only }: Filters,
  skip?: "field",
) {
  if (row !== null && !inRow(item, row)) return false;
  if (skip !== "field" && field && item.field !== field) return false;
  if (stage && item.stage !== stage) return false;
  switch (only) {
    case "contratti":
      return item.contracts.length > 0;
    case "pnrr":
      return Boolean(item.pnrrCup);
    case "nuovi":
      return Boolean(item.isNew);
    case "comprato":
      return item.kind !== "lavori";
    case "eseguito":
      return item.kind === "lavori";
    default:
      return true;
  }
}

function Total({ value, label = "Totale" }: { value: number; label?: string }) {
  return (
    <p className="pr-total">
      {label} <strong>{shortEuro(value)}</strong>
    </p>
  );
}

function Heading({
  id,
  total,
  children,
}: {
  id: string;
  total: number;
  children: ReactNode;
}) {
  return (
    <div className="pr-heading">
      <h2 id={id}>{children}</h2>
      <Total value={total} />
    </div>
  );
}

/** Una finestra: spenta nel programma, più chiara quando il lavoro avanza. */
function Light({ stage }: { stage: Stage | "assente" }) {
  return <span className="pr-light" data-stage={stage} aria-hidden="true" />;
}

const openings: Record<View, { lead: string; figure: string; text: string }> = {
  lavori: {
    lead: "Nel 2026 due opere valgono",
    figure: "80\u00a0milioni su\u00a096",
    text: "I cimiteri in concessione, con capitale privato, e Savutano.",
  },
  acquisti: {
    lead: "Mensa ed elettricità valgono",
    figure: "8,3\u00a0milioni su\u00a027,7",
    text: "Refezione scolastica ed energia elettrica, fino al 2028.",
  },
  fuori: {
    lead: "Nel 2026 non sono stati collegati",
    figure: "5,2\u00a0milioni",
    text: "Gare e affidamenti senza una voce collegata nei programmi letti. Valore dei lotti, non spesa pagata.",
  },
};

function Wall({
  view,
  active,
  onPick,
}: {
  view: View;
  active: number | null;
  onPick: (row: number) => void;
}) {
  const list = items[view];
  const names = view === "fuori" ? OUTSIDE_ROWS : YEAR_ROWS;
  const rows = names
    .map((name, row) => {
      const bricks = list
        .filter((item) => inRow(item, row))
        .sort((a, b) => amountOf(b, row) - amountOf(a, row));
      return { name, row, bricks, total: sum(bricks, row) };
    })
    .filter((row) => row.bricks.length > 0);
  const widest = Math.max(...rows.map((row) => row.total));
  const { lead, figure, text } = openings[view];
  return (
    <section className="pr-split" aria-labelledby="pr-muro">
      <div>
        <h2 id="pr-muro">
          {lead} <em>{figure}</em>
        </h2>
        <p>{text}</p>
        <Total value={sum(list)} />
      </div>
      <div className="pr-wall">
        {rows.map(({ name, row, bricks, total }) => (
          <button
            key={name}
            type="button"
            aria-pressed={active === row}
            onClick={() => onPick(row)}
          >
            <span className="pr-row-name">
              <strong>{name}</strong>{" "}
              {view === "fuori" && row === 2
                ? counted("lavori", bricks.length)
                : counted(view, bricks.length)}
              <b>{shortEuro(total)}</b>
            </span>
            <span
              className="pr-bricks"
              aria-hidden="true"
              style={{ width: `${(total / widest) * 100}%` }}
            >
              {bricks.map((item) => {
                const share = amountOf(item, row) / widest;
                const label = share > 0.1 ? shortNames[item.id] : undefined;
                return (
                  <span
                    key={item.id}
                    data-private={item.privateCapital || undefined}
                    data-narrow={share <= 0.2 || undefined}
                    style={{ flexGrow: Math.max(1, amountOf(item, row) / 1e4) }}
                  >
                    {label && <i>{label}</i>}
                  </span>
                );
              })}
            </span>
          </button>
        ))}
        {view === "lavori" && (
          <p className="pr-key">
            <span aria-hidden="true" />
            Capitale privato
          </p>
        )}
      </div>
    </section>
  );
}

function Facade({
  active,
  onPick,
}: {
  active: Stage | null;
  onPick: (stage: Stage) => void;
}) {
  const list = items.lavori;
  const moving = list.filter((item) => item.stage > 0);
  const withoutCode = list.filter((item) => !item.cup).length;
  return (
    <section className="pr-split pr-split-facade" aria-labelledby="pr-stato">
      <div>
        <h2 id="pr-stato">
          {moving.length} lavori su {list.length} sono{" "}
          <em>già in movimento</em>
        </h2>
        <p>Hanno incarichi o gare ANAC con lo stesso codice di progetto.</p>
        <ul className="pr-stages">
          {([1, 2, 3] as const).map((stage) => {
            const some = moving.filter((item) => item.stage === stage);
            return (
              <li key={stage}>
                <button
                  type="button"
                  aria-pressed={active === stage}
                  onClick={() => onPick(stage)}
                >
                  <Light stage={stage} />
                  <span>
                    <strong>{STAGES[stage]}</strong>
                    {shortEuro(sum(some))}
                  </span>
                  <b>{some.length}</b>
                </button>
              </li>
            );
          })}
        </ul>
        <Total value={sum(moving)} label="Totale previsto" />
        <p className="pr-small">
          Altri {withoutCode} non riportano il codice: non si possono collegare.
        </p>
      </div>
      <div className="pr-facade" aria-hidden="true">
        <div>
          {[...list]
            .sort((a, b) => a.stage - b.stage)
            .map((item) => (
              <span
                key={item.id}
                className="pr-window"
                data-stage={item.stage}
                data-dim={
                  (active !== null && item.stage !== active) || undefined
                }
              />
            ))}
          <span className="pr-door" />
        </div>
      </div>
    </section>
  );
}

function Thresholds({ href }: { href: (id: string) => string }) {
  const list = items.fuori.filter((item) => outsideRow(item) === 0);
  return (
    <section aria-labelledby="pr-soglia">
      <Heading id="pr-soglia" total={sum(list)}>
        Due voci superano <em>la soglia</em>
      </Heading>
      <p className="pr-lead">
        Da 140.000&nbsp;€ per gli acquisti e 150.000&nbsp;€ per i lavori, la
        regola è inserirli nel programma.
      </p>
      <ul className="pr-cards">
        {list.map((item) => (
          <li key={item.id}>
            <Link href={href(item.id)}>
              <SpendingPicture label={spendingLabels[item.field]} />
              <span>
                {kinds[item.kind]} · {day(item.date!)}
                <strong>{exactEuro(item.total ?? 0)}</strong>
              </span>
              <h3>{item.title}</h3>
              <p>{item.note}</p>
              <span className="pr-more">
                Apri la scheda <ChevronRight size={17} aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Fields({
  list,
  row,
  active,
  onPick,
}: {
  list: readonly Item[];
  row: number | null;
  active: SpendingKey | null;
  onPick: (field: SpendingKey) => void;
}) {
  const groups = (Object.keys(spendingLabels) as SpendingKey[])
    .map((field) => {
      const some = list.filter((item) => item.field === field);
      return { field, count: some.length, total: sum(some, row) };
    })
    .filter((group) => group.count > 0)
    .sort((a, b) => b.total - a.total);
  return (
    <section aria-labelledby="pr-ambiti">
      <Heading id="pr-ambiti" total={sum(list, row)}>
        Dove vanno <em>i soldi</em>
      </Heading>
      <ul className="pr-fields">
        {groups.map(({ field, total }) => (
          <li key={field} data-dim={(active && active !== field) || undefined}>
            <button
              type="button"
              aria-pressed={active === field}
              onClick={() => onPick(field)}
            >
              <SpendingPicture label={spendingLabels[field]} />
              <strong>{shortEuro(total)}</strong>
              {spendingLabels[field]}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function marks(item: Item): { text: string; stage?: Stage }[] {
  if (item.view === "fuori") {
    const row = outsideRow(item);
    return [
      ...(row === 1 ? [] : [{ text: OUTSIDE_ROWS[row] }]),
      ...(/^Procedura (aperta|ristretta)$/.test(item.procedure ?? "")
        ? [{ text: "Gara" }]
        : []),
    ];
  }
  return [
    ...(item.isNew ? [{ text: "Nuovo" }] : []),
    ...(item.stage ? [{ text: STAGES[item.stage], stage: item.stage }] : []),
    ...(item.view === "acquisti" && item.contracts.length
      ? [{ text: "Con contratti", stage: 2 as Stage }]
      : []),
    ...(item.pnrrCup ? [{ text: "PNRR" }] : []),
  ];
}

function summary(item: Item) {
  const field = spendingLabels[item.field];
  if (item.view === "lavori") return `Avvio ${item.startYear} · ${field}`;
  if (item.view === "acquisti") return `${kinds[item.kind]} · ${field}`;
  return `${kinds[item.kind]} · ${day(item.date!)}`;
}

function List({
  view,
  filters,
  change,
  href,
  onOpen,
}: {
  view: View;
  filters: Filters;
  change: (next: Partial<Filters>) => void;
  href: (id: string) => string;
  onOpen: () => void;
}) {
  const { row } = filters;
  const names = view === "fuori" ? OUTSIDE_ROWS : YEAR_ROWS;
  const found = items[view]
    .filter((item) => passes(item, filters))
    .sort((a, b) => amountOf(b, row) - amountOf(a, row));
  const shown = filters.open ? found : found.slice(0, 8);
  const toggle = <K extends "row" | "stage" | "only" | "field">(
    key: K,
    value: Filters[K],
  ) => ({
    on: filters[key] === value,
    pick: () =>
      change({ [key]: filters[key] === value ? null : value, open: false }),
  });
  const chips = [
    ...(view === "fuori"
      ? [
          { text: "Comprato", ...toggle("only", "comprato") },
          { text: "Eseguito", ...toggle("only", "eseguito") },
        ]
      : []),
    ...names.slice(0, 3).map((text, i) => ({ text, ...toggle("row", i) })),
    ...(view === "fuori"
      ? []
      : [{ text: "Con contratti", ...toggle("only", "contratti") }]),
    ...(view === "lavori"
      ? [
          { text: "PNRR", ...toggle("only", "pnrr") },
          { text: "Novità di dicembre", ...toggle("only", "nuovi") },
        ]
      : []),
    ...(filters.stage
      ? [
          {
            text: STAGES[filters.stage] + " ×",
            ...toggle("stage", filters.stage),
          },
        ]
      : []),
    ...(filters.field
      ? [
          {
            text: spendingLabels[filters.field] + " ×",
            ...toggle("field", filters.field),
          },
        ]
      : []),
  ];
  return (
    <section aria-labelledby="pr-elenco">
      <div className="pr-heading">
        <h2 id="pr-elenco" aria-live="polite">
          {counted(view, found.length)}
        </h2>
        <Total
          value={sum(found, row)}
          label={
            row === null || view === "fuori" ? "Totale" : `Totale ${names[row]}`
          }
        />
      </div>
      <div className="pr-chips" role="group" aria-label="Filtra l’elenco">
        {chips.map(({ text, on, pick }) => (
          <button key={text} type="button" aria-pressed={on} onClick={pick}>
            {text}
          </button>
        ))}
      </div>
      {found.length === 0 && <p>Nessuna voce con questi filtri.</p>}
      <ul className="pr-list">
        {shown.map((item) => (
          <li key={item.id}>
            <Link href={href(item.id)} onClick={onOpen}>
              <SpendingPicture label={spendingLabels[item.field]} />
              <span className="pr-line">
                <span className="pr-title">
                  {summary(item)}
                  <strong>{item.title}</strong>
                </span>
                <span className="pr-amount">
                  <strong>
                    {item.total === null
                      ? "Importo da verificare"
                      : shortEuro(amountOf(item, row))}
                  </strong>
                  {marks(item).map(({ text, stage }) => (
                    <span key={text}>
                      {stage && <Light stage={stage} />}
                      {text}
                    </span>
                  ))}
                </span>
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      {found.length > shown.length && (
        <button
          type="button"
          className="pr-all"
          onClick={() => change({ open: true })}
        >
          Mostra le altre {found.length - shown.length} voci
        </button>
      )}
    </section>
  );
}

function Method() {
  return (
    <details className="pr-method">
      <summary>
        Fonti e metodo <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <p>
        I lavori vengono dal programma triennale, nella versione adottata dalla
        Giunta con la <VariationLink>delibera 316 del 21 dicembre 2026</VariationLink>
        . Gli acquisti dal{" "}
        <a href={purchasesUrl}>piano integrato con la delibera 110 di aprile</a>.
      </p>
      <p>
        Contratti e gare sono collegati con il CUP, il codice di progetto, nei
        dati ANAC letti fino al {day(anacReadUntil, longDate)}. Due acquisti sono
        collegati per oggetto. Un collegamento mancante non prova che il lavoro
        sia fermo.
      </p>
      <p>
        «Fuori programma» confronta gare e affidamenti ANAC del 2026 con i
        programmi dei lavori e degli acquisti dal 2024, per codice e oggetto.
      </p>
      <p>
        <a href={historicalPurchases.source}>
          Piano acquisti adottato nel 2024 (ZIP)
        </a>
        : {historicalPurchases.counts.rows} voci nella versione adottata.
      </p>
      <p>
        Verifica del {day(historicalPurchases.verifiedAt.slice(0, 10), longDate)}:
        nessun CUI o CUP comune alle{" "}
        {historicalPurchases.reviewedAgainst.outsideProgramme} voci esaminate.
      </p>
      <p>
        L’<a href="https://trasparenza.tinnvision.cloud/traspamm/sezioni/interactive/00301390795/213/?idperiodosezioni=2">
          elenco delle delibere del Consiglio
        </a>{" "}
        registra il DUP approvato il 22 aprile 2024 (delibera 8). Il testo
        consiliare finale e gli allegati degli acquisti non sono stati verificati.
      </p>
      <p>
        Il{" "}<a href="https://trasparenza.tinnvision.cloud/traspamm/sezioni/00301390795/236/?idperiodosezioni=2&amp;idannopubblicazione=2024&amp;rows=10&amp;page=1">
          repertorio delle opere pubbliche
        </a>{" "}
        indica una prima variazione approvata il 30 luglio 2024 e una seconda
        adottata il 20 dicembre 2024. Gli allegati delle due variazioni non sono
        stati verificati in questo confronto.
      </p>
      <p>
        I dati ANAC non coprono tutti gli affidamenti del Comune. Un affidamento
        piccolo può dipendere da una voce più grande senza dichiararlo.
      </p>
      <p>
        Due incarichi restano esclusi: il loro collegamento è da verificare.
      </p>
      <p>
        I totali sommano gli importi delle voci: previsioni per il programma,
        valore dei lotti per il resto. Non sono pagamenti.
      </p>
      <p>
        Titoli e ambiti sono sintesi di a Lumera. Scene e vignette sono di
        fantasia.
      </p>
    </details>
  );
}

function Step({
  stage,
  when,
  title,
  children,
}: {
  stage: Stage | "assente";
  when: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <li>
      <Light stage={stage} />
      <div>
        <p className="pr-small">{when}</p>
        <h3>{title}</h3>
        {children}
      </div>
    </li>
  );
}

function ContractLink({ cig }: { cig: string }) {
  return (
    <Link className="pr-link" href={`/contratti/${contractIdForCig(cig)}`}>
      Contratto {cig}
    </Link>
  );
}

function PlanSteps({ item }: { item: Item }) {
  const works = item.view === "lavori";
  return (
    <>
      <h2>
        Dal programma <em>ai contratti</em>
      </h2>
      <ol className="pr-steps">
        <Step
          stage={0}
          when={
            `Avvio previsto nel ${item.startYear}` +
            (item.months ? ` · ${item.months} mesi` : "")
          }
          title={
            item.isNew
              ? "Entra nel programma il 21 dicembre 2026"
              : "Nel programma 2026-2028"
          }
        >
          <p>{exactEuro(item.total ?? 0)}</p>
          <p className="pr-small">
            {works ? "Scheda D" : "Scheda H"}, pagina {item.page}
          </p>
          {item.note && <p className="pr-small">{item.note}</p>}
        </Step>
        {item.contracts.map((contract) => (
          <Step
            key={contract.cig}
            stage={
              contract.works || !works ? (contract.awarded ? 3 : 2) : 1
            }
            when={"Pubblicato il " + day(contract.date)}
            title={contract.title}
          >
            <p>
              {contract.awardedValue
                ? `${exactEuro(contract.awardedValue)} aggiudicati, da una base di ${exactEuro(contract.lotValue)}`
                : exactEuro(contract.lotValue) +
                  (contract.awarded ? "" : " a base di gara")}
            </p>
            <p className="pr-small">
              {contract.procedure}
              {!contract.awarded && " · esito non presente nei dati"}
            </p>
            <ContractLink cig={contract.cig} />
          </Step>
        ))}
        {item.pnrrCup && (
          <Step stage={0} when="Finanziamento" title="Progetto PNRR">
            {item.pnrrCup !== item.cup && (
              <p className="pr-small">
                Il progetto principale ha un altro codice.
              </p>
            )}
            <Link className="pr-link" href={"/pnrr/" + item.pnrrCup}>
              Vai alla scheda PNRR
            </Link>
          </Step>
        )}
      </ol>
      <p className="pr-notice">
        {item.contracts.length
          ? "Lo stesso codice può riguardare più lotti: gli importi non si sommano."
          : `Nessun contratto collegato nei dati ANAC: non prova che ${works ? "il lavoro" : "l’acquisto"} sia fermo.`}
      </p>
    </>
  );
}

const outsideReasons = [
  "Oltre soglia la regola è prevederlo. L’assenza dal programma, da sola, non prova un’irregolarità.",
  "",
  "Somma urgenza: la legge ammette i lavori imposti da eventi imprevedibili, anche se non programmati.",
];

function OutsideSteps({ item }: { item: Item }) {
  const works = item.kind === "lavori";
  return (
    <>
      <h2>
        Perché non è <em>collegato</em>
      </h2>
      <ol className="pr-steps">
        <Step
          stage="assente"
          when="Programmi esaminati"
          title="Nessun collegamento trovato"
        >
          <p>
            {item.note ??
              (works
                ? "Non è stato trovato un collegamento nei programmi dei lavori esaminati."
                : "Non è stato trovato un collegamento nei programmi degli acquisti esaminati.")}
          </p>
        </Step>
        <Step
          stage={item.awarded ? 3 : 2}
          when={"Pubblicato il " + day(item.date!)}
          title={item.procedure!}
        >
          <p>{item.awarded ? "Aggiudicato." : "Esito non presente nei dati."}</p>
          <ContractLink cig={item.id} />
        </Step>
      </ol>
      <p className="pr-notice">
        {outsideReasons[outsideRow(item)] ||
          `Sotto i ${works ? "150.000" : "140.000"} € la legge non chiede di inserirlo nel programma.`}
      </p>
    </>
  );
}

function Sheet({ item, back }: { item: Item; back: string }) {
  const outside = item.view === "fuori";
  const years = item.parts.flatMap((value, i) =>
    !outside && value > 0 && value < (item.total ?? 0)
      ? [{ name: i < 3 ? "Nel " + YEAR_ROWS[i] : YEAR_ROWS[i], value }]
      : [],
  );
  return (
    <article className="pr-sheet">
      <Link className="pr-back" href={back}>
        <ChevronLeft size={20} aria-hidden="true" />
        {item.view === "lavori"
          ? "Tutti i lavori"
          : outside
            ? "Tutto il fuori programma"
            : "Tutti gli acquisti"}
      </Link>
      <header>
        <SpendingPicture label={spendingLabels[item.field]} />
        <div>
          <p>
            {spendingLabels[item.field]}
            {item.privateCapital && " · capitale privato"}
            {outside && " · " + kinds[item.kind].toLowerCase()}
          </p>
          <h1 tabIndex={-1}>{item.title}</h1>
        </div>
      </header>
      <dl className="pr-figures">
        <div>
          <dt>
            {!outside
              ? "Totale previsto"
              : item.awarded
                ? "Importo aggiudicato"
                : "Valore del lotto"}
          </dt>
          <dd>
            {item.total === null ? "Da verificare" : exactEuro(item.total)}
          </dd>
        </div>
        {years.map(({ name, value }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{exactEuro(value)}</dd>
          </div>
        ))}
      </dl>
      {outside ? <OutsideSteps item={item} /> : <PlanSteps item={item} />}
      <dl className="pr-codes">
        <dt>Fonte</dt>
        <dd>
          {outside ? (
            <a href={anacUrl}>
              Dati aperti ANAC, letti fino al {day(anacReadUntil, longDate)}
            </a>
          ) : item.view === "lavori" ? (
            <VariationLink>Giunta 316 del 21 dicembre 2026</VariationLink>
          ) : (
            <a href={purchasesUrl}>Giunta 110 del 13 aprile 2026</a>
          )}
        </dd>
        {item.cup && (
          <>
            <dt>CUP</dt>
            <dd>{item.cup}</dd>
          </>
        )}
        <dt>{outside ? "CIG" : "CUI"}</dt>
        <dd>{item.cui ?? item.id}</dd>
      </dl>
    </article>
  );
}

export function Programmazione() {
  const [path] = useLocation();
  const params = new URLSearchParams(useSearch());
  const item = findItem(params.get("voce"));
  const asked = params.get("vista");
  const view: View =
    item?.view ??
    (asked === "acquisti" || asked === "fuori" ? asked : "lavori");
  const [filters, setFilters] = useState({ view, ...noFilters });
  // Cambiando vista i filtri ripartono da zero.
  const current: Filters = filters.view === view ? filters : noFilters;
  const change = (next: Partial<Filters>) =>
    setFilters({ ...current, ...next, view });
  const pick = <K extends "row" | "field" | "stage">(
    key: K,
    value: Filters[K],
  ) => change({ [key]: current[key] === value ? null : value, open: false });

  const viewHref = (key: View) =>
    key === "lavori" ? path : `${path}?vista=${key}`;
  const itemHref = (id: string) => `${path}?voce=${id}`;
  const moving = !usePaused() && canAnimate;

  // Aprendo una scheda si parte dall’alto; tornando si ritrova il punto.
  const page = useRef<HTMLDivElement>(null);
  const position = useRef(0);
  const opened = useRef(item?.id);
  useLayoutEffect(() => {
    if (opened.current === item?.id) return;
    opened.current = item?.id;
    window.scrollTo({ top: item ? 0 : position.current, behavior: "instant" });
    if (item) page.current?.querySelector("h1")?.focus({ preventScroll: true });
  }, [item]);
  const remember = () => {
    position.current = window.scrollY;
  };

  return (
    <div
      ref={page}
      className="pr-page"
      data-motion={moving || undefined}
    >
      {item ? (
        <Sheet key={item.id} item={item} back={viewHref(view)} />
      ) : (
        <>
          <header className="pr-hero">
            <div>
              <div>
                <h1>
                  Che cosa <em>prevede</em> il&nbsp;Comune
                </h1>
                <p>
                  {counted("lavori", items.lavori.length)} e{" "}
                  {counted("acquisti", items.acquisti.length)} per il 2026-2028.
                </p>
              </div>
              <p>
                Una previsione, non una spesa già fatta.
                <br />
                Aggiornata al {day(planUpdatedAt, longDate)}.
              </p>
            </div>
            <div className="pr-scenes">
              <TownHallScene />
              <WorksScene />
            </div>
          </header>
          <div className="pr-body">
            <nav className="pr-views" aria-label="Che cosa vuoi vedere">
              {views.map(({ key, label }) => (
                <Link
                  key={key}
                  href={viewHref(key)}
                  replace
                  aria-current={view === key ? "true" : undefined}
                >
                  <strong>{shortEuro(sum(items[key]))}</strong>
                  <span>
                    {label} <b>{items[key].length}</b>
                  </span>
                </Link>
              ))}
            </nav>
            <Wall
              view={view}
              active={current.row}
              onPick={(row) => pick("row", row)}
            />
            {view === "lavori" && (
              <Facade
                active={current.stage}
                onPick={(stage) => pick("stage", stage)}
              />
            )}
            {view === "fuori" && (
              <div onClickCapture={remember}>
                <Thresholds href={itemHref} />
              </div>
            )}
            <Fields
              list={items[view].filter((one) => passes(one, current, "field"))}
              row={current.row}
              active={current.field}
              onPick={(field) => pick("field", field)}
            />
            <List
              view={view}
              filters={current}
              change={change}
              href={itemHref}
              onOpen={remember}
            />
            <Method />
          </div>
        </>
      )}
    </div>
  );
}
