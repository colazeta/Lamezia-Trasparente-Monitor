import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Search } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { z } from "zod";
import vocabulary from "../../../../../data/public/albo/registro-voci.json";
import { ListSkeleton } from "../../components/layout/LoadingSkeleton";
import { bdncpUrlForCig } from "../../lib/bdncp";
import { withPublicBasePath } from "../../lib/publicBasePath";
import { giorno, type Fascicolo } from "./fascicoli";
import { identita, Identita, relazioni, valido } from "./Identita";
import "./monitor.css";
import "./incroci.css";

const topicNames = new Map(vocabulary.argomenti.map(({ id, nome }) => [id, nome]));
const cig = z.string().regex(/^[A-Z0-9]{10}$/);
const cup = z.string().regex(/^[A-Z]\d{2}[A-Z]\d{11}$/);
const publication = z.string().regex(/^\d{4}\/\d+$/);
const date = z.string().date();
const instant = z.string().datetime();
const count = z.number().int().nonnegative();
const edition = z.object({
  schemaVersion: z.literal("archive-links.v1"),
  sources: z.object({
    albo: z.object({ observedAt: instant }),
    anac: z.object({ observedAt: instant.nullable() }),
    pnrr: z.object({ observedAt: instant }).optional(),
  }),
  coverage: z.object({
    publications: count,
    withCig: count,
    withCard: count,
    withCup: count,
    withoutCup: count,
    missingCard: count,
    conflicts: count,
    cigs: count,
    cups: count,
  }),
  rows: z.array(
    z.object({
      number: publication,
      start: date,
      topic: z.string().nullable(),
      act: z.object({ number: z.string(), date }).nullable(),
      cig,
      cups: z.array(cup),
      acquiredAt: instant.nullable(),
      document: z
        .object({
          sha256: z.string().regex(/^[a-f0-9]{64}$/),
          page: z.number().int().positive(),
          determination: z
            .string()
            .regex(/^[1-9]\d{0,6}$/)
            .optional(),
        })
        .optional(),
      status: z.enum(["linked", "no-cup", "missing", "conflict"]),
    }),
  ),
  byCig: z.record(cig, z.array(publication)),
  byCup: z.record(cup, z.array(cig)),
  pnrrCups: z.array(cup),
  entities: identita.optional(),
});
type Edition = z.infer<typeof edition>;
type Row = Edition["rows"][number];

const source = withPublicBasePath("/data/incroci-archivi.json");
async function load(signal: AbortSignal) {
  const response = await fetch(source, { signal, cache: "no-cache" });
  if (!response.ok) throw Error();
  const data = edition.parse(await response.json());
  const { rows, coverage: c, byCup, byCig, pnrrCups, sources } = data;
  if (
    (data.entities && !valido(data.entities, rows)) ||
    c.withCig !== rows.length ||
    c.withCig > c.publications ||
    c.withCard !== c.withCup + c.withoutCup ||
    c.withCup !== rows.filter((r) => r.status === "linked").length ||
    c.withoutCup !== rows.filter((r) => r.status === "no-cup").length ||
    c.missingCard !== rows.filter((r) => r.status === "missing").length ||
    new Set(rows.map((r) => r.number)).size !== rows.length ||
    c.withCig !== c.withCard + c.missingCard + c.conflicts ||
    c.cigs !== Object.keys(byCig).length ||
    c.cups !== Object.keys(byCup).length ||
    rows.some(
      (r) =>
        !byCig[r.cig]?.includes(r.number) ||
        (r.status === "linked") !== !!r.cups.length ||
        r.cups.some((id) => !byCup[id]?.includes(r.cig)),
    ) ||
    pnrrCups.some((id) => !sources.pnrr || !byCup[id])
  )
    throw Error();
  return data;
}

const states = {
  linked: "Con progetto",
  "no-cup": "Scheda senza CUP",
  missing: "Scheda fuori dall’estratto",
  conflict: "Collegamento sospeso",
};
const options = {
  ...states,
  repeated: "Più pubblicazioni con lo stesso CIG",
  multiple: "Più CIG sullo stesso progetto",
  pnrr: "Progetti nel registro PNRR",
  document: "CIG verificati nel PDF",
  operator: "Aggiudicatari identificati",
  place: "Luoghi citati direttamente",
  work: "Interventi proposti nel piano",
};

function topic(r: Row) {
  return r.topic ? topicNames.get(r.topic) : undefined;
}

function result(data: Edition, row: Row, text: string, filter: string) {
  const q = text
    .trim()
    .toUpperCase()
    .replace(/^(?:CIG|CUP|ALBO)[:\s]+/, "");
  const { operators, works, mentions } = relazioni(data.entities, row);
  const terms = [
    ...works.flatMap((w) => [w.title, w.id]),
    ...mentions.flatMap((p) => [p.label, p.id]),
    ...operators.map((o) => o.key),
    row.number,
    row.act?.number,
    row.document?.determination,
    topic(row),
    row.cig,
    ...row.cups,
  ];
  const act = /^(DETERMINA|RG|R\.G\.)\s+(?:N\.?\s*)?(\d+)$/.exec(q);
  if (act) {
    if (act[2] !== (act[1] === "DETERMINA" ? row.document?.determination : row.act?.number))
      return false;
  } else if (/^\d{4}\/\d+$/.test(q)) {
    if (q !== row.number) return false;
  } else if (/^[A-Z0-9]{10}$/.test(q) && /\d/.test(q)) {
    if (q !== row.cig) return false;
  } else if (q && !terms.some((part) => part?.toUpperCase().includes(q))) return false;
  if (filter === "operator") return operators.length > 0;
  if (filter === "place") return mentions.length > 0;
  if (filter === "work") return works.length > 0;
  if (filter === "document") return !!row.document;
  if (filter === "repeated") return data.byCig[row.cig].length > 1;
  if (filter === "multiple") return row.cups.some((id) => data.byCup[id].length > 1);
  if (filter === "pnrr") return row.cups.some((id) => data.pnrrCups.includes(id));
  return !filter || filter === row.status;
}

function Publication({ row, data, ids }: { row: Row; data: Edition; ids: Set<string> }) {
  const { number, start, act, acquiredAt, cig, cups, status } = row;
  const anac = bdncpUrlForCig(cig);
  const related = data.byCig[cig].length;
  return (
    <details className="mc-cross-row">
      <summary>
        <span>
          <b>Albo {number}</b>
          <small>
            {giorno(start)}
            {topic(row) && " · " + topic(row)}
          </small>
        </span>
        <span>CIG {cig}</span>
        <span>
          {cups.length ? cups.map((id) => <span key={id}>CUP {id}</span>) : states[status]}
        </span>
        <ChevronDown size={17} aria-hidden />
      </summary>
      <div className="mc-cross-body">
        <div>
          {act && (
            <span>
              {row.document?.determination
                ? "Determina " +
                  row.document.determination +
                  " del " +
                  giorno(act.date) +
                  " · Registro generale " +
                  act.number
                : "Atto n. " + act.number + " del " + giorno(act.date)}
            </span>
          )}
          <Link href={"/albo/albo-" + number.replace("/", "-")}>Apri pubblicazione {number}</Link>
          {row.document && (
            <a
              target="_blank"
              rel="noopener noreferrer"
              href={withPublicBasePath(
                `/data/public/albo/documents/${number.slice(0, 4)}/${row.document.sha256}.pdf#page=${row.document.page}`,
              )}
            >
              CIG verificato nell’atto · p. {row.document.page}
            </a>
          )}
        </div>
        <div>
          {acquiredAt && <span>Scheda ANAC acquisita il {giorno(acquiredAt)}</span>}
          <Link href={"/contratti?q=" + cig}>Cerca {cig} nei contratti</Link>
          {ids.has("cig:" + cig) && (
            <Link href={"/monitoraggio?fascicolo=cig%3A" + cig}>Fascicolo del contratto {cig}</Link>
          )}
          {anac && <a href={anac}>Consulta ANAC</a>}
          {related > 1 && (
            <Link href={"/monitoraggio?incrocio=" + cig}>Stesso CIG · {related} pubblicazioni</Link>
          )}
        </div>
        <div>
          <Identita indice={data.entities} row={row} />
          {status === "missing" && (
            <span>Controlla il codice sul sito ANAC. L’estratto copre solo parte delle gare.</span>
          )}
          {status === "no-cup" && (
            <span>Controlla se l’atto riguarda un progetto di investimento pubblico.</span>
          )}
          {status === "conflict" && (
            <span>Prima di associare il progetto, verifica l’atto e la scheda originale.</span>
          )}
          {cups.map((id) => (
            <div key={id}>
              <Link href={"/monitoraggio?incrocio=" + id}>
                Progetto {id} · {data.byCup[id].length} CIG
              </Link>
              {ids.has("cup:" + id) && (
                <Link href={"/monitoraggio?fascicolo=cup%3A" + id}>
                  Fascicolo del progetto {id}
                </Link>
              )}
              {data.pnrrCups.includes(id) && (
                <Link href={"/pnrr/" + id}>Apri scheda PNRR {id}</Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </details>
  );
}

function Results({
  ids,
  data,
  q,
  filter,
  change,
}: {
  data: Edition;
  ids: Set<string>;
  q: string;
  filter: string;
  change: (text: string, status: string) => void;
}) {
  const { sources, coverage: c, rows } = data;
  const [limit, setLimit] = useState(6);
  useEffect(() => setLimit(6), [q, filter]);
  const found = rows.filter((row) => result(data, row, q, filter));
  const distinct = new Set(found.map((r) => r.cig)).size;
  const projects = new Set(found.flatMap((r) => r.cups)).size;
  return (
    <>
      <small>
        Dati parziali · Controllo tecnico · Albo {giorno(sources.albo.observedAt)}
        {sources.anac.observedAt && " · Schede ANAC fino al " + giorno(sources.anac.observedAt)}
        {sources.pnrr && " · PNRR " + giorno(sources.pnrr.observedAt)}
      </small>
      <div className="mc-cross-counts">
        <span>
          <b>
            {c.withCig} su {c.publications}
          </b>{" "}
          pubblicazioni con CIG
        </span>
        <span>
          <b>{c.withCard}</b> con scheda ANAC associata
        </span>
        <span>
          <b>{c.withCup}</b> con CUP nella scheda
        </span>
      </div>
      <p>Una gara può comparire in più atti. I collegamenti mancanti non provano irregolarità.</p>
      {data.entities && (
        <small>
          {data.entities.observedOn
            ? data.entities.coverage.operators +
              " operatori su " +
              data.entities.coverage.cigsWithOperator +
              " CIG"
            : "Aggiudicatari non valutabili"}
          {data.entities.atlas
            ? " · " +
              data.entities.coverage.places +
              " luoghi citati · " +
              data.entities.coverage.works +
              " interventi proposti"
            : " · Atlante non disponibile"}
        </small>
      )}
      <div className="mc-filters">
        <label className="civic-search">
          <Search size={18} aria-hidden />
          <input
            type="search"
            aria-label="Cerca tra gli atti collegati"
            placeholder="Albo, atto, CIG, CUP, tema o luogo"
            value={q}
            maxLength={100}
            onChange={(e) => change(e.target.value, filter)}
          />
        </label>
        <select
          aria-label="Filtra i collegamenti"
          value={filter}
          onChange={(e) => change(q, e.target.value)}
        >
          <option value="">Tutte le pubblicazioni con CIG</option>
          {filter && !Object.hasOwn(options, filter) && (
            <option value={filter}>Filtro non riconosciuto</option>
          )}
          {Object.entries(options).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="mc-line mc-results">
        <b role="status">
          <span>{found.length === 1 ? "1 pubblicazione" : found.length + " pubblicazioni"}</span>
          {distinct > 0 && (distinct === 1 ? " · 1 CIG" : " · " + distinct + " CIG distinti")}
          {projects > 0 && (projects === 1 ? " · 1 CUP" : " · " + projects + " CUP distinti")}
        </b>
        {(q || filter) && (
          <button type="button" onClick={() => change("", "")}>
            Mostra tutte
          </button>
        )}
      </div>
      {!found.length && (
        <p>Nessuna corrispondenza nell’estratto. Controlla il codice o cambia filtro.</p>
      )}
      {found.slice(0, limit).map((row) => (
        <Publication key={row.number} row={row} data={data} ids={ids} />
      ))}
      {found.length > limit && (
        <button type="button" className="mc-load" onClick={() => setLimit(limit + 6)}>
          Altre pubblicazioni ({found.length - limit})
        </button>
      )}
      <details className="mc-method">
        <summary>Fonti e metodo</summary>
        <p>
          Il numero identifica la pubblicazione, il CIG la gara o il lotto e il CUP il progetto.
        </p>
        <p>
          Nell’intero estratto ci sono {c.cigs} CIG distinti e {c.cups} CUP distinti. Le
          pubblicazioni si collegano alla scheda ANAC per CIG esatto. I CUP provengono da quella
          scheda. Un atto può citare più codici. Per i CIG aggiunti dalla lettura dell’atto è
          indicata la pagina.
        </p>
        <p>
          Le schede ambigue, annullate o discordanti restano fuori dai collegamenti ai progetti. Il
          rinvio al PNRR riguarda il progetto e non certifica la fonte dei fondi del singolo lotto.
        </p>
        <p>
          {data.entities?.observedOn && (
            <>
              Aggiudicatari ANAC · CC BY-SA 4.0 · {giorno(data.entities.observedOn)}.
              L’aggiudicazione non attesta l’esecuzione.{" "}
            </>
          )}
          I luoghi sono citazioni dirette. La presenza nel piano non prova l’avvio dei lavori.
        </p>
        <p>
          ANAC · elaborazione su dati CC BY-SA 4.0.{" "}
          <a href={source} download>
            Scarica i collegamenti
          </a>
        </p>
      </details>
    </>
  );
}

function Archive(props: Omit<Parameters<typeof Results>[0], "data">) {
  const query = useQuery({
    queryKey: ["incroci-archivi", source],
    queryFn: ({ signal }) => load(signal),
    retry: false,
    staleTime: 60_000,
  });
  if (query.isPending) return <ListSkeleton label="Caricamento dei collegamenti…" rows={6} />;
  if (query.isError)
    return (
      <div className="mc-alert" role="status">
        Collegamenti tra Albo e ANAC non disponibili.{" "}
        <button type="button" onClick={() => void query.refetch()}>
          Riprova
        </button>
      </div>
    );
  return <Results data={query.data} {...props} />;
}

export function Incroci({ archivio = [] }: { archivio?: Fascicolo[] }) {
  const params = new URLSearchParams(useSearch());
  const [, navigate] = useLocation();
  const section = useRef<HTMLElement>(null);
  const open = params.has("incrocio");
  const q = params.get("incrocio") ?? "";
  const filter = params.get("statoIncrocio") ?? "";
  const change = (text: string | null, status: string) => {
    const next = new URLSearchParams(params);
    if (text === null) next.delete("incrocio");
    else next.set("incrocio", text);
    if (status) next.set("statoIncrocio", status);
    else next.delete("statoIncrocio");
    navigate("/monitoraggio" + (next.size ? "?" + next : ""), { replace: true });
  };
  useEffect(() => {
    if (open) section.current?.scrollIntoView?.({ block: "start" });
  }, [open]);
  return (
    <section ref={section} className="mc mc-cross" aria-labelledby="incroci-titolo">
      <h2 id="incroci-titolo">
        <button
          type="button"
          aria-controls="incroci-elenco"
          aria-expanded={open}
          onClick={() => change(open ? null : "", "")}
        >
          Cerca atti, gare e progetti collegati <ChevronDown size={20} aria-hidden />
        </button>
      </h2>
      <div id="incroci-elenco" hidden={!open}>
        {open && (
          <Archive ids={new Set(archivio.map((f) => f.id))} q={q} filter={filter} change={change} />
        )}
      </div>
    </section>
  );
}
