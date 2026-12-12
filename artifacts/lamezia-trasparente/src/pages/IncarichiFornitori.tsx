import { useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight, ChevronDown, Search } from "lucide-react";
import { CivicDateStamp } from "@/components/civic/CivicDateStamp";
import { bdncpUrlForCig } from "@/lib/bdncp";
import {
  comparableAmount,
  groupSuppliers,
  supplierSnapshot,
  type SupplierAward,
} from "@/lib/incarichiRicorrenze";
import {
  anniConsultatiPerla,
  incarichiConsulenze,
  perlaConsultataIl,
  perlaUrl,
} from "@/lib/incarichiConsulenze";

const euro = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
});
const day = (value: string) => value.split("-").reverse().join("/");
const distinct = (values: string[]) => new Set(values).size;

function SearchBox({
  value,
  label,
  change,
}: {
  value: string;
  label: string;
  change: (value: string) => void;
}) {
  return (
    <div className="work-search">
      <Search size={18} aria-hidden="true" />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => change(event.currentTarget.value)}
      />
    </div>
  );
}

function AwardEvidence({ row }: { row: SupplierAward }) {
  const archive = supplierSnapshot.archives[row.archive];
  const bdncp = bdncpUrlForCig(row.cig);
  const amount = comparableAmount(row);
  return (
    <article className="work-entry">
      {row.date ? (
        <CivicDateStamp value={row.date} compact />
      ) : (
        <small>Senza data</small>
      )}
      <div>
        <div className="work-label">
          CIG {row.cig} · Gara {row.tenderId} {row.cpv && " · CPV " + row.cpv}
        </div>
        <h3>
          <Link href={"/contratti/" + row.contractId}>
            {row.title} <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
        </h3>
        <p>
          {row.name} ·{" "}
          {row.role === "OPERATORE ECONOMICO MONOSOGGETTIVO"
            ? "Operatore singolo"
            : row.role}
        </p>
        <p>
          {amount !== null ? (
            <strong>{euro.format(amount)} aggiudicati</strong>
          ) : !row.solo ? (
            "Più soggetti o ruoli · quota individuale esclusa dal totale"
          ) : row.lotCount > 1 ? (
            "Gara con più CIG · importo escluso dal totale"
          ) : (
            "Importo non disponibile"
          )}
        </p>
        <div className="work-links">
          {bdncp && (
            <a href={bdncp} target="_blank" rel="noopener noreferrer">
              Scheda ANAC <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}
          <a href={archive.url} title={archive.member}>
            Aggiudicatari ZIP · record {row.row}
          </a>
        </div>
      </div>
    </article>
  );
}

export function IncarichiFornitori({
  awards,
  total,
}: {
  awards: SupplierAward[];
  total: number;
}) {
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [onlyRepeated, setOnlyRepeated] = useState(false);
  const [order, setOrder] = useState("gare");
  const [limit, setLimit] = useState(8);
  const groups = groupSuppliers(awards, query, year, order);
  const repeated = groups.filter((s) => s.tenders > 1);
  const shown = onlyRepeated ? repeated : groups;
  const selected = shown.flatMap((s) => s.rows);
  const years = [
    ...new Set(awards.flatMap((r) => (r.date ? [r.date.slice(0, 4)] : []))),
  ]
    .sort()
    .reverse();
  const tenderCount = distinct(selected.map((r) => r.tenderId));
  const max = Math.max(1, ...shown.map((s) => s.tenders));
  const filtered = query || year || onlyRepeated || order !== "gare";

  if (!awards.length)
    return (
      <p role="status">
        Il registro disponibile non contiene CIG collegabili alle aggiudicazioni
        verificate. Consulta gli atti o le consulenze.
      </p>
    );

  return (
    <section aria-labelledby="inc-ranking">
      <div className="inc-caption">
        <h2 id="inc-ranking">Fornitori per gare aggiudicate</h2>
        <small>Aggiornato il {day(supplierSnapshot.checkedAt)}</small>
      </div>
      <p className="inc-note">
        {distinct(awards.map((r) => r.cig))} CIG su {total} del registro hanno
        almeno un operatore identificabile tra le società e gli enti
        selezionati. Una gara con più lotti conta una volta. Apri un nome per
        verificare ogni CIG.
      </p>
      <div className="inc-controls">
        <SearchBox
          label="Fornitore, oggetto, CIG o CPV"
          value={query}
          change={(s) => {
            setQuery(s);
            setLimit(8);
          }}
        />
        <select
          aria-label="Anno di aggiudicazione"
          value={year}
          onChange={(e) => {
            setYear(e.target.value);
            setLimit(8);
          }}
        >
          <option value="">Tutti gli anni</option>
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        <select
          aria-label="Ordina i fornitori"
          value={order}
          onChange={(e) => {
            setOrder(e.target.value);
            setLimit(8);
          }}
        >
          <option value="gare">Più gare</option>
          <option value="importo">Importo maggiore</option>
        </select>
        <button
          type="button"
          aria-pressed={onlyRepeated}
          onClick={() => {
            setOnlyRepeated(!onlyRepeated);
            setLimit(8);
          }}
        >
          Solo ricorrenti
        </button>
      </div>
      <div className="inc-caption">
        <p role="status">
          <strong>
            {shown.length} {shown.length === 1 ? "operatore" : "operatori"}
          </strong>{" "}
          · {repeated.length} con più gare · {tenderCount}{" "}
          {tenderCount === 1 ? "gara" : "gare"} ·{" "}
          {distinct(selected.map((r) => r.cig))} CIG
        </p>
        {filtered && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setYear("");
              setOnlyRepeated(false);
              setOrder("gare");
              setLimit(8);
            }}
          >
            Reimposta filtri
          </button>
        )}
      </div>
      {query && (
        <p>
          La ricerca mostra tutte le gare dei fornitori trovati nel periodo
          selezionato.
        </p>
      )}
      {!shown.length && <p>Nessun operatore corrisponde ai filtri scelti.</p>}
      {!!shown.length && (
        <>
          <div className="inc-grid inc-head" aria-hidden="true">
            <span>Fornitore e categoria più recente</span>
            <span>Gare distinte</span>
            <span>Importo aggiudicato</span>
          </div>
          {shown.slice(0, limit).map((s) => {
            const latest = s.rows[0];
            return (
              <details className="inc-row" key={s.id}>
                <summary className="inc-grid">
                  <span className="inc-name">
                    <strong>{s.name}</strong>
                    {latest.category && (
                      <small>{latest.category.toLocaleLowerCase("it")}</small>
                    )}
                  </span>
                  <span className="inc-count">
                    <strong>
                      {s.tenders} {s.tenders === 1 ? "gara" : "gare"}
                    </strong>{" "}
                    · {s.rows.length} CIG
                    <span className="inc-track" aria-hidden="true">
                      <span style={{ width: (s.tenders / max) * 100 + "%" }} />
                    </span>
                  </span>
                  <span className="inc-sum">
                    <strong>
                      {s.amount === null ? "—" : euro.format(s.amount)}
                    </strong>
                    <small>
                      {!s.priced
                        ? "Importo escluso"
                        : s.priced === s.tenders
                          ? "Importo aggiudicato"
                          : "Su " + s.priced + " di " + s.tenders + " gare"}
                    </small>
                  </span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <div className="inc-evidence">
                  {s.rows.map((r) => (
                    <AwardEvidence key={r.cig} row={r} />
                  ))}
                </div>
              </details>
            );
          })}
          {shown.length > limit && (
            <button type="button" onClick={() => setLimit(limit + 8)}>
              Mostra altri fornitori ({shown.length - limit} rimanenti)
            </button>
          )}
        </>
      )}
      <p className="inc-note">
        Gli importi indicano il valore di aggiudicazione. I pagamenti effettivi
        possono essere diversi. Escludiamo dalle somme le gare con più CIG nel
        registro, più soggetti o ruoli e i valori mancanti o pari a zero.
      </p>
      <details className="work-fold">
        <summary>Come leggiamo le ricorrenze</summary>
        <p>
          Raggruppiamo società ed enti per identificativo fiscale italiano
          valido a 11 cifre. Nomi uguali con identificativi diversi restano
          separati. Escludiamo ditte individuali, persone fisiche e
          denominazioni incerte. La copertura è parziale e la frequenza da sola
          non indica irregolarità.
        </p>
        <p>
          Incrociamo i CIG del Comune con esito di aggiudicazione e operatore
          nello stesso aggiornamento ANAC. Includiamo mandataria e mandanti dei
          raggruppamenti. Una gara può quindi comparire per più operatori. Il
          totale delle gare conta gli identificativi distinti. I numeri di
          record partono da 1 dopo l’intestazione del CSV.
        </p>
        <div className="work-links">
          {["Aggiudicatari", "Aggiudicazioni", "CIG"].map((name) => (
            <a
              key={name}
              href={
                "https://dati.anticorruzione.it/opendata/dataset/" +
                name.toLowerCase()
              }
            >
              ANAC · {name}
            </a>
          ))}
          <a href={supplierSnapshot.licenceUrl}>Elaborazione CC BY-SA 4.0</a>
        </div>
      </details>
    </section>
  );
}

export function Consulenze() {
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [repeated, setRepeated] = useState(false);
  const names = new Map<string, number>();
  for (const r of incarichiConsulenze)
    if (r.name) names.set(r.name, (names.get(r.name) ?? 0) + 1);
  const noRecords = anniConsultatiPerla.filter(
    (y) => !incarichiConsulenze.some((r) => r.year === y),
  );
  const matches = incarichiConsulenze.filter(
    (r) =>
      (!year || String(r.year) === year) &&
      (!repeated || (r.name && (names.get(r.name) ?? 0) > 1)) &&
      [r.name, r.title, r.reference, r.id].some((t) =>
        t
          ?.toLocaleLowerCase("it")
          .includes(query.trim().toLocaleLowerCase("it")),
      ),
  );
  return (
    <section aria-labelledby="inc-consulenze">
      <div className="inc-caption">
        <h2 id="inc-consulenze">Consulenti e collaboratori</h2>
        <small>Consultato il {day(perlaConsultataIl)}</small>
      </div>
      <p className="inc-note">
        {incarichiConsulenze.length} incarichi del Comune nel registro PerlaPA.{" "}
        {Array.from(names.values()).filter((n) => n > 1).length} nominativi
        compaiono più volte negli anni consultati. L’assenza di un
        identificativo impedisce di escludere omonimie. I compensi dichiarati
        possono usare unità diverse e non documentano i pagamenti.
        {noRecords.length > 0 &&
          " La consultazione non ha restituito schede per " +
            noRecords.join(", ") +
            "."}
      </p>
      <div className="inc-controls">
        <SearchBox
          value={query}
          label="Nome, attività o riferimento"
          change={setQuery}
        />
        <select
          value={year}
          aria-label="Anno di incarico"
          onChange={(e) => setYear(e.target.value)}
        >
          <option value="">Tutti gli anni</option>
          {anniConsultatiPerla.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        <button
          type="button"
          aria-pressed={repeated}
          onClick={() => setRepeated(!repeated)}
        >
          Solo nomi ripetuti
        </button>
        {(year || query || repeated) && (
          <button
            type="button"
            onClick={() => {
              setYear("");
              setQuery("");
              setRepeated(false);
            }}
          >
            Reimposta filtri
          </button>
        )}
      </div>
      <div className="inc-caption">
        <p role="status">
          {matches.length} {matches.length === 1 ? "incarico" : "incarichi"} su{" "}
          {incarichiConsulenze.length}
        </p>
      </div>
      {!matches.length && (
        <p>
          Nessun risultato nel registro per questa selezione. L’assenza di
          schede non esclude altri incarichi.
        </p>
      )}
      {matches.map((r) => (
        <article key={r.id} className="work-entry">
          {r.date ? (
            <CivicDateStamp value={r.date} compact />
          ) : (
            <small>{r.year}</small>
          )}
          <div>
            <div className="work-label">
              {r.reference ?? r.id}{" "}
              {r.name &&
                (names.get(r.name) ?? 0) > 1 &&
                " · Nome ripetuto nel registro"}
            </div>
            <h3>{r.name ?? "Nominativo non disponibile"}</h3>
            <p>{r.title}</p>
            <div className="inc-caption">
              <strong>
                {r.amount === null
                  ? "Compenso non indicato"
                  : euro.format(r.amount) + " dichiarati"}
              </strong>
              <a href={r.url} target="_blank" rel="noopener noreferrer">
                PerlaPA {r.year} <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>
      ))}
      <p className="inc-note">
        Per gli anni senza schede in PerlaPA consulta anche gli{" "}
        <a href="https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/pas/-/pas/igrid/4713">
          atti comunali <ArrowUpRight size={16} aria-hidden="true" />
        </a>
        .
      </p>
      <details className="work-fold">
        <summary>Fonte e copertura del registro</summary>
        <p>
          Dipartimento della funzione pubblica · PerlaPA, Consulenti pubblici.
          Oggetti abbreviati e nominativi come pubblicati. Il filtro dei nomi
          ripetuti confronta il testo esatto in tutti gli anni consultati.
          Nessun collegamento per nome alle gare.
        </p>
        <div className="work-links">
          {anniConsultatiPerla.map((y) => (
            <a key={y} href={perlaUrl(y)}>
              {y} · {incarichiConsulenze.filter((r) => r.year === y).length}{" "}
              schede
            </a>
          ))}
          <a href="https://www.perlapa.gov.it/cd-note-legali.html">
            CC BY-SA 4.0
          </a>
        </div>
      </details>
    </section>
  );
}
