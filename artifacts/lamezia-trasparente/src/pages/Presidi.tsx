import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearch, useLocation } from "wouter";
import {
  ArrowDownToLine,
  ArrowUpRight,
  ArrowUp,
  ChevronRight,
  Search,
  ExternalLink,
  RotateCcw,
  Link2,
  Check,
} from "lucide-react";
import { withPublicBasePath } from "@/lib/publicBasePath";
import {
  funzioni,
  nature,
  type Edizione,
  type Misura,
} from "@/lib/presidi/tipi";
import { normalizza, osservazioni, type Quadro } from "@/lib/presidi/quadro";
import { riscontri } from "@/lib/presidi/riscontri";
import "./presidi.css";

const indirizzo = withPublicBasePath("/data/presidi.json");
const numero = (n: number) =>
  n.toLocaleString("it-IT", { maximumFractionDigits: 2 });
const data = (giorno: string) =>
  giorno
    ? new Date(giorno + "T00:00:00Z").toLocaleDateString("it-IT", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "Data non indicata";
const percentuale = (n: number | null) =>
  n === null
    ? "n.d."
    : (100 * n).toLocaleString("it-IT", { maximumFractionDigits: 1 }) + "%";

function Fonte({ url, children }: { url: string; children: ReactNode }) {
  if (/^\/(?!\/)/.test(url))
    return (
      <Link href={url}>
        {children} <ArrowUpRight size={14} />
      </Link>
    );
  if (!/^https:\/\//.test(url)) return <span>{children}</span>;
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {children} <ExternalLink size={13} />
    </a>
  );
}

function SerieMisure({ misure }: { misure: Misura[] }) {
  const gruppi = new Map<string, Misura[]>();
  for (const m of misure) {
    const key = [m.titolo, m.fonte, m.unita].join("|");
    gruppi.set(key, [...(gruppi.get(key) ?? []), m]);
  }
  return (
    <>
      {Array.from(gruppi, ([chiave, righe]) => {
        const m = righe[0];
        const max = Math.max(...righe.map((r) => r.valore), 1);
        return (
          <section className="pr-misure" key={chiave}>
            <h4>{m.titolo}</h4>
            {righe.map((r) => (
              <div key={r.periodo} className="pr-dato">
                <span>{r.periodo}</span>
                <strong>
                  {numero(r.valore)}
                  {r.totale !== null && " / " + numero(r.totale)} {r.unita}
                </strong>
                {r.totale !== null && <b>{percentuale(r.valore / r.totale)}</b>}
                {(r.totale !== null || righe.length > 1) && (
                  <div aria-hidden className="pr-bar">
                    <i
                      style={{
                        width: (100 * r.valore) / (r.totale ?? max) + "%",
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
            <small>
              <Fonte url={m.url}>{m.fonte}</Fonte> · {data(m.osservata)}
            </small>
            {righe.length === 1 ? (
              <p>{m.limite}</p>
            ) : (
              <details>
                <summary>Campioni e limiti per anno</summary>
                {righe.map((r) => (
                  <p key={r.periodo}>
                    <b>{r.periodo}</b> · {r.limite}
                  </p>
                ))}
              </details>
            )}
            {m.riferimenti?.length ? (
              <details>
                <summary>Riferimenti puntuali ({m.riferimenti.length})</summary>
                {m.riferimenti.map((r, i) => (
                  <p key={i}>
                    <Fonte url={r.url}>{r.titolo}</Fonte> · {data(r.data)}
                  </p>
                ))}
              </details>
            ) : null}
          </section>
        );
      })}
    </>
  );
}

function Esiti({ q }: { q: Quadro }) {
  return (
    <section className="pr-esiti">
      <h3>Verifiche per requisito</h3>
      {!q.esiti.length && (
        <p>
          {q.s.natura === "obbligo"
            ? "Conformità non determinata. Nessun fascicolo valutato con doppia lettura."
            : "Nessun giudizio di conformità su questa misura volontaria."}{" "}
          Maturità organizzativa non valutata.
        </p>
      )}
      {q.esiti.map((v, i) => (
        <div key={i}>
          <h4>
            {v.requisito} · {v.periodo}
          </h4>
          <p>
            {v.unita} · {v.applicabilita} ·{" "}
            {v.conformita ?? "Misura volontaria"} ·{" "}
            {v.maturita === null
              ? "Maturità non valutata"
              : "Maturità " + v.maturita + "/4"}
          </p>
          <p>
            <Fonte url={v.fonte}>
              {v.accertamento
                ? v.accertamento.autorita + " · " + v.accertamento.estremi
                : "Fonte della verifica"}
            </Fonte>{" "}
            · {data(v.osservata)}
          </p>
          <p>
            {v.fatto} {v.criticita} {v.lacuna} {v.motivazioneMaturita}
          </p>
          <details>
            <summary>Applicabilità e seguito</summary>
            <p>
              {v.regola} {v.competenza} {v.eccezioni} {v.spiegazioni}
            </p>
            <p>
              Evento del {data(v.evento)} · termine{" "}
              {v.termine ? data(v.termine) : "da verificare"}
            </p>
            <p>
              {v.responsabile} · {v.rimedio}
            </p>
            {v.seguito && (
              <p>
                <Fonte url={v.seguito.fonte}>{data(v.seguito.data)}</Fonte> ·{" "}
                {v.seguito.riscontro}
              </p>
            )}
            {!!v.agenda.length && (
              <>
                <h4>Calendario indicativo del riesame</h4>
                {v.agenda.map((t) => (
                  <p key={t.data}>
                    {data(t.data)} · {t.azione}
                  </p>
                ))}
              </>
            )}
          </details>
        </div>
      ))}
      {q.indicatori.map((v, i) => (
        <details key={i}>
          <summary>
            {v.periodo} · {v.requisito} · copertura {percentuale(v.copertura)}
          </summary>
          <p>
            Unità maturate {v.N ?? "ignote"} · osservabili {v.osservabili} ·
            positive {v.positive} · negative {v.negative} · indeterminate fra
            quelle censite {v.indeterminate}.
          </p>
          <p>
            Attuazione tra osservabili {percentuale(v.attuazione)} · intervallo
            sull’insieme {v.intervallo?.map(percentuale).join(" – ") ?? "n.d."}.
          </p>
        </details>
      ))}
      {!!q.storico.length && (
        <details>
          <summary>Versioni precedenti</summary>
          {q.storico.map((v, i) => (
            <p key={i}>
              <Fonte url={v.fonte}>
                {v.requisito} · {data(v.osservata)}
              </Fonte>{" "}
              · {v.conformita} · {v.fatto}
            </p>
          ))}
        </details>
      )}
    </section>
  );
}

function Dettaglio({ q }: { q: Quadro }) {
  const { s, misure, documenti, rubriche } = q;
  const [copiato, setCopiato] = useState(false);
  const url = withPublicBasePath("/presidi/") + "?scheda=" + s.id;
  return (
    <>
      <div className="pr-line">
        <span className="pr-kicker">
          {s.id} · {s.funzione}
        </span>
        <a
          className="pr-copy"
          href={url}
          onClick={async (e) => {
            if (!navigator.clipboard) return;
            e.preventDefault();
            try {
              await navigator.clipboard.writeText(
                new URL(url, window.location.origin).href,
              );
              setCopiato(true);
            } catch {
              window.location.assign(url);
            }
          }}
        >
          {copiato ? <Check size={14} /> : <Link2 size={14} />}{" "}
          {copiato ? "Link copiato" : "Copia link"}
        </a>
      </div>
      <h2>{s.domanda}</h2>
      <p className="pr-atteso">
        <b>{nature[s.natura]}</b> · {s.presidio}
      </p>
      <details className="pr-base">
        <summary>Quando si applica e chi ne risponde</summary>
        <dl>
          <dt>Condizioni</dt>
          <dd>{s.quando}</dd>
          <dt>Competenza</dt>
          <dd>{s.responsabile}</dd>
          <dt>Riferimento</dt>
          <dd>{s.fonte}</dd>
          <dt>Verifica</dt>
          <dd>{s.cadenza}</dd>
        </dl>
      </details>
      <h3>Cosa risulta a Lamezia</h3>
      {!q.tracce && (
        <p className="pr-caveat">
          {q.interno
            ? "La verifica richiede fonti interne o riservate. Restano osservabili le regole pubbliche e gli eventuali resoconti aggregati."
            : "Nelle fonti esaminate manca un riscontro specifico. L’attuazione resta da verificare."}
        </p>
      )}
      {!!documenti.length && (
        <ol className="pr-time">
          {documenti.map((f) => (
            <li key={f.url}>
              <small>
                {f.data ? data(f.data) : "Pagina senza data verificata"} ·{" "}
                {f.tipo === "rilievo"
                  ? "Rilievo dell’autorità"
                  : f.tipo === "organizzazione"
                    ? "Criticità riferita dal Comune"
                    : "Fonte pubblica"}
              </small>
              <h4>
                <Fonte url={f.url}>{f.titolo}</Fonte>
              </h4>
              <p>{f.fatto}</p>
              <p className="pr-muted">{f.limite}</p>
              <small>Fonte consultata il {data(f.osservata)}</small>
            </li>
          ))}
        </ol>
      )}
      {documenti.map(
        (f) =>
          f.seguito && (
            <div key={f.url} className="pr-seguito">
              <b>Seguito da verificare</b>
              <p>{f.seguito}</p>
            </div>
          ),
      )}
      {!!misure.length && (
        <>
          <h3>Indicatori descrittivi</h3>
          <SerieMisure misure={misure} />
        </>
      )}
      {!!rubriche.length && (
        <section className="pr-at">
          <h3>Amministrazione trasparente</h3>
          {rubriche.map((f) => (
            <details key={f.id}>
              <summary>
                {f.titolo} ·{" "}
                {f.tentativo?.totale == null
                  ? "lettura non disponibile"
                  : f.tentativo.totale + " in elenco"}
                {f.delta !== null && f.tentativo?.totale != null
                  ? " (" + (f.delta > 0 ? "+" : "") + f.delta + ")"
                  : ""}
              </summary>
              <p>
                <Fonte url={f.url}>Apri la rubrica comunale</Fonte>
              </p>
              {f.letture.map((l) => (
                <p key={l.data}>
                  {data(l.data)} · {l.totale ?? "Lettura non disponibile"}
                </p>
              ))}
              {f.precedente && (
                <p>
                  Variazione tra le ultime due letture valide, dal{" "}
                  {data(f.precedente.data)} al {data(f.ultima.data)}.
                </p>
              )}
            </details>
          ))}
          <small>
            Il conteggio riguarda solo l’elenco della rubrica. Anche con zero
            risultati possono esistere testi, allegati o pubblicazioni in altri
            archivi.
          </small>
        </section>
      )}
      <section className="pr-test">
        <h3>Come verificare il controllo</h3>
        <dl>
          <dt>Vulnerabilità</dt>
          <dd>{s.rischio}</dd>
          <dt>Fonti pubbliche da cercare</dt>
          <dd>
            {s.documenti} · {s.accesso}
          </dd>
          {riscontri[s.id] && (
            <>
              <dt>Riscontro interno</dt>
              <dd>
                {riscontri[s.id]} Questi dati restano presso gli uffici
                competenti.
              </dd>
            </>
          )}
          <dt>Unità di analisi</dt>
          <dd>{s.unita}</dd>
          <dt>Segnale da verificare</dt>
          <dd>{s.segnale}</dd>
          <dt>Limite</dt>
          <dd>{s.limite}</dd>
        </dl>
      </section>
      <Esiti q={q} />
      <div className="pr-next">
        <h3>Possibile risposta amministrativa</h3>
        <p>{s.risposta}</p>
        <h3>La domanda al Comune</h3>
        <p>{s.conto}</p>
        {!q.interno && (
          <Link href="/accesso-civico">
            Guida all’accesso civico <ArrowUpRight size={15} />
          </Link>
        )}
      </div>
      <a className="pr-back" href="#elenco-presidi">
        <ArrowUp size={15} /> Torna alle schede
      </a>
    </>
  );
}

const gruppi = [
  ["Tutte", (_: Quadro) => true],
  ["Rilievi delle autorità", (q: Quadro) => q.autorita],
  [
    "Inadempimenti accertati",
    (q: Quadro) => q.esiti.some((v) => v.conformita === "non conforme"),
  ],
  ["Criticità organizzative", (q: Quadro) => q.organizzazione],
  ["Carenze informative", (q: Quadro) => q.carenza],
  ["Verifiche interne", (q: Quadro) => q.interno],
  ["Indicatori calcolati", (q: Quadro) => q.misure.length > 0],
] as const;

export function Quaderno({ d }: { d: Edizione }) {
  const [testo, cerca] = useState("");
  const [area, funzione] = useState("");
  const [natura, impostaNatura] = useState("");
  const [gruppo, filtra] = useState(0);
  const [, navigate] = useLocation();
  const search = useSearch();
  const codice = new URLSearchParams(search).get("scheda");
  const box = useRef<HTMLElement>(null);
  const elenco = useRef<HTMLDivElement>(null);
  const tutte = useMemo(
    () =>
      d.schede
        .map((s) => osservazioni(d, s))
        .sort(
          (a, b) =>
            Number(b.autorita) - Number(a.autorita) ||
            Number(b.organizzazione) - Number(a.organizzazione),
        ),
    [d],
  );
  const righe = tutte.filter(
    (q) =>
      gruppi[gruppo][1](q) &&
      (!natura || q.s.natura === natura) &&
      (!area || q.s.id.startsWith(area + "-")) &&
      (!testo ||
        normalizza(
          [
            ...Object.values(q.s),
            ...q.documenti.map((f) => f.titolo + " " + f.fatto),
            ...q.misure.map((m) => m.titolo),
          ].join(" "),
        ).includes(normalizza(testo))),
  );
  const attiva =
    righe.find((q) => q.s.id === codice) ??
    righe.find((q) => q.autorita) ??
    righe[0];
  useEffect(() => {
    const lista = elenco.current;
    const selezionata = lista?.querySelector("button[aria-current]");
    if (!lista || !selezionata) return;
    const r = selezionata.getBoundingClientRect();
    const l = lista.getBoundingClientRect();
    if (r.top < l.top || r.bottom > l.bottom) lista.scrollTop += r.top - l.top;
  }, [attiva, righe.length]);
  const recente = d.serie.letture
    .map((l) => l.data)
    .sort()
    .at(-1);
  const valide = d.serie.letture.filter(
    (l) => l.data === recente && l.totale !== null,
  ).length;
  function reset() {
    cerca("");
    funzione("");
    impostaNatura("");
    filtra(0);
    navigate("/presidi", { replace: true });
  }
  return (
    <div className="civic-wrap presidi">
      <div className="pr-intro">
        <div>
          <div className="pr-kicker">Lamezia Terme · Monitor civico</div>
          <h1 className="civic-title">Presìdi comunali</h1>
          <p className="civic-intro-text">
            Quali controlli spettano al Comune? Confronta gli atti disponibili
            con gli obblighi, le scelte possibili e le risposte ancora da
            verificare.
          </p>
        </div>
        <div className="pr-edizione">
          <strong>
            {tutte.length} schede · {Object.keys(funzioni).length} funzioni
          </strong>
          <span>
            Rubriche lette {valide} su {d.serie.fonti.length} ·{" "}
            {recente ? data(recente) : "data non disponibile"}
          </span>
          <a href={indirizzo} download="lamezia-presidi.json">
            <ArrowDownToLine size={16} /> Scarica dati e fonti
          </a>
        </div>
      </div>
      <details className="pr-metodo">
        <summary>Come leggere i risultati</summary>
        <p>
          Le schede applicano il repertorio v{d.versione} del manuale{" "}
          <i>
            La responsabilità degli enti locali nel contrasto alla criminalità
            organizzata
          </i>
          , §§ 9–10. La norma va verificata alla data di ogni fatto. Le cadenze
          di osservazione sono indicazioni di metodo, salvo i termini previsti
          dalla disciplina applicabile.
        </p>
        <p>
          <b>Conformità.</b> Si valuta un requisito per volta, dopo aver
          verificato competenza, eccezioni e termine. Un inadempimento richiede
          un accertamento documentato. I rilievi delle autorità sono riportati
          nel loro perimetro storico. I dati non misurano infiltrazioni o
          responsabilità individuali.
        </p>
        <p>
          {d.attuali.length ? (
            <>
              Requisiti esaminati con doppia lettura, per unità e periodo ·{" "}
              {d.attuali.length}. Inadempimenti accertati nel campione ·{" "}
              {d.attuali.filter((v) => v.conformita === "non conforme").length}.
            </>
          ) : (
            <b>
              Inadempimenti accertati nel campione · dato non disponibile.
              Nessun fascicolo ha ancora ricevuto la doppia lettura.
            </b>
          )}
        </p>
        <p>
          <b>Organizzazione.</b> Una criticità richiede un riscontro sul
          funzionamento di un ufficio. La maturità, se valutata, va da 0
          (assenza accertata) a 4 (riesame), passando per disegno, attuazione e
          calibrazione. Non si sommano i livelli.
        </p>
        <p>
          <b>Evidenze.</b> “Da documentare” indica una lacuna dell’osservatorio.
          Le verifiche interne e riservate restano separate. Un indicatore è un
          punto di partenza. Ogni data riguarda la propria fonte, le categorie
          possono sovrapporsi e le letture non disponibili non valgono zero.
        </p>
        <p>
          Edizione del {data(d.generata)}. Dati ANAC rielaborati su licenza{" "}
          <Fonte url="https://creativecommons.org/licenses/by-sa/4.0/">
            CC BY-SA 4.0
          </Fonte>
          . <Link href="/metodologia">Metodo del progetto</Link>
        </p>
      </details>
      <div className="pr-tabs" role="group" aria-label="Tipo di riscontro">
        {gruppi.map(([nome, test], i) =>
          nome === "Inadempimenti accertati" &&
          !d.attuali.some(
            (v) =>
              v.conformita !== null &&
              (v.conformita === "conforme" || v.conformita === "non conforme"),
          ) ? null : (
            <button
              type="button"
              key={nome}
              aria-pressed={i === gruppo}
              onClick={() => filtra(i)}
            >
              {nome} <b>{tutte.filter(test).length}</b>
            </button>
          ),
        )}
      </div>
      <div id="elenco-presidi" className="pr-controls">
        <label>
          <Search size={17} />
          <input
            aria-label="Cerca fra le schede"
            value={testo}
            onChange={(e) => cerca(e.target.value)}
            placeholder="Cerca per tema, atto o codice"
          />
        </label>
        <select
          aria-label="Funzione comunale"
          value={area}
          onChange={(e) => funzione(e.target.value)}
        >
          <option value="">Tutte le funzioni</option>
          {Object.entries(funzioni).map(([id, f]) => (
            <option key={id} value={id}>
              {f}
            </option>
          ))}
        </select>
        <select
          aria-label="Natura della misura"
          value={natura}
          onChange={(e) => impostaNatura(e.target.value)}
        >
          <option value="">Tutte le misure</option>
          {Object.entries(nature).map(([id, n]) => (
            <option key={id} value={id}>
              {n}
            </option>
          ))}
        </select>
        <button onClick={reset} type="button">
          <RotateCcw size={15} /> Azzera
        </button>
      </div>
      {!attiva ? (
        <p className="pr-nulla" role="status">
          Nessuna scheda per questi filtri.{" "}
          <button onClick={reset}>Mostra tutte</button>
        </p>
      ) : (
        <div className="pr-layout">
          <aside aria-label="Schede per funzione">
            <div className="pr-line">
              <b role="status">
                {righe.length} {righe.length === 1 ? "scheda" : "schede"}
              </b>{" "}
              <span>Per funzione</span>
            </div>
            <div ref={elenco} className="pr-list">
              {righe.map(({ s, stato }) => (
                <button
                  type="button"
                  key={s.id}
                  aria-current={attiva.s.id === s.id ? "true" : undefined}
                  aria-controls="scheda-presidio"
                  onClick={() => {
                    navigate("/presidi?scheda=" + s.id);
                    requestAnimationFrame(() => {
                      box.current?.focus({ preventScroll: true });
                      box.current?.scrollIntoView({ block: "start" });
                    });
                  }}
                >
                  <small>
                    {s.id} · {s.funzione}
                  </small>
                  <strong>{s.titolo}</strong>
                  <span>{stato}</span>
                  <ChevronRight size={17} />
                </button>
              ))}
            </div>
          </aside>
          <article
            id="scheda-presidio"
            tabIndex={-1}
            ref={box}
            aria-label={attiva.s.titolo}
          >
            <Dettaglio key={attiva.s.id} q={attiva} />
          </article>
        </div>
      )}
    </div>
  );
}

export function Presidi() {
  const {
    data: d,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["presidi", indirizzo],
    queryFn: async ({ signal }) => {
      const res = await fetch(indirizzo, { signal });
      if (!res.ok) throw Error();
      const d: Edizione = await res.json();
      if (d.versione !== "0.4" || !d.schede?.length) throw Error();
      return d;
    },
  });
  if (!d)
    return (
      <div className="civic-wrap presidi" role="status">
        {isError ? (
          <>
            Dati dei presìdi non disponibili.{" "}
            <button onClick={() => refetch()}>Riprova</button>
          </>
        ) : (
          "Caricamento delle schede…"
        )}
      </div>
    );
  return <Quaderno d={d} />;
}
