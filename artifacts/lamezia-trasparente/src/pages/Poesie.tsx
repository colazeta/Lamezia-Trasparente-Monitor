import { useEffect, useRef, type ReactNode } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowLeft, ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { SectionCover } from "@/components/layout/SectionCover";
import { SaveButton } from "@/components/favorites/SaveButton";
import { canti, cantoById, collections, type Canto } from "@/data/canti";
import { poems, searchPoems, signatures, type Poem } from "@/data/poesie";
import { poets, type Poet } from "@/data/poeti";
import { normalise, wordById } from "@/lib/vocabolario";
import "./poesie.css";

const poemHref = (id: string) => "/poesie/?testo=" + encodeURIComponent(id);
const poetHref = (name: string) => "/poesie/?firma=" + encodeURIComponent(name);
const unsigned = "Dai giornali di primo Novecento";
const poetByName = new Map(poets.map((poet) => [poet.name, poet]));
const countOf = (n: number) => n + (n === 1 ? " poesia" : " poesie");

// Prima chi ha una biografia, poi le firme di cui restano solo i versi.
const names = [
  ...poets.map((poet) => poet.name),
  ...signatures.filter((name) => !poetByName.has(name)),
];
const cantoText = new Map(
  canti.map((canto) => [
    canto,
    normalise(
      [canto.title, collections[canto.group].title, ...canto.verses.flat()].join(" "),
    ),
  ]),
);
const poetText = new Map(
  poets.map((poet) => [
    poet.name,
    normalise([poet.name, poet.trade, ...poet.life, ...(poet.books ?? [])].join(" ")),
  ]),
);

function Row({ href, title, detail }: { href: string; title: string; detail: ReactNode }) {
  return (
    <li>
      <Link href={href}>
        <strong>{title}</strong>
        <small>{detail}</small>
        <ArrowRight size={18} aria-hidden />
      </Link>
    </li>
  );
}

function Source({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="pz-source" href={href} target="_blank" rel="noopener noreferrer">
      {children} <ArrowUpRight size={16} aria-hidden />
    </a>
  );
}

/** Chi apre una scheda parte dall’inizio, con il titolo annunciato. */
function useTop(key: string) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo?.({ top: 0, behavior: "instant" });
  }, [key]);
  return heading;
}

function Back({ children, save }: { children?: ReactNode; save?: ReactNode }) {
  return (
    <div className="pz-top">
      {children ?? (
        <Link href="/poesie/">
          <ArrowLeft size={18} aria-hidden /> Poesie e canti
        </Link>
      )}
      {save}
    </div>
  );
}

function CantoReading({ canto }: { canto: Canto }) {
  const heading = useTop(canto.id);
  const collection = collections[canto.group];
  const next = canti[(canti.indexOf(canto) + 1) % canti.length];
  return (
    <article className="pz-page">
      <Back />
      <h1 ref={heading} tabIndex={-1}>
        {canto.title}
      </h1>
      <p className="pz-by">{collection.title} · 1893</p>
      <ol className="pz-verses">
        {canto.verses.map(([line, translation]) => (
          <li key={line}>
            <span lang="it-x-lametino">{line}</span>
            <span lang="it">{translation}</span>
          </li>
        ))}
      </ol>
      {canto.glosses && (
        <dl className="pz-glosses">
          {canto.glosses.map(([word, meaning]) => (
            <div key={word}>
              <dt lang="it-x-lametino">{word}</dt>
              <dd>{meaning}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="pz-credit">{collection.credit}. La traduzione è nostra.</p>
      <Source href={collection.url}>Guarda la pagina del 1893</Source>
      <Link className="pz-next" href={poemHref(next.id)}>
        <small>Il prossimo canto</small>
        <strong>{next.title}</strong>
        <ArrowRight size={20} aria-hidden />
      </Link>
    </article>
  );
}

function PoemReading({ poem }: { poem: Poem }) {
  const heading = useTop(poem.id);
  const others = poems.filter((p) => p.author === poem.author);
  const next = others[(others.indexOf(poem) + 1) % others.length];
  const poet = poem.author ? poetByName.get(poem.author) : undefined;
  return (
    <article className="pz-page">
      <Back save={<SaveButton item={`p.${poem.id}`} />} />
      <h1 ref={heading} tabIndex={-1}>
        {poem.title}
      </h1>
      <p className="pz-by">
        {poem.author ? (
          <Link href={poetHref(poem.author)}>{poem.author}</Link>
        ) : (
          "Firma non indicata"
        )}
        {poet && <span>{poet.trade}</span>}
      </p>
      {poem.excerpt && (
        <blockquote cite={poem.url} aria-label="Estratto" lang="it-x-lametino">
          {poem.excerpt}
        </blockquote>
      )}
      <p className="pz-note">{poem.note}</p>
      {poem.caution && <p className="pz-credit">{poem.caution}</p>}
      <Source href={poem.url}>Leggi tutta la poesia nella fonte</Source>
      <p className="pz-credit">{poem.credit}</p>
      <section aria-labelledby="pz-words">
        <h2 id="pz-words">Parole del testo</h2>
        <ul className="pz-words">
          {poem.words.slice(0, 8).map((id) => {
            const word = wordById.get(id)!;
            return (
              <li key={id}>
                <Link href={"/vocabolario/?voce=" + encodeURIComponent(id)}>
                  <b>{word.lemma}</b> {word.italian}
                </Link>
              </li>
            );
          })}
        </ul>
        {poem.words.length > 8 && (
          <Link
            className="pz-more"
            href={"/vocabolario/?testo=" + encodeURIComponent(poem.id)}
          >
            Tutte e {poem.words.length} nel Vocabolario{" "}
            <ArrowRight size={16} aria-hidden />
          </Link>
        )}
      </section>
      {next !== poem && (
        <Link className="pz-next" href={poemHref(next.id)}>
          <small>{poem.author ? "Ancora " + poem.author : unsigned}</small>
          <strong>{next.title}</strong>
          <ArrowRight size={20} aria-hidden />
        </Link>
      )}
    </article>
  );
}

function PoetPage({ name }: { name: string }) {
  const heading = useTop(name);
  const poet: Poet | undefined = poetByName.get(name);
  const own = searchPoems("", name);
  return (
    <article className="pz-page">
      <Back />
      <h1 ref={heading} tabIndex={-1}>
        {name === "-" ? unsigned : name}
      </h1>
      {poet && (
        <p className="pz-by">
          <b>{poet.trade}</b>
          {poet.years && <span>{poet.years}</span>}
        </p>
      )}
      {name === "-" && (
        <p className="pz-note">
          Preghiere in versi a sant’Antonio, stampate su ’A Sbumba e su La
          Nuova Stampa nei giorni della festa di giugno. Chiedono un marito, il
          vino, meno tasse. Le ha trascritte Gaia Materazzo.
        </p>
      )}
      {poet?.life.map((paragraph) => (
        <p className="pz-note" key={paragraph}>
          {paragraph}
        </p>
      ))}
      {own.length > 0 && (
        <section aria-labelledby="pz-own">
          <h2 id="pz-own">Poesie</h2>
          <ul className="pz-list">
            {own.map((poem) => (
              <Row key={poem.id} href={poemHref(poem.id)} title={poem.title} detail={poem.note} />
            ))}
          </ul>
        </section>
      )}
      {poet?.reading && (
        <Link className="pz-more" href={poet.reading.href}>
          {poet.reading.label} <ArrowRight size={16} aria-hidden />
        </Link>
      )}
      {poet?.books && (
        <section aria-labelledby="pz-books">
          <h2 id="pz-books">Libri</h2>
          <ul className="pz-books">
            {poet.books.map((book) => (
              <li key={book}>{book}</li>
            ))}
          </ul>
        </section>
      )}
      {poet && (
        <section aria-labelledby="pz-life">
          <h2 id="pz-life">Fonti</h2>
          {poet.sources.map((source) => (
            <Source key={source.url} href={source.url}>
              {source.label}
            </Source>
          ))}
        </section>
      )}
    </article>
  );
}

export function Poesie() {
  const [path, navigate] = useLocation();
  const params = new URLSearchParams(useSearch());
  const query = params.get("q") ?? "";
  const author = params.get("firma") ?? "";
  const requestedId = params.get("testo");
  const requested = requestedId === "passata" ? "vita-passata" : requestedId;

  const canto = requested ? cantoById.get(requested) : undefined;
  if (canto) return <CantoReading canto={canto} />;
  const poem = requested ? poems.find((p) => p.id === requested) : undefined;
  if (poem) return <PoemReading poem={poem} />;
  if (author === "-" || names.includes(author)) return <PoetPage name={author} />;

  const tokens = normalise(query).split(" ").filter(Boolean);
  const has = (text = "") => tokens.every((token) => text.includes(token));
  const foundCanti = canti.filter((c) => has(cantoText.get(c)));
  const foundPoems = tokens.length ? searchPoems(query) : [];
  const foundPoets = names.filter((name) => has(poetText.get(name) ?? normalise(name)));
  const papers = poems.filter((p) => !p.author);
  const total = foundCanti.length + foundPoems.length + foundPoets.length;

  return (
    <div className="pz-page pz-index">
      <SectionCover section="tradizioni" title="Poesie" accent="e canti">
        <p>
          Muratori, operai, geometri, impiegati. Quasi nessuno viveva di versi.
        </p>
      </SectionCover>
      <label className="civic-search">
        <Search size={18} aria-hidden />
        <input
          type="search"
          aria-label="Cerca nelle poesie"
          placeholder="Titolo, poeta, mestiere o parola"
          value={query}
          onChange={(e) =>
            navigate(path + (e.target.value ? "?q=" + encodeURIComponent(e.target.value) : ""), {
              replace: true,
            })
          }
        />
      </label>
      {tokens.length > 0 && (
        <p className="pz-count" role="status">
          {total === 0 ? "Nessun risultato" : total === 1 ? "1 risultato" : total + " risultati"}
        </p>
      )}
      {foundPoems.length > 0 && (
        <section aria-labelledby="pz-found">
          <h2 id="pz-found">Poesie</h2>
          <ul className="pz-list">
            {foundPoems.map((p) => (
              <Row
                key={p.id}
                href={poemHref(p.id)}
                title={p.title}
                detail={p.author ?? "Firma non indicata"}
              />
            ))}
          </ul>
        </section>
      )}
      {foundPoets.length > 0 && (
        <section aria-labelledby="pz-poets">
          <h2 id="pz-poets">I poeti</h2>
          <ul className="pz-list pz-people">
            {foundPoets.map((name) => {
              const poet = poetByName.get(name);
              const own = poems.filter((p) => p.author === name);
              return (
                <Row
                  key={name}
                  href={own.length === 1 && !poet ? poemHref(own[0].id) : poetHref(name)}
                  title={name}
                  detail={
                    poet
                      ? [poet.trade, poet.years].filter(Boolean).join(" · ")
                      : own.length === 1
                        ? own[0].title
                        : countOf(own.length)
                  }
                />
              );
            })}
            {!tokens.length && (
              <Row href={poetHref("-")} title={unsigned} detail={countOf(papers.length) + " senza firma, dal 1904 al 1925"} />
            )}
          </ul>
        </section>
      )}
      {foundCanti.length > 0 && (
        <section aria-labelledby="pz-canti">
          <h2 id="pz-canti">Canti raccolti nel 1893</h2>
          {!tokens.length && (
            <p className="pz-lead">
              Li cantavano persone di cui nessuno scrisse il nome. Qui ci sono
              per intero, con la traduzione.
            </p>
          )}
          <ul className="pz-list pz-first">
            {foundCanti.map((c) => (
              <Row
                key={c.id}
                href={poemHref(c.id)}
                title={c.title}
                detail={<span lang="it-x-lametino">{c.verses[0][0].replace(/[,:;]$/, "")}</span>}
              />
            ))}
          </ul>
        </section>
      )}
      {!total && (
        <p className="pz-lead">
          <Link href="/poesie/">Mostra tutto</Link>
        </p>
      )}
      <p className="pz-credit pz-method">
        Per i testi ancora protetti mostriamo pochi versi e rimandiamo alla
        fonte. Le grafie sono quelle pubblicate.
      </p>
    </div>
  );
}
