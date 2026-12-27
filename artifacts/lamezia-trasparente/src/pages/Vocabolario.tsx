import {
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type Ref,
} from "react";
import { Link, useLocation, useSearch } from "wouter";
import { stories } from "@/data/leggende";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BookOpenText,
  BookA,
  MessagesSquare,
  LibraryBig,
  MapPin,
  ArrowDownAZ,
  ChevronDown,
  ScrollText,
  Shuffle,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Link2,
  SlidersHorizontal,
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
  sayings,
  sayingGenres,
  topics,
  sourceUrl,
  textsFor,
  wordById,
  type Item,
} from "@/lib/vocabolario";
import { poems } from "@/data/poesie";
import { periodOfWord, traceHref, tracesLinkedTo } from "@/data/tracce";
import { SaveButton } from "@/components/favorites/SaveButton";
import { favoriteKeyOf } from "@/lib/favoriteItems";
import panorama from "@/assets/lessico.webp";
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

function AtlasLink({
  place,
  compact = false,
}: {
  place: Locality;
  compact?: boolean;
}) {
  return (
    <a
      className={compact ? "voc-place" : "voc-cite"}
      aria-label={nameOf(place) + " nell’Atlante"}
      title={compact ? nameOf(place) + " nell’Atlante" : undefined}
      href={
        "/atlante-territoriale?luogo=" +
        encodeURIComponent(localities[place].atlas)
      }
    >
      {compact ? (
        <>
          <MapPin size={15} aria-hidden />
          {nameOf(place)}
        </>
      ) : (
        <>
          {nameOf(place)} nell’Atlante <ArrowRight size={14} aria-hidden />
        </>
      )}
    </a>
  );
}

// These illustrations identify specific readings. The texts and credits always
// come from the same register as the alphabetical index.
const suggestions = ["rosa-costabile", "vendemmia", "trottole"].flatMap((id) =>
  readings.filter((t) => t.id === id),
);

function ReadingShelf({ open }: { open: Open }) {
  return (
    <section className="voc-shelf" aria-labelledby="voc-shelf-title">
      <h2 id="voc-shelf-title">Dalle parole ai testi</h2>
      <div>
        {suggestions.map((t) => (
          <button key={t.id} onClick={() => open(t)}>
            <span className="voc-engraving" data-reading={t.id} aria-hidden />
            <span>
              <small>{readingLabel(t)}</small>
              <strong>{t.title}</strong>
              {t.byline}
            </span>
            <ArrowRight size={17} aria-hidden />
          </button>
        ))}
      </div>
    </section>
  );
}

// Only mark a single insertion in an explicitly attested local variant.
function Variant({ base, spelling }: { base: string; spelling: string }) {
  const letters = Array.from(spelling);
  if (letters.length !== Array.from(base).length + 1) return <>{spelling}</>;
  const i = letters.findIndex(
    (_, k) =>
      letters
        .slice(0, k)
        .concat(letters.slice(k + 1))
        .join("") === base,
  );
  return i < 0 ? (
    <>{spelling}</>
  ) : (
    <>
      {letters.slice(0, i).join("")}
      <u>{letters[i]}</u>
      {letters.slice(i + 1).join("")}
    </>
  );
}

function WordCard({ entry, open }: { entry: Entry; open: Open }) {
  const texts = textsFor(entry.id);
  const layer = periodOfWord(entry.id);
  const relatedPoems = poems.filter((poem) =>
    (poem.dictionary ? poem.comparisons : poem.words)?.includes(entry.id),
  );
  const parallels = parallelsFor(entry.id);
  const related = entry.compare ? wordById.get(entry.compare) : undefined;
  const senses = entries.filter(
    (e) => e.lemma === entry.lemma && e.id !== entry.id,
  );
  const refs = entry.forms.map((f) => f.source);
  const bibliography = [
    ...new Set([...refs, ...(entry.origins ?? []).map((o) => o.source)]),
  ];
  const specific = entry.forms.some((f) => f.area !== "lametino");
  return (
    <>
      <div className="voc-lemma">
        <h2 aria-label={displayForms(entry)}>{entry.lemma}</h2>
        <p className="voc-italian">{entry.italian}</p>
      </div>
      <p className="voc-prose">{entry.definition}</p>
      {senses.map((sense) => (
        <button
          className="voc-cross"
          key={sense.id}
          onClick={() => open(sense)}
        >
          <span>
            <small>Altro significato di {entry.lemma}</small>
            <b>{sense.italian}</b>
          </span>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      ))}
      {!specific && related && (
        <button className="voc-cross" onClick={() => open(related)}>
          <span>
            <small>Altra parola per «{entry.italian}»</small>
            <b>{related.lemma}</b>
          </span>
          <ArrowRight size={18} aria-hidden="true" />
        </button>
      )}
      {entry.placeNamed && <AtlasLink place={entry.placeNamed} />}
      <section>
        <h3>{specific ? "Varianti locali" : "Forme e grafie"}</h3>
        <dl className="voc-attestations">
          {areas.map((area) => {
            const matches = entry.forms.filter((f) => f.area === area);
            if (!matches.length && (!specific || area === "lametino"))
              return null;
            return (
              <div key={area}>
                <dt>
                  {area === "lametino" ? (
                    nameOf(area)
                  ) : (
                    <AtlasLink place={area} compact />
                  )}
                </dt>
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
                          <b>
                            {form.detail === "Variante locale" ? (
                              <Variant
                                base={entry.lemma}
                                spelling={form.spelling}
                              />
                            ) : (
                              form.spelling
                            )}
                          </b>{" "}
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
        {layer && (
          <a className="voc-cite" href={"/tracce/#" + layer.id}>
            Tracce del Lametino · {layer.name} →
          </a>
        )}
      </section>
      {tracesLinkedTo("/vocabolario/?voce=" + entry.id).map(({ sight }) => (
        <a key={sight.id} className="voc-cite" href={traceHref(sight.id)}>
          Traccia storica · {sight.title} →
        </a>
      ))}
      {stories
        .filter((s) => s.word?.id === entry.id)
        .map((s) => (
          <a
            key={s.id}
            className="voc-cross"
            href={"/leggende/?storia=" + s.id}
          >
            <span>
              <small>
                {s.genre} · {s.place}
              </small>
              <b>{s.title}</b>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </a>
        ))}
      {texts.length > 0 && (
        <section>
          <h3>Nei testi</h3>
          {texts.map((t) => (
            <div key={t.id}>
              <button className="voc-cross" onClick={() => open(t)}>
                <span>
                  <small>{readingLabel(t)}</small>
                  <b>{t.saying ? t.excerpt : t.title}</b>
                  {t.saying && <small>{t.saying.translation}</small>}
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              {t.genre === "Poesia" && (
                <a
                  className="voc-cite"
                  aria-label={"Leggi nell’antologia · " + t.title}
                  href={"/poesie/?testo=" + encodeURIComponent(t.id)}
                >
                  Leggi nell’antologia →
                </a>
              )}
            </div>
          ))}
        </section>
      )}
      {relatedPoems.length > 0 && (
        <section>
          <h3>Altre poesie</h3>
          {relatedPoems.map((poem) => (
            <a
              className="voc-cross"
              key={poem.id}
              href={"/poesie/?testo=" + encodeURIComponent(poem.id)}
            >
              <span>
                <small>
                  {poem.author ?? "Firma non indicata"} · Per confronto
                </small>
                <b>{poem.title}</b>
              </span>
              <ArrowRight size={18} aria-hidden />
            </a>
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
      {reading.saying ? (
        <div className="voc-saying">
          <h2>«{reading.excerpt}»</h2>
          <p lang="it">{reading.saying.translation}</p>
        </div>
      ) : (
        <div className="voc-reading-heading">
          <div>
            <h2 className="voc-text-title">{reading.title}</h2>
            <p className="voc-byline">{reading.byline}</p>
          </div>
          {suggestions.includes(reading) && (
            <span
              className="voc-engraving"
              data-reading={reading.id}
              aria-hidden
            />
          )}
        </div>
      )}
      {reading.genre === "Poesia" && (
        <a
          className="voc-cite"
          href={"/poesie/?testo=" + encodeURIComponent(reading.id)}
        >
          Le poesie del Lametino <ArrowRight size={16} aria-hidden />
        </a>
      )}
      {!reading.saying && reading.excerpt && (
        <blockquote>«{reading.excerpt}»</blockquote>
      )}

      <p className="voc-prose">{reading.meaning}</p>
      {reading.saying && (
        <div className="voc-example">
          <h3>
            Quando si dice? <small>Esempio</small>
          </h3>
          <p>{reading.saying.example}</p>
        </div>
      )}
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
        {reading.saying && <p className="voc-byline">{reading.byline}</p>}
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

function Proposal({
  proverbs,
  eufemia,
  dialogRef,
  onOpen,
}: {
  proverbs: boolean;
  eufemia: boolean;
  dialogRef: Ref<HTMLDialogElement>;
  onOpen: () => void;
}) {
  const title = proverbs ? "Proponi un detto" : "Proponi una voce";

  return (
    <>
      <button
        className="voc-propose"
        onClick={onOpen}
        aria-label={title}
        title={title}
      >
        <PenLine size={16} aria-hidden="true" />{" "}
        <span>
          Proponi
          <span className="voc-long">
            {proverbs ? " un detto" : " una voce"}
          </span>
        </span>
      </button>
      <dialog ref={dialogRef} aria-labelledby="voc-propose">
        <div className="voc-bar">
          <h2 id="voc-propose">{title}</h2>
          <button
            aria-label="Chiudi"
            onClick={(e) => e.currentTarget.closest("dialog")?.close()}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <p>
          Prepara una scheda da conservare o inviare alla redazione. Evita nomi
          di privati e testi integrali.
        </p>
        <form key={proverbs ? "detto" : "voce"} onSubmit={saveProposal}>
          <label>
            {proverbs ? "Come si dice a casa tua?" : "Parola o espressione"}
            <input
              required
              name="Forma dialettale"
              maxLength={proverbs ? 320 : 140}
            />
          </label>
          <label>
            Altre grafie, se le conosci
            <input name="Varianti grafiche" maxLength={180} />
          </label>
          {eufemia ? (
            <label>
              Dove hai sentito il detto?
              <select name="Luogo" required defaultValue="">
                <option value="" disabled>
                  Scegli il luogo d’uso
                </option>
                <option>Sant’Eufemia Vetere</option>
                <option>Sant’Eufemia Lamezia · centro ferroviario</option>
                <option>Sant’Eufemia · zona da precisare</option>
              </select>
            </label>
          ) : (
            <label>
              Luogo d’uso
              <input
                required
                name="Luogo"
                placeholder="Centro, rione o frazione"
                maxLength={120}
              />
            </label>
          )}
          {proverbs && (
            <label>
              Come hai recuperato la frase?
              <select name="Tipo di testimonianza" required defaultValue="">
                <option value="" disabled>
                  Scegli una modalità
                </option>
                <option>Ricordo spontaneo</option>
                <option>Ricordo dopo un suggerimento</option>
                <option>Testo scritto o registrazione</option>
              </select>
            </label>
          )}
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
            {proverbs
              ? "Parole incerte o particolari della pronuncia"
              : "Etimo, solo se hai una fonte"}
            <input
              name={
                proverbs
                  ? "Dubbi e pronuncia"
                  : "Origine proposta e riferimento"
              }
              maxLength={250}
            />
          </label>
          <button className="voc-outline" type="submit">
            <Download size={16} aria-hidden="true" /> Scarica la scheda
          </button>
          <p>
            Il file resta sul tuo dispositivo. Per proporre la voce, copialo nel
            messaggio ai{" "}
            <a href="/contatti" target="_blank" rel="noopener noreferrer">
              contatti del progetto
            </a>
            .
          </p>
        </form>
      </dialog>
    </>
  );
}

function CopyLink({ item, proverbs }: { item: Item; proverbs: boolean }) {
  const [status, setStatus] = useState<"copied" | "manual">();
  const [url, setUrl] = useState("");
  async function copy() {
    const link = new URL(
      dictionaryPath +
        "/?" +
        (proverbs ? "vista=proverbi&" : "") +
        itemKey(item) +
        "=" +
        item.id,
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
        <span>{status === "copied" ? "Link copiato" : "Copia link"}</span>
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
  const [path, navigate] = useLocation();
  const queryString = useSearch();
  const params = new URLSearchParams(queryString);
  const {
    texts,
    proverbs,
    topic,
    italian,
    comparisons,
    area,
    genre,
    query,
    letters,
    letter,
    results,
    selected: requested,
    unavailable,
  } = dictionaryView(params);
  const selected =
    params.has("voce") || params.has("testo") ? requested : results[0]?.item;
  const position = results.findIndex((r) => r.item === selected);
  const pageSize = 40;
  const pageStart = Math.floor(Math.max(0, position) / pageSize) * pageSize;
  const pageEnd = Math.min(pageStart + pageSize, results.length);
  const [expanded, setExpanded] = useState(false);
  const detail =
    !!selected &&
    !unavailable &&
    params.has(itemKey(selected)) &&
    !params.has("indice");
  // Only pop a history entry created by this mounted index. Direct links
  // and cross-references must also work in a fresh tab.
  const origin = useRef<{
    query: string;
    top: number;
    row: HTMLElement | null;
    expanded: boolean;
  } | null>(null);
  const mobile = () => window.matchMedia?.("(max-width: 46rem)").matches;
  useLayoutEffect(() => {
    const saved = origin.current;
    if (detail || !saved) return;
    origin.current = null;
    if (saved.query !== queryString || !mobile()) return;
    setExpanded(saved.expanded);
    const frame = requestAnimationFrame(() => {
      saved.row?.focus({ preventScroll: true });
      window.scrollTo({ top: saved.top, behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [detail, queryString]);

  function backToList() {
    if (origin.current && mobile()) {
      window.history.back();
      return;
    }
    const next = new URLSearchParams(params);
    next.set("indice", "1");
    go(next, true);
    requestAnimationFrame(() => {
      const active = index.current?.querySelector<HTMLButtonElement>(
        '[aria-current="true"]',
      );
      active?.focus({ preventScroll: true });
      if (mobile()) active?.scrollIntoView?.({ block: "center" });
    });
  }
  const proposal = useRef<HTMLDialogElement>(null);
  const openProposal = () => proposal.current?.showModal();
  const method = useRef<HTMLDetailsElement>(null);
  const search = useRef<HTMLInputElement>(null);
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
  }, [selected, detail, queryString]);

  function go(p: URLSearchParams, replace = false) {
    navigate(path + (p.size ? "?" + p : ""), { replace });
  }
  function change(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.delete("indice");
    next.delete("voce");
    next.delete("testo");
    if (texts) next.set("vista", proverbs ? "proverbi" : "testi");
    if (key !== "iniziale") next.delete("iniziale");
    if (value) next.set(key, value);
    else next.delete(key);
    go(next, key === "q");
  }
  function reset(view = proverbs ? "proverbi" : texts ? "testi" : "") {
    go(new URLSearchParams(view ? "vista=" + view : ""));
    setExpanded(false);
  }
  function open(item: Item, keep = false) {
    const next = keep ? new URLSearchParams(params) : new URLSearchParams();
    if (!keep && "genre" in item && sayings.includes(item))
      next.set("vista", "proverbi");
    next.delete("indice");
    next.set(itemKey(item), item.id);
    if (mobile() && !detail) {
      origin.current = {
        query: queryString,
        top: window.scrollY,
        expanded,
        row:
          index.current?.querySelector<HTMLElement>(
            '[data-item="' + CSS.escape(item.id) + '"]',
          ) ?? null,
      };
    } else if (!keep) origin.current = null;
    go(next, detail && keep);
    setExpanded(false);
    requestAnimationFrame(() => {
      card.current?.focus({ preventScroll: true });
      if (mobile()) {
        card.current
          ?.closest(".voc")
          ?.scrollIntoView?.({ block: "start", behavior: "instant" });
        return;
      }
      const top = card.current?.getBoundingClientRect().top;
      if (top !== undefined && (top < 76 || top > window.innerHeight - 120))
        card.current?.scrollIntoView?.({ block: "start" });
    });
  }
  function jumpTo(start: number) {
    const item = results[start]?.item;
    if (!item) return;
    const next = new URLSearchParams(params);
    next.set(itemKey(item), item.id);
    next.set("indice", "1");
    go(next);
    if (index.current) index.current.scrollTop = 0;
    requestAnimationFrame(() =>
      index.current
        ?.querySelector<HTMLButtonElement>('[aria-current="true"]')
        ?.focus(),
    );
  }
  function surprise() {
    // Draw from the current results, excluding the open page.
    const offset = 1 + Math.floor(Math.random() * (results.length - 1));
    open(results[(position + offset) % results.length].item, true);
  }
  function showSources() {
    if (!method.current) return;
    method.current.open = true;
    method.current.querySelector("summary")?.focus({ preventScroll: true });
    method.current.scrollIntoView?.({ block: "start" });
  }

  const filters = Boolean(
    comparisons || area || letter || genre || topic || query || italian,
  );
  const shuffleLabel = proverbs
    ? "Una frase a caso"
    : texts
      ? "Un testo a caso"
      : "Una voce a caso";
  return (
    <div
      className="voc"
      data-texts={texts}
      data-detail={detail}
      data-expanded={expanded}
      data-proverbs={proverbs}
    >
      <div className="civic-wrap">
        <header className="voc-cover">
          {detail ? (
            <button aria-label="Torna all’indice" onClick={backToList}>
              <ChevronLeft aria-hidden />
            </button>
          ) : (
            <Link href="/esplora/tradizioni" aria-label="Torna a Memorie">
              <ChevronLeft aria-hidden />
            </Link>
          )}
          <h1>
            {proverbs ? (
              <>
                Proverbi <em>e modi di dire</em>
              </>
            ) : (
              <>
                Vocabolario <em>lametino</em>
              </>
            )}
            <span aria-hidden>.</span>
          </h1>
          <img
            src={panorama}
            width={1100}
            height={733}
            alt=""
            fetchPriority="high"
          />
        </header>
        <div className="voc-controls">
          <label className="voc-search">
            <Search size={19} aria-hidden="true" />
            <input
              aria-label={
                proverbs
                  ? "Cerca un proverbio o un modo di dire"
                  : texts
                    ? "Cerca un testo"
                    : "Cerca una parola"
              }
              ref={search}
              type="search"
              enterKeyHint="search"
              onKeyDown={(e) => {
                if (e.key === "Enter" && selected && !e.nativeEvent.isComposing)
                  open(selected, true);
              }}
              value={query}
              onChange={(e) => change("q", e.target.value)}
              placeholder={
                proverbs
                  ? "Frase o significato…"
                  : texts
                    ? "Titolo, autore o parola…"
                    : "Cerca in dialetto o in italiano"
              }
            />
          </label>
          <div className="voc-nav">
            <div className="voc-tabs" role="group" aria-label="Sezione">
              <button aria-pressed={!texts} onClick={() => reset("")}>
                <BookA size={18} aria-hidden /> Parole{" "}
                <span>{entries.length}</span>
              </button>
              <button aria-pressed={proverbs} onClick={() => reset("proverbi")}>
                <MessagesSquare size={18} aria-hidden /> Proverbi{" "}
                <span>{sayings.length}</span>
              </button>
              <button
                aria-pressed={texts && !proverbs}
                onClick={() => reset("testi")}
              >
                <BookOpenText size={18} aria-hidden /> Testi{" "}
                <span>{readings.length}</span>
              </button>
              <button aria-controls="voc-method" onClick={showSources}>
                <LibraryBig size={18} aria-hidden /> Fonti{" "}
                <span>{Object.keys(sources).length}</span>
              </button>
            </div>
          </div>
          <div className="voc-actions">
            <span aria-live="polite">
              {results.length.toLocaleString("it-IT")}{" "}
              {filters
                ? results.length === 1
                  ? "risultato"
                  : "risultati"
                : proverbs
                  ? "proverbi"
                  : texts
                    ? "testi"
                    : "parole"}
            </span>
            <button
              aria-expanded={expanded}
              aria-controls="voc-filters"
              onClick={() => setExpanded(!expanded)}
            >
              <SlidersHorizontal size={17} aria-hidden /> Filtri
              {filters ? " · attivi" : ""}
            </button>
          </div>
          <div id="voc-filters">
            <div className="voc-tools">
              <label className="voc-select">
                <MapPin size={17} aria-hidden />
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
                <ChevronDown size={16} aria-hidden />
              </label>
              <label className="voc-select">
                {texts ? (
                  <ScrollText size={17} aria-hidden />
                ) : (
                  <ArrowDownAZ size={18} aria-hidden />
                )}
                {texts ? (
                  <select
                    aria-label="Genere del testo"
                    value={genre ?? ""}
                    onChange={(e) => change("genere", e.target.value)}
                  >
                    <option value="">Tutti i generi</option>
                    {(proverbs ? sayingGenres : genres).map((g) => (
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
                <ChevronDown size={16} aria-hidden />
              </label>
              <button
                title={shuffleLabel}
                className="voc-shuffle"
                onClick={surprise}
                disabled={results.length < 2}
              >
                <Shuffle size={17} aria-hidden /> {shuffleLabel}
              </button>
            </div>
            <div
              className="voc-alphabet"
              role="group"
              aria-label={proverbs ? "Tema" : "Iniziale nell’indice"}
            >
              <button
                aria-pressed={proverbs ? !topic : !letter}
                onClick={() => change(proverbs ? "tema" : "iniziale", "")}
              >
                {proverbs ? "Tutti i temi" : "Tutte"}
              </button>
              {proverbs
                ? topics.map((t) => (
                    <button
                      key={t}
                      aria-pressed={topic === t}
                      onClick={() => change("tema", topic === t ? "" : t)}
                    >
                      {t}
                    </button>
                  ))
                : letters.map((l) => (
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
          </div>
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
              <div id="voc-index" className="voc-list" ref={index}>
                {pageStart > 0 && (
                  <button
                    type="button"
                    onClick={() => jumpTo(pageStart - pageSize)}
                  >
                    <span>← Precedenti</span>
                    <small>
                      {pageStart - pageSize + 1}–{pageStart}
                    </small>
                  </button>
                )}
                {results
                  .slice(pageStart, pageEnd)
                  .map(({ item, label, sub }) => (
                    <div className="voc-row" key={item.id}>
                      <button
                        data-item={item.id}
                        aria-current={item === selected}
                        onClick={() => open(item, true)}
                      >
                        <span>{label}</span>
                        <small>{sub}</small>
                      </button>
                      <SaveButton
                        item={favoriteKeyOf(item)}
                        name={label + " · " + sub}
                      />
                    </div>
                  ))}
                {pageEnd < results.length && (
                  <button type="button" onClick={() => jumpTo(pageEnd)}>
                    <span>Successivi →</span>
                    <small>
                      {pageEnd + 1}–
                      {Math.min(pageEnd + pageSize, results.length)}
                    </small>
                  </button>
                )}
              </div>
            </div>
            <article
              className="voc-card"
              tabIndex={-1}
              ref={card}
              aria-label="Scheda selezionata"
            >
              <div className="voc-bar">
                <p className="voc-label">
                  {"genre" in selected
                    ? readingLabel(selected)
                    : selected.category}
                </p>
                <SaveButton item={favoriteKeyOf(selected)} />
                <CopyLink
                  key={selected.id + String(proverbs)}
                  item={selected}
                  proverbs={proverbs}
                />
                {results.length > 1 && (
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
                )}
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
            {area === "eufemia" &&
            proverbs &&
            !query &&
            !topic &&
            !sayings.some((t) => t.area === "eufemia") ? (
              <>
                <h2>Ti ricordi un proverbio di Sant’Eufemia?</h2>
                <p role="status">
                  Cerchiamo il primo proverbio in dialetto. A Vetere, cosa si
                  diceva durante la raccolta? In zona stazione, quale frase si
                  ripeteva fra un turno e l’altro?
                </p>
                <p>
                  Scrivila come l’hai sentita e racconta in quale occasione.
                  Anche una parola incerta si può segnalare.
                </p>
                <button className="voc-outline" onClick={openProposal}>
                  <PenLine size={16} aria-hidden="true" /> Ricorda un detto
                </button>
              </>
            ) : area === "eufemia" && !proverbs ? (
              <>
                <h2>Le voci di Sant’Eufemia</h2>
                <p role="status">
                  Nessun risultato con questi filtri. Alla stazione è
                  documentato l’appellativo ’U zzu Peppi.
                </p>
                <p>
                  Nodari segnala una pronuncia locale della doppia l latina.
                  Cerchiamo esempi con luogo, periodo e fonte.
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
              Mostra{" "}
              {proverbs
                ? "tutte le espressioni"
                : texts
                  ? "tutti i testi"
                  : "tutte le parole"}
            </button>
          </div>
        )}
        <div className="voc-related">
          <Link className="voc-cite" href="/grammatica">
            Manuale di grammatica <ArrowRight size={16} aria-hidden />
          </Link>
          <Link className="voc-cite" href="/poesie">
            Sfoglia le poesie del Lametino <ArrowRight size={16} aria-hidden />
          </Link>
          <Proposal
            proverbs={proverbs}
            eufemia={proverbs && area === "eufemia"}
            dialogRef={proposal}
            onOpen={openProposal}
          />{" "}
        </div>
        {!proverbs && <ReadingShelf open={open} />}
        <details id="voc-method" ref={method} className="voc-method">
          <summary>
            <BookOpen size={18} aria-hidden="true" /> Come leggere il
            vocabolario · {Object.keys(sources).length} fonti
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
            «Lametino» raccoglie gli usi senza una localizzazione più precisa.
            Una lacuna riguarda le fonti disponibili e non esclude che una
            parola si usi anche altrove.
          </p>
          <p>
            Una testimonianza riporta la percezione di chi ha risposto a un
            questionario. Un testo conserva un uso scritto. Per l’origine
            distinguiamo analisi linguistiche, ipotesi e confronti con
            l’italiano. Le sintesi dei testi sono redazionali. I confronti con
            le poesie in italiano rimandano alle voci del vocabolario e restano
            fuori dai conteggi delle attestazioni dialettali e dai filtri per
            area.
          </p>
          <p>
            Nei proverbi e nei modi di dire le frasi tra caporali seguono la
            grafia della fonte. Traduzioni, spiegazioni ed esempi d’uso sono
            della redazione.
          </p>
          <ul className="voc-biblio">
            {Object.entries(sources).map(([id, s]) => (
              <li key={id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.author}, <i>{s.title}</i>{" "}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <small>{s.publication}</small>
              </li>
            ))}
          </ul>
          <button
            className="voc-outline"
            onClick={() => {
              if (method.current) method.current.open = false;
              search.current?.focus({ preventScroll: true });
              search.current?.scrollIntoView?.({ block: "center" });
            }}
          >
            <Search size={16} aria-hidden /> Torna alla ricerca
          </button>
        </details>
        <nav className="voc-atlas" aria-label="I luoghi del Vocabolario">
          {places.map((p) => (
            <AtlasLink key={p} place={p} />
          ))}
        </nav>
      </div>
    </div>
  );
}
