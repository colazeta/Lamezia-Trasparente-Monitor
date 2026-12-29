import { useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "wouter";
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  ExternalLink,
  FileSignature,
  Info,
  Landmark,
  Search,
} from "lucide-react";
import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { PageMeta } from "@/components/seo/PageMeta";
import { civilDayKey } from "@/components/civic/CivicDateStamp";
import {
  DOCUMENTARY_LEVELS,
  IMPLEMENTATION_STATUSES,
  PROGRAMME_PROMISES,
  PROMISE_ACT_LINKS,
  PROMISE_AREAS,
  STATUS_DESCRIPTIONS,
  STATUS_LABELS,
  type ProgrammePromise,
  type PromiseActLink,
} from "@/data/promessometro";
import "./promessometro.css";
import { ProgrammaElettorale, propostaById } from "./ProgrammaElettorale";

const sources = [
  ["Delibere", "/delibere"],
  ["Albo", "/albo/"],
  ["Contratti", "/contratti"],
  ["PNRR", "/pnrr"],
  ["Incarichimetro", "/incarichimetro"],
  ["Atti fondamentali", "/atti-fondamentali"],
  ["Metodologia", "/metodologia"],
  ["Fonti dati", "/fonti-dati"],
] as const;
const levelIcons = [BookOpen, Landmark, FileSignature, ClipboardCheck];
const dateFormat = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long",
  timeZone: "UTC",
});

function RecordDate({ value }: { value: string }) {
  const key = civilDayKey(value);
  return key ? (
    <time dateTime={key}>{dateFormat.format(new Date(key))}</time>
  ) : (
    <>{value}</>
  );
}

function formatArea(area: string) {
  return area.charAt(0).toLocaleUpperCase("it") + area.slice(1);
}

function normalize(text: string) {
  return text.toLocaleLowerCase("it").normalize("NFD").replace(/\p{M}/gu, "");
}

function prepareRegister() {
  const byPromise = new Map<string, PromiseActLink[]>();
  for (const link of PROMISE_ACT_LINKS) {
    const links = byPromise.get(link.promiseId) ?? [];
    links.push(link);
    byPromise.set(link.promiseId, links);
  }
  const records = PROGRAMME_PROMISES.map((promise) => {
    const links = byPromise.get(promise.id) ?? [];
    const acts = links.filter((link) => !link.isPlaceholder);
    const text = normalize(
      [
        promise.neutralTitle,
        promise.area,
        promise.editorialSummary,
        promise.sourcePromiseSummary,
        promise.sourceLabel,
        promise.mandateReference,
        ...acts.map((link) => link.title),
      ].join(" "),
    );
    return { promise, links, acts, text };
  });
  return {
    real: records.filter(({ promise }) => !promise.isPlaceholder),
    examples: records.filter(({ promise }) => promise.isPlaceholder),
  };
}

type Entry = ReturnType<typeof prepareRegister>["real"][number];

export function Promessometro() {
  const { real, examples } = useMemo(prepareRegister, []);
  const hasData = real.length > 0;
  const programme = useMemo(
    () =>
      real.flatMap(({ promise, acts }) => {
        const proposal = propostaById.get(promise.id);
        return proposal ? [{ proposal, promise, acts }] : [];
      }),
    [real],
  );
  const other = real.filter(({ promise }) => !propostaById.has(promise.id));
  const [params] = useSearchParams();
  const scelta = propostaById.get(params.get("proposta") ?? "");
  return (
    <>
      <PageMeta
        title={(scelta ? scelta.titolo + " · " : "") + "Programma del sindaco"}
        description="Le proposte di Mario Murone e delle liste collegate alle elezioni comunali del 2025, con le fonti su linee di mandato, atti e risultati osservati."
        path="/promessometro"
      />
      {programme.length > 0 ? (
        <>
          <ProgrammaElettorale records={programme} />
          {other.length > 0 && (
            <div className="civic-wrap promise-page">
              <Register records={other} />
            </div>
          )}
        </>
      ) : (
        <CivicDirectory
          section="Promessometro amministrativo"
          title="Programma del sindaco"
          description="Mario Murone e liste collegate · Elezioni comunali 2025"
          related={{
            href: "/proposte-civiche",
            label: "Proposte dei cittadini",
          }}
        >
          <div className="promise-page">
            {hasData ? (
              <Register records={other} />
            ) : (
              <section
                id="filtri-promessometro"
                className="promise-notice"
                aria-labelledby="schede-promesse"
              >
                <Info size={21} aria-hidden="true" />
                <div>
                  <h2 id="schede-promesse">Registro in preparazione</h2>
                  <p>
                    Non ci sono ancora impegni con fonte verificata in questo
                    registro.
                    {examples.length > 0 &&
                      " Le schede di esempio sono escluse dai conteggi."}
                  </p>
                </div>
              </section>
            )}
            <Method real={real} examples={hasData ? [] : examples} />
          </div>
        </CivicDirectory>
      )}
    </>
  );
}

function Method({ examples, real }: { examples: Entry[]; real: Entry[] }) {
  return (
    <>
      <section aria-labelledby="livelli-documentali" className="promise-method">
        <h2 id="livelli-documentali">Come si verifica un impegno?</h2>
        <ol>
          {DOCUMENTARY_LEVELS.map((level, index) => {
            const Icon = levelIcons[index] ?? BookOpen;
            return (
              <li key={level.title}>
                <span>
                  <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div>
                  <h3>{level.title}</h3>
                  <p>{level.description}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="promise-caveat">
          Le classificazioni descrivono i documenti disponibili e non assegnano
          voti politici. Una delibera o un comunicato non dimostrano da soli
          attuazione, completamento o responsabilità individuali.
        </p>
      </section>

      {examples.map((entry) => (
        <PromiseRow key={entry.promise.id} entry={entry} />
      ))}
      {(!real.length ||
        real.some(
          ({ promise }) => promise.implementationStatus !== "non_verificabile",
        )) && <Indicators records={real} />}

      <section aria-labelledby="fonti-collegate" className="promise-sources">
        <h2 id="fonti-collegate">Dove cercare gli atti</h2>
        <p>
          La redazione verifica prima il programma elettorale o le linee di
          mandato. Poi cerca i documenti collegati, compresi bandi e
          segnalazioni di criticità pubbliche, e indica che cosa dimostra ogni
          fonte.
        </p>
        <ul>
          {sources.map(([label, href]) => (
            <li key={href}>
              <Link href={href}>
                {label}
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

const PAGE_SIZE = 12;

function Register({ records }: { records: Entry[] }) {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("all");
  const [status, setStatus] = useState("all");
  const [linked, setLinked] = useState("all");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => {
    const terms = normalize(query.trim()).split(/\s+/);
    return records.filter(
      ({ promise, text, acts }) =>
        (area === "all" || promise.area === area) &&
        (status === "all" || promise.implementationStatus === status) &&
        (linked === "all" ||
          (linked === "with" ? acts.length > 0 : acts.length === 0)) &&
        terms.every((term) => text.includes(term)),
    );
  }, [records, query, area, status, linked]);

  function reset() {
    setQuery("");
    setArea("all");
    setStatus("all");
    setLinked("all");
    setLimit(PAGE_SIZE);
    input.current?.focus();
  }

  return (
    <section aria-labelledby="schede-promesse" className="promise-register">
      <h2 id="schede-promesse">Registro degli impegni</h2>
      <div
        id="filtri-promessometro"
        role="search"
        aria-label="Filtra gli impegni"
        onChange={() => setLimit(PAGE_SIZE)}
      >
        <label className="civic-search">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            ref={input}
            aria-label="Cerca un impegno, una fonte o un atto"
            placeholder="Impegno, fonte o atto"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <select
          aria-label="Ambito"
          value={area}
          onChange={(event) => setArea(event.target.value)}
        >
          <option value="all">Tutti gli ambiti</option>
          {PROMISE_AREAS.map((item) => (
            <option key={item} value={item}>
              {formatArea(item)}
            </option>
          ))}
        </select>
        <select
          aria-label="Stato"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="all">Tutti gli stati</option>
          {IMPLEMENTATION_STATUSES.map((item) => (
            <option key={item} value={item}>
              {STATUS_LABELS[item]}
            </option>
          ))}
        </select>
        <select
          aria-label="Atti collegati"
          value={linked}
          onChange={(event) => setLinked(event.target.value)}
        >
          <option value="all">Con o senza atti</option>
          <option value="with">Con atti collegati</option>
          <option value="without">Senza atti collegati</option>
        </select>
      </div>
      <div className="promise-result">
        <p role="status">
          {results.length
            ? `${results.length} ${results.length === 1 ? "impegno" : "impegni"} su ${records.length}`
            : "Nessun impegno corrisponde alla ricerca."}
        </p>
        {(query || area !== "all" || status !== "all" || linked !== "all") && (
          <button type="button" onClick={reset}>
            Azzera filtri
          </button>
        )}
      </div>
      {results.slice(0, limit).map((entry) => (
        <PromiseRow key={entry.promise.id} entry={entry} />
      ))}
      {results.length > limit && (
        <button type="button" onClick={() => setLimit(limit + PAGE_SIZE)}>
          Mostra altri impegni ({results.length - limit} restanti)
        </button>
      )}
    </section>
  );
}

function Indicators({ records }: { records: Entry[] }) {
  const count = (status: ProgrammePromise["implementationStatus"]) =>
    records.filter(({ promise }) => promise.implementationStatus === status)
      .length;
  const indicators = [
    [
      "Promesse censite",
      records.length,
      "Impegni con fonte programmatica verificata.",
    ],
    [
      "Senza atti collegati",
      records.filter(({ acts }) => !acts.length).length,
      "La mancanza di atti nel registro non prova l’assenza di attività.",
    ],
    [
      "Solo indirizzo",
      records.filter(
        ({ acts }) =>
          acts.length &&
          acts.every((act) => act.contributionType === "indirizzo politico"),
      ).length,
      "Atto di indirizzo presente senza atto gestionale collegato.",
    ],
    [
      "Finanziate",
      count("finanziata"),
      "Copertura o canale di finanziamento documentato.",
    ],
    [
      "Completate documentate",
      count("completata"),
      "Realizzazione da verificare sempre sulla fonte.",
    ],
    [
      "Non verificabili",
      count("non_verificabile"),
      "Fonti insufficienti per classificare l’avanzamento.",
    ],
  ] as const;
  return (
    <details id="indicatori-promessometro">
      <summary>
        {records.length
          ? "Indicatori dell’intero registro"
          : "Come si calcolano gli indicatori"}
        <ChevronDown size={19} aria-hidden="true" />
      </summary>
      <dl className="promise-indicators">
        {indicators.map(([label, value, note]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {records.length > 0 && <strong>{value} · </strong>}
              {note}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function PromiseRow({ entry }: { entry: Entry }) {
  const { promise, links } = entry;
  return (
    <details className="promise-item">
      <summary>
        {promise.isPlaceholder ? (
          <span>
            Scheda di esempio <small>Modello non conteggiato</small>
          </span>
        ) : (
          <span>
            {promise.neutralTitle}
            <small>
              {formatArea(promise.area)} ·{" "}
              {STATUS_LABELS[promise.implementationStatus]}
            </small>
          </span>
        )}
        <ChevronDown size={19} aria-hidden="true" />
      </summary>
      <div className="promise-file">
        {promise.isPlaceholder && <h3>{promise.neutralTitle}</h3>}
        <p>{promise.editorialSummary}</p>
        <p>
          Ultima verifica · <RecordDate value={promise.lastVerification} />
        </p>
        <div className="promise-columns">
          <div>
            <h3>Promessa dichiarata</h3>
            <p>{promise.sourcePromiseSummary}</p>
            <dl>
              <dt>Fonte promessa</dt>
              <dd>{promise.sourceLabel}</dd>
              <dt>Data fonte</dt>
              <dd>
                <RecordDate value={promise.sourceDate} />
              </dd>
              <dt>Mandato/amministrazione</dt>
              <dd>{promise.mandateReference}</dd>
              {promise.documentedPriority && (
                <>
                  <dt>Priorità documentata</dt>
                  <dd>{promise.documentedPriority}</dd>
                </>
              )}
            </dl>
            <a
              href={promise.sourceLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              Apri fonte o pagina istituzionale{" "}
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>
          <div>
            <h3>Stato documentale</h3>
            {promise.isPlaceholder && (
              <p>
                {formatArea(promise.area)} ·{" "}
                {STATUS_LABELS[promise.implementationStatus]}
              </p>
            )}
            <p>{STATUS_DESCRIPTIONS[promise.implementationStatus]}</p>
            <p className="promise-caveat">{promise.cautionNote}</p>
            <h3>Cosa manca per verificare la realizzazione</h3>
            <p>{promise.missingForObservableImplementation}</p>
          </div>
        </div>
        <h3>Atti e fonti collegati</h3>
        {links.length === 0 && (
          <p>
            Nessun atto collegato nella base locale. Questa assenza richiede una
            verifica documentale e non dimostra la mancata attuazione.
          </p>
        )}
        {links.map((link) => (
          <div key={link.internalId ?? link.title}>
            <p>
              {link.isPlaceholder && <strong>Esempio strutturale · </strong>}
              {link.actType} · {link.contributionType}
            </p>
            <h4>{link.title}</h4>
            <p>
              Data atto · <RecordDate value={link.date} />
            </p>
            {link.internalId && <p>ID interno · {link.internalId}</p>}
            <p>{link.technicalComment}</p>
            {link.externalUrl && (
              <a
                href={link.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Apri collegamento <ExternalLink size={16} aria-hidden="true" />
              </a>
            )}
          </div>
        ))}
      </div>
    </details>
  );
}
