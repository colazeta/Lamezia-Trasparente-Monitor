import { useEffect, useRef } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin, Search } from "lucide-react";
import { SectionCover } from "@/components/layout/SectionCover";
import { ArchivePhoto } from "@/components/memorie/ArchivePhoto";
import { SaveButton } from "@/components/favorites/SaveButton";
import { stories, type Story } from "@/data/leggende";
import { traceHref, tracesLinkedTo } from "@/data/tracce";
import { placeHref } from "@/data/tracceLuoghi";
import "./leggende.css";

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f’']/g, "")
    .toLowerCase()
    .trim();
const fields = new Map(
  stories.map((s) => [
    s,
    fold(
      [s.title, s.genre, s.place, s.teller, ...s.story, s.behind.heading, ...s.behind.paragraphs].join(" "),
    ),
  ]),
);

function Reading({ story }: { story: Story }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo?.({ top: 0, behavior: "instant" });
  }, [story]);
  const next = stories[(stories.indexOf(story) + 1) % stories.length];
  return (
    <article className="lg-page lg-reading">
      <div className="lg-top">
        <Link href="/leggende/">
          <ArrowLeft size={18} aria-hidden /> Leggende
        </Link>
        <SaveButton item={`l.${story.id}`} />
      </div>
      <p className="lg-kind">{story.genre}</p>
      <h1 ref={heading} tabIndex={-1}>
        {story.title}
      </h1>
      <p className="lg-teller">
        {story.teller}
        {story.point ? (
          <Link href={placeHref(story.point)}>
            <MapPin size={16} aria-hidden /> {story.place}
          </Link>
        ) : (
          <span>{story.place}</span>
        )}
      </p>
      <div className="lg-story">
        {story.story.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      {story.photo && <ArchivePhoto id={story.photo} />}
      <section className="lg-behind" aria-labelledby="lg-behind">
        <h2 id="lg-behind">{story.behind.heading}</h2>
        {story.behind.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>
      <section className="lg-sources" aria-labelledby="lg-sources">
        <h2 id="lg-sources">Fonti</h2>
        <ul>
          {story.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {source.label} <ArrowUpRight size={15} aria-hidden />
              </a>
            </li>
          ))}
          {story.word && (
            <li>
              <Link href={"/vocabolario/?voce=" + story.word.id}>
                Vocabolario · {story.word.label} <ArrowRight size={15} aria-hidden />
              </Link>
            </li>
          )}
          {tracesLinkedTo("/leggende/?storia=" + story.id).map(({ sight }) => (
            <li key={sight.id}>
              <Link href={traceHref(sight.id)}>
                Tracce · {sight.title} <ArrowRight size={15} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Link className="lg-next" href={"/leggende/?storia=" + next.id}>
        <small>La prossima</small>
        <strong>{next.title}</strong>
        <ArrowRight size={20} aria-hidden />
      </Link>
    </article>
  );
}

export function Leggende() {
  const [path, navigate] = useLocation();
  const params = new URLSearchParams(useSearch());
  const selected = stories.find((s) => s.id === params.get("storia"));
  const query = params.get("q") ?? "";
  if (selected) return <Reading story={selected} />;
  const visible = stories.filter((s) => fields.get(s)!.includes(fold(query)));
  return (
    <div className="lg-page">
      <SectionCover section="tradizioni" title="Leggende" accent="del Lametino">
        <p>I racconti, chi li ha raccolti e che cosa c’è davvero in quei luoghi.</p>
      </SectionCover>
      <label className="civic-search">
        <Search size={18} aria-hidden />
        <input
          type="search"
          aria-label="Cerca nelle leggende"
          placeholder="Titolo, luogo o persona"
          value={query}
          onChange={(e) =>
            navigate(path + (e.target.value ? "?q=" + encodeURIComponent(e.target.value) : ""), {
              replace: true,
            })
          }
        />
      </label>
      <p className="sr-only" role="status">
        {visible.length} di {stories.length} racconti
      </p>
      <ul className="lg-list">
        {visible.map((s) => (
          <li key={s.id}>
            <Link href={"/leggende/?storia=" + s.id}>
              <strong>{s.title}</strong>
              <span>
                {s.teller}
                <small>{s.place}</small>
              </span>
              <ArrowRight size={18} aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      {!visible.length && (
        <p className="lg-empty">
          Nessun racconto trovato. <Link href="/leggende/">Mostra tutti</Link>
        </p>
      )}
      <p className="lg-note">
        I testi sono riassunti nostri delle versioni citate. La raccolta è parziale.
      </p>
    </div>
  );
}
