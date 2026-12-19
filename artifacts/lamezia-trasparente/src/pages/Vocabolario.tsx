import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocation, useSearch } from "wouter";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Link2,
  List,
  PenLine,
  Search,
  X,
} from "lucide-react";
import {
  checked,
  entries,
  localities,
  readings,
  sources,
  type Entry,
  type Locality,
  type Reading,
  type Reference,
} from "@/data/vocabolario";
import {
  areas,
  dictionaryPath,
  dictionaryView,
  displayForms,
  formsIn,
  genres,
  itemKey,
  nameOf,
  parallelsFor,
  places,
  readingKeys,
  readingLabel,
  sourceUrl,
  textsFor,
  wordById,
  type Item,
} from "@/lib/vocabolario";
import "./vocabolario.css";

type Open = (item: Item) => void;

function Citation({ cite, full = false }: { cite: Reference; full?: boolean }) {
  const source = sources[cite.source];
  return (
    <a
      className="voc-cite"
      href={sourceUrl(cite)}
      target="_blank"
      rel="noopener noreferrer"
      title={source.title + " · " + cite.locator}
    >
      {full
        ? source.author +
          " · " +
          source.title +
          " · " +
          source.publication +
          " · "
        : ""}
      {cite.locator} <ArrowUpRight size={14} aria-hidden="true" />
    </a>
  );
}

function AtlasLink({ place }: { place: Locality }) {
  return (
    <a
      className="voc-cite"
      href={
        "/atlante-territoriale?luogo=" +
        encodeURIComponent(localities[place].atlas)
      }
    >
      {nameOf(place)} nell’Atlante <ArrowRight size={14} aria-hidden="true" />
    </a>
  );
}

function WordCard({ entry, open }: { entry: Entry; open: Open }) {
  const texts = textsFor(entry.id);
  const parallels = parallelsFor(entry.id);
  const related = entry.compare ? wordById.get(entry.compare) : undefined;
  const refs = entry.forms.map((f) => f.source);
  const bibliography = [
    ...new Set([...refs, ...(entry.origins ?? []).map((o) => o.source)]),
  ];
  const specific = entry.forms.some((f) => f.area !== "lametino");
  return (
    <>
      <p className="voc-label">{entry.category}</p>
      <h2>{displayForms(entry)}</h2>
      <p className="voc-italian">{entry.italian}</p>
      <p className="voc-prose">{entry.definition}</p>
      {entry.placeNamed && <AtlasLink place={entry.placeNamed} />}
      <section>
        <h3>Forme e grafie</h3>
        <dl className="voc-attestations">
          {areas.map((area) => {
            const matches = entry.forms.filter((f) => f.area === area);
            if (!matches.length && (!specific || area === "lametino"))
              return null;
            return (
              <div key={area}>
                <dt>{nameOf(area)}</dt>
                <dd>
                  {matches.length === 0 ? (
                    <span className="voc-muted">
                      {related?.forms.some((f) => f.area === area) ? (
                        <button
                          className="voc-cite"
                          onClick={() => open(related)}
                        >
                          Altra parola per «{entry.italian}» · {related.lemma} →
                        </button>
                      ) : (
                        "Da documentare"
                      )}
                    </span>
                  ) : (
                    matches.map((form, i) => (
                      <div className="voc-form" key={i}>
                        <span>
                          <b>{form.spelling}</b>{" "}
                          <small>
                            {[form.kind, form.detail]
                              .filter(Boolean)
                              .join(" · ")}
                          </small>
                        </span>
                        <Citation cite={form} />
                      </div>
                    ))
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
        {!specific && (
          <p className="voc-note">
            Le fonti non precisano in quale dei tre centri si usi questa forma.
          </p>
        )}
      </section>
      <section>
        <h3>Etimologia</h3>
        {entry.origins?.length ? (
          entry.origins.map((o, i) => (
            <div className="voc-origin" key={i}>
              <p>
                <span className="voc-muted">{o.status} · </span>
                {o.language} <em>{o.term}</em>
              </p>
              {o.note && <p>{o.note}</p>}
              <Citation cite={o} />
            </div>
          ))
        ) : (
          <p className="voc-note">
            Etimo da documentare. Le fonti citate riguardano la forma o il
            significato.
          </p>
        )}
      </section>
      {texts.length > 0 && (
        <section>
          <h3>Nei testi</h3>
          {texts.map((t) => (
            <button className="voc-cross" key={t.id} onClick={() => open(t)}>
              <span>
                <small>{readingLabel(t)}</small>
                <b>{t.title}</b>
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          ))}
        </section>
      )}
      {parallels.length > 0 && (
        <section>
          <h3>Confronti con l’italiano</h3>
          {parallels.map((t) => (
            <button className="voc-cross" key={t.id} onClick={() => open(t)}>
              <span>
                <small>
                  {t.byline} · {readingLabel(t)}
                </small>
                <b>{t.title}</b>
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          ))}
        </section>
      )}
      <section>
        <h3>Fonti della voce</h3>
        <ul className="voc-biblio">
          {bibliography.map((id) => (
            <li key={id}>
              <a
                href={sources[id].url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {sources[id].author}, <i>{sources[id].title}</i>{" "}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <small>{sources[id].publication}</small>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function TextCard({ reading, open }: { reading: Reading; open: Open }) {
  return (
    <>
      <p className="voc-label">{readingLabel(reading)}</p>
      <h2 className="voc-text-title">{reading.title}</h2>
      <p className="voc-byline">{reading.byline}</p>
      {reading.excerpt && <blockquote>«{reading.excerpt}»</blockquote>}
      <p className="voc-prose">{reading.meaning}</p>
      <section>
        {reading.area === null ? (
          <>
            <h3>Dall’italiano al dialetto</h3>
            <p className="voc-note">
              In grassetto trovi le parole usate dal poeta. Le forme dialettali
              a fianco provengono dalle fonti delle singole voci.
            </p>
          </>
        ) : (
          <h3>Parole del testo</h3>
        )}
        <div className="voc-linked-words">
          {readingKeys(reading).map((id) => {
            const entry = wordById.get(id)!;
            const spelling =
              reading.area === null
                ? reading.parallels[id]
                : [
                    ...new Set(formsIn(reading, entry).map((f) => f.spelling)),
                  ].join(" · ");
            return (
              <button key={id} onClick={() => open(entry)}>
                <span>
                  <b>{spelling}</b>{" "}
                  <small>
                    {reading.area === null ? entry.lemma : entry.italian}
                  </small>
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </section>
      <section>
        <h3>Leggi nella fonte</h3>
        <Citation cite={reading} full />
      </section>
    </>
  );
}

function saveProposal(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const lines = [...data].map(
    ([key, value]) => key + "\n" + String(value).trim(),
  );
  const url = URL.createObjectURL(
    new Blob(
      [
        "Vocabolario lametino · Proposta da verificare\n\n" +
          lines.join("\n\n"),
      ],
      { type: "text/plain;charset=utf-8" },
    ),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "proposta-vocabolario-lametino.txt";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function Proposal() {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="voc-outline" onClick={() => ref.current?.showModal()}>
        <PenLine size={16} aria-hidden="true" /> Proponi una voce
      </button>
      <dialog ref={ref} aria-labelledby="voc-propose">
        <div className="voc-bar">
          <h2 id="voc-propose">Proponi una voce</h2>
          <button aria-label="Chiudi" onClick={() => ref.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <p>
          Prepara una scheda da conservare o inviare alla redazione. Evita nomi
          di privati e testi integrali.
        </p>
        <form onSubmit={saveProposal}>
          <label>
            Parola o espressione
            <input required name="Forma dialettale" maxLength={140} />
          </label>
          <label>
            Altre grafie, se le conosci
            <input name="Varianti grafiche" maxLength={180} />
          </label>
          <label>
            Luogo d’uso
            <input
              required
              name="Luogo"
              placeholder="Centro, rione o frazione"
              maxLength={120}
            />
          </label>
          <label>
            Significato in italiano
            <input required name="Significato" maxLength={220} />
          </label>
          <label>
            Quando si dice? Aggiungi un esempio
            <textarea name="Uso ed esempio" rows={2} maxLength={500} />
          </label>
          <label>
            Fonte e periodo
            <input
              required
              name="Fonte e periodo"
              placeholder="Un ricordo di famiglia, un libro e la pagina…"
              maxLength={300}
            />
          </label>
          <label>
            Etimo, solo se hai una fonte
            <input name="Origine proposta e riferimento" maxLength={250} />
          </label>
          <button className="voc-outline" type="submit">
            <Download size={16} aria-hidden="true" /> Scarica la scheda
          </button>
          <p>
            Il modulo crea un file sul tuo dispositivo. Per proporre la voce,
            copia il contenuto nel messaggio ai{" "}
            <a href="/contatti" target="_blank" rel="noopener noreferrer">
              contatti del progetto
            </a>
            . La proposta resta da verificare.
          </p>
        </form>
      </dialog>
    </>
  );
}

function CopyLink({ item }: { item: Item }) {
  const [status, setStatus] = useState<"copied" | "manual">();
  const [url, setUrl] = useState("");
  async function copy() {
    const link = new URL(
      dictionaryPath + "/?" + itemKey(item) + "=" + item.id,
      window.location.origin,
    );
    try {
      await navigator.clipboard.writeText(link.href);
      setStatus("copied");
    } catch {
      setUrl(link.href);
      setStatus("manual");
    }
  }
  return (
    <div className="voc-copy">
      <button onClick={copy} aria-live="polite">
        {status === "copied" ? (
          <Check size={15} aria-hidden="true" />
        ) : (
          <Link2 size={15} aria-hidden="true" />
        )}
        {status === "copied" ? "Link copiato" : "Copia link"}
      </button>
      {status === "manual" && (
        <input
          readOnly
          aria-label="Link alla scheda"
          value={url}
          onFocus={(e) => e.target.select()}
        />
      )}
    </div>
  );
}

export function Vocabolario() {
  const [, navigate] = useLocation();
  const queryString = useSearch();
  const params = new URLSearchParams(queryString);
  const {
    texts,
    italian,
    comparisons,
    area,
    genre,
    query,
    letters,
    letter,
    results,
    selected,
    unavailable,
  } = dictionaryView(params);
  const position = results.findIndex((r) => r.item === selected);
  const [showIndex, setShowIndex] = useState(false);
  const card = useRef<HTMLElement>(null);
  const index = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = index.current;
    const active = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!active || !list) return;
    if (
      active.offsetTop < list.scrollTop ||
      active.offsetTop + active.offsetHeight >
        list.scrollTop + list.clientHeight
    )
      list.scrollTop = active.offsetTop - list.clientHeight / 3;
  }, [selected, showIndex, queryString]);

  function go(p: URLSearchParams, replace = false) {
    navigate(dictionaryPath + (p.size ? "?" + p : ""), { replace });
  }
  function change(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete("voce");
    next.delete("testo");
    if (texts) next.set("vista", "testi");
    if (key !== "iniziale") next.delete("iniziale");
    if (value) next.set(key, value);
    else next.delete(key);
    go(next, key === "q");
  }
  function reset(view = texts) {
    go(new URLSearchParams(view ? "vista=testi" : ""));
    setShowIndex(false);
  }
  function open(item: Item, keep = false) {
    const next = keep ? new URLSearchParams(params) : new URLSearchParams();
    next.set(itemKey(item), item.id);
    go(next);
    setShowIndex(false);
    requestAnimationFrame(() => {
      card.current?.focus({ preventScroll: true });
      const top = card.current?.getBoundingClientRect().top;
      if (top !== undefined && (top < 76 || top > window.innerHeight * 0.65))
        card.current?.scrollIntoView?.({ block: "start" });
    });
  }
  const filters = Boolean(
    comparisons || area || letter || genre || query || italian,
  );
  return (
    <div className="voc civic-wrap">
      <div className="voc-head">
        <div>
          <h1>
            Vocabolario <em>lametino</em>
          </h1>
          <p>
            Le parole di Lamezia nelle grafie delle fonti. Cerca in dialetto o
            in italiano.
          </p>
        </div>
        <Proposal />
      </div>
      <div className="voc-tools">
        <div className="voc-tabs" role="group" aria-label="Sezione">
          <button aria-pressed={!texts} onClick={() => reset(false)}>
            Parole <span>{entries.length}</span>
          </button>
          <button aria-pressed={texts} onClick={() => reset(true)}>
            Testi <span>{readings.length}</span>
          </button>
        </div>
        <label className="voc-search">
          <Search size={19} aria-hidden="true" />
          <input
            aria-label={texts ? "Cerca un testo" : "Cerca una parola"}
            type="search"
            value={query}
            onChange={(e) => change("q", e.target.value)}
            placeholder={
              texts
                ? "Titolo, autore o parola…"
                : "Es. trottola, autu, cuansulu…"
            }
          />
        </label>
        <select
          aria-label="Area di attestazione"
          value={comparisons ? "confronti" : (area ?? "")}
          onChange={(e) => change("area", e.target.value)}
        >
          <option value="">Tutte le aree</option>
          {!texts && <option value="confronti">Più centri</option>}
          {areas.map((a) => (
            <option key={a} value={a}>
              {a === "lametino" ? "Senza zona" : nameOf(a)}
            </option>
          ))}
        </select>
        {texts ? (
          <select
            aria-label="Genere del testo"
            value={genre ?? ""}
            onChange={(e) => change("genere", e.target.value)}
          >
            <option value="">Tutti i generi</option>
            {genres.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        ) : (
          <select
            aria-label="Ordine dell’indice"
            value={italian ? "italiano" : ""}
            onChange={(e) => change("ordine", e.target.value)}
          >
            <option value="">Dialetto A–Z</option>
            <option value="italiano">Italiano A–Z</option>
          </select>
        )}
      </div>
      <div
        className="voc-alphabet"
        role="group"
        aria-label="Iniziale nell’indice"
      >
        <button aria-pressed={!letter} onClick={() => change("iniziale", "")}>
          Tutte
        </button>
        {letters.map((l) => (
          <button
            key={l}
            aria-pressed={letter === l}
            onClick={() => change("iniziale", letter === l ? "" : l)}
          >
            {l}
          </button>
        ))}
        {filters && (
          <button className="voc-clear" onClick={() => reset()}>
            <X size={14} aria-hidden="true" /> Azzera filtri
          </button>
        )}
      </div>
      {unavailable && (
        <p role="status">
          La scheda richiesta non è tra i risultati.{" "}
          <button className="voc-cite" onClick={() => reset()}>
            Torna alla raccolta
          </button>
        </p>
      )}
      {selected ? (
        <div className="voc-layout">
          <div className="voc-index">
            <div className="voc-bar">
              <span role="status">
                {results.length === 1
                  ? "1 risultato"
                  : results.length + " risultati"}
              </span>
              <button
                className="voc-index-toggle"
                aria-expanded={showIndex}
                aria-controls="voc-index"
                onClick={() => setShowIndex(!showIndex)}
              >
                <List size={17} aria-hidden="true" />
                {showIndex ? "Chiudi indice" : "Apri indice"}
              </button>
            </div>
            <div
              id="voc-index"
              className="voc-list"
              data-open={showIndex}
              ref={index}
            >
              {results.map(({ item, label, sub }) => (
                <button
                  key={item.id}
                  aria-current={item === selected}
                  onClick={() => open(item, true)}
                >
                  <span>{label}</span>
                  <small>{sub}</small>
                </button>
              ))}
            </div>
          </div>
          <article
            className="voc-card"
            tabIndex={-1}
            ref={card}
            aria-label="Scheda selezionata"
          >
            <div className="voc-bar">
              <div className="voc-step">
                <button
                  disabled={position <= 0}
                  aria-label="Scheda precedente"
                  onClick={() => open(results[position - 1].item, true)}
                >
                  <ChevronLeft size={17} aria-hidden="true" />
                </button>
                <span>
                  {position + 1} di {results.length}
                </span>
                <button
                  disabled={position === results.length - 1}
                  aria-label="Scheda successiva"
                  onClick={() => open(results[position + 1].item, true)}
                >
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
              </div>
              <CopyLink key={selected.id} item={selected} />
            </div>
            {"genre" in selected ? (
              <TextCard reading={selected} open={open} />
            ) : (
              <WordCard entry={selected} open={open} />
            )}
          </article>
        </div>
      ) : (
        <div className="voc-empty">
          {area === "eufemia" ? (
            <>
              <h2>Le voci di Sant’Eufemia</h2>
              <p role="status">
                La raccolta non contiene ancora {texts ? "testi" : "parole"} di
                cui si possa documentare l’uso specifico a Sant’Eufemia. Il nome
                del luogo compare nelle fonti, ma da solo non identifica la
                parlata.
              </p>
              <p>
                Nodari segnala un tratto di pronuncia locale per la doppia l
                latina. Per attribuire una singola parola cerchiamo esempi con
                il luogo d’uso, il periodo e una fonte.
              </p>
              <Citation
                cite={{
                  source: "nodari",
                  locator: "Nodari, § 7.2.2, p. 129",
                  page: 129,
                }}
              />
              <button
                className="voc-cross"
                onClick={() => open(wordById.get("santafhemia")!)}
              >
                Il toponimo Santafhémia{" "}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <h2>Nessun risultato</h2>
              <p role="status">
                Prova una grafia più breve o cerca il significato in italiano.
              </p>
            </>
          )}
          <button className="voc-outline" onClick={() => reset()}>
            Mostra {texts ? "tutti i testi" : "tutte le parole"}
          </button>
        </div>
      )}
      <details className="voc-method">
        <summary>
          <BookOpen size={18} aria-hidden="true" /> Come leggere il vocabolario
          · {Object.keys(sources).length} fonti
        </summary>
        <p>
          Prima raccolta, verificata il{" "}
          {new Date(checked + "T12:00:00Z").toLocaleDateString("it-IT", {
            dateStyle: "long",
          })}
          . La forma in testa alla scheda serve a trovare la parola e non
          stabilisce un’ortografia ufficiale. Le grafie originali compaiono
          accanto ai riferimenti.
        </p>
        <p>
          Nicastro, Sambiase e Sant’Eufemia indicano l’area documentata.
          «Lametino» raccoglie gli usi senza una localizzazione più precisa. Una
          lacuna riguarda le fonti disponibili e non esclude che una parola si
          usi anche altrove.
        </p>
        <p>
          Una testimonianza riporta la percezione di chi ha risposto a un
          questionario. Un testo conserva un uso scritto. Per l’origine
          distinguiamo analisi linguistiche, ipotesi e confronti con l’italiano.
          Le sintesi dei testi sono redazionali. I confronti con le poesie in
          italiano rimandano alle voci del vocabolario e restano fuori dai
          conteggi delle attestazioni dialettali e dai filtri per area.
        </p>
        <ul className="voc-biblio">
          {Object.values(sources).map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.author}, <i>{s.title}</i>{" "}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <small>{s.publication}</small>
            </li>
          ))}
        </ul>
        <div className="voc-atlas">
          {places.map((p) => (
            <AtlasLink key={p} place={p} />
          ))}
        </div>
      </details>
    </div>
  );
}
