import { ArchivePlaces } from "@/components/ArchivePlaces";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  CirclePlay,
  FileQuestion,
  Info,
  Newspaper,
  Play,
  Video,
} from "lucide-react";
import {
  councilSessionV0ContextMediaAvailabilityLabels as availability,
  councilSessionV0ContextMediaTypeLabels as mediaType,
  councilSessionV0ContextRelationshipLabels as relationship,
  type CouncilSessionV0,
  type CouncilSessionV0ContextArticle,
  type CouncilSessionV0ContextMedia,
} from "@/data/councilSessionV0";
import "./sessionCoverage.css";

const shortDate = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Rome",
});
const fullDate = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Europe/Rome",
});

function publication(value: string | null) {
  return value && Number.isFinite(Date.parse(value)) ? (
    <time dateTime={value}>{shortDate.format(new Date(value))}</time>
  ) : (
    "Data non disponibile"
  );
}

function reviewed(value: string) {
  if (!Number.isFinite(Date.parse(value))) return value;
  return value.includes("T")
    ? fullDate.format(new Date(value))
    : new Date(value).toLocaleDateString("it-IT", {
        dateStyle: "long",
        timeZone: "UTC",
      });
}

// Do not load remote previews, scripts or players until the visitor chooses one.
function playerFor(url: string) {
  let source: URL;
  try {
    source = new URL(url);
  } catch {
    return null;
  }
  if (source.protocol !== "https:" || source.username || source.password)
    return null;
  if (
    source.origin === "https://www.youtube.com" &&
    source.pathname === "/watch"
  ) {
    const id = source.searchParams.get("v");
    if (id && /^[\w-]{11}$/.test(id)) {
      return {
        kind: "youtube",
        url: "https://www.youtube-nocookie.com/embed/" + id,
      };
    }
  }
  if (/\.(mp3|wav|m4a|ogg)$/i.test(source.pathname))
    return { kind: "audio", url };
  if (/\.(mp4|webm)$/i.test(source.pathname)) return { kind: "video", url };
  return null;
}

export function SessionPlayer({ url, title }: { url: string; title: string }) {
  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const player = playerFor(url);
  if (!player) return null;
  const open = activeUrl === url;
  return (
    <div className="session-player">
      <button
        type="button"
        className="session-expand"
        aria-expanded={open}
        onClick={() => setActiveUrl(open ? null : url)}
      >
        <CirclePlay size={17} aria-hidden="true" />
        {open
          ? "Chiudi lettore"
          : player.kind === "youtube"
            ? "Carica il video da YouTube"
            : player.kind === "audio"
              ? "Carica audio"
              : "Carica video"}
        <span className="sr-only"> · {title}</span>
      </button>
      {open &&
        (player.kind === "youtube" ? (
          <iframe
            src={player.url}
            title={title}
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : player.kind === "audio" ? (
          <audio controls preload="none" src={player.url} aria-label={title} />
        ) : (
          <video
            controls
            playsInline
            preload="none"
            src={player.url}
            aria-label={title}
          />
        ))}
    </div>
  );
}

function ContextNote({
  item,
}: {
  item: CouncilSessionV0ContextArticle | CouncilSessionV0ContextMedia;
}) {
  return (
    <details className="press-note">
      <summary
        aria-label={"Perché è collegato · " + item.title}
        title="Perché è collegato"
      >
        <Info size={17} aria-hidden="true" />
        <span className="sr-only">Perché è collegato</span>
      </summary>
      <p>{item.relevanceNote}</p>
      <p>Verifica del {reviewed(item.reviewedAt)}</p>
    </details>
  );
}

function MediaDigest({
  items,
}: {
  items: readonly CouncilSessionV0ContextMedia[];
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="press-block">
      <h3>
        <Video aria-hidden="true" size={19} />
        Video e interviste
      </h3>
      <ul className="press-media">
        {(expanded ? items : items.slice(0, 3)).map((item) => (
          <li
            key={item.url}
            data-unavailable={item.availability === "unavailable"}
          >
            <div className="press-source">
              <strong>{item.publisher}</strong>
              {publication(item.publishedAt)}
            </div>
            <a
              className="press-video-link"
              href={item.url}
              target="_blank"
              rel="noreferrer"
            >
              <span aria-hidden="true">
                {item.availability === "unavailable" ? (
                  <FileQuestion size={20} />
                ) : (
                  <Play size={16} fill="currentColor" />
                )}
              </span>
              {item.title}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <ArchivePlaces archive="media" id={item.url} title={item.title} />
            <p className="press-status">
              {mediaType[item.mediaType]} · {availability[item.availability]}
              {item.availability === "live"
                ? " al controllo del " + reviewed(item.reviewedAt)
                : ""}
            </p>
            {item.relationship !== "same_session" && (
              <p className="press-relation">
                {relationship[item.relationship]}
              </p>
            )}
            {["live", "replay_available"].includes(item.availability) && (
              <SessionPlayer url={item.url} title={item.title} />
            )}
            <ContextNote item={item} />
          </li>
        ))}
      </ul>
      {items.length > 3 && (
        <button
          type="button"
          className="session-expand"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded
            ? "Mostra meno video"
            : "Tutti i video (" + items.length + ")"}
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function byline(publisher: string) {
  const words = publisher.replace(/([a-z])([A-Z])/g, "$1 $2").split(/\s+/);
  return (
    words.length > 1
      ? words[0][0] + words[words.length - 1][0]
      : publisher.slice(0, 2)
  ).toUpperCase();
}

function PressDigest({
  articles,
}: {
  articles: readonly CouncilSessionV0ContextArticle[];
}) {
  type ArticleLinks = Record<
    string,
    {
      title: string;
      places: {
        id: string;
        label: string;
        headline: boolean;
        bodyReviewedAt?: string;
      }[];
    }
  >;
  const [links, setLinks] = useState<ArticleLinks>({});
  useEffect(() => {
    const request = new AbortController();
    fetch(withPublicBasePath("/data/atlante-civico.articoli.json"), {
      signal: request.signal,
    })
      .then(async (r) => (r.ok ? await r.json() : {}))
      .then((data) => {
        if (!request.signal.aborted && data) setLinks(data);
      })
      .catch(() => {
        /* The source list is usable without the optional atlas. */
      });
    return () => request.abort();
  }, []);
  const [publisher, setPublisher] = useState("");
  const [expanded, setExpanded] = useState(false);
  const publishers = [...new Set(articles.map((item) => item.publisher))].sort(
    (a, b) => a.localeCompare(b, "it"),
  );
  const matches = publisher
    ? articles.filter((item) => item.publisher === publisher)
    : articles;
  const limit = 7;

  return (
    <div className="press-block">
      <div className="press-top">
        <h3>
          <Newspaper size={19} aria-hidden="true" />
          Articoli e contesto
        </h3>
        {articles.length > limit && publishers.length > 1 && (
          <select
            aria-label="Filtra gli articoli per testata"
            value={publisher}
            onChange={(event) => {
              setPublisher(event.target.value);
              setExpanded(false);
            }}
          >
            <option value="">Tutte le testate ({publishers.length})</option>
            {publishers.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        )}
      </div>
      <ul className="press-list">
        {(expanded ? matches : matches.slice(0, limit)).map((item) => (
          <li key={item.url}>
            <span
              className="press-mark"
              aria-hidden="true"
              data-tone={publishers.indexOf(item.publisher) % 4}
            >
              {byline(item.publisher)}
            </span>
            <div>
              <div className="press-source">
                <strong>{item.publisher}</strong>
                {publication(item.publishedAt)}
                <span
                  className={
                    item.relationship === "same_session"
                      ? "sr-only"
                      : "press-relation"
                  }
                >
                  {relationship[item.relationship]}
                </span>
              </div>
              <a
                className="press-headline"
                href={item.url}
                target="_blank"
                rel="noreferrer"
              >
                {item.title} <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              {links[item.url]?.title === item.title &&
                Array.isArray(links[item.url]?.places) && (
                  <small className="block mt-1">
                    Luoghi citati ·{" "}
                    {links[item.url].places.map(
                      ({ id, label, headline, bodyReviewedAt }) => (
                        <a
                          key={id}
                          className="mr-2 underline"
                          href={withPublicBasePath(
                            `/temi?luogo=${encodeURIComponent(id)}`,
                          )}
                        >
                          {label} (
                          {bodyReviewedAt
                            ? headline
                              ? "titolo e testo"
                              : "testo"
                            : "titolo"}
                          )
                        </a>
                      ),
                    )}
                  </small>
                )}
            </div>
            <ContextNote item={item} />
          </li>
        ))}
      </ul>
      {matches.length > limit && (
        <button
          type="button"
          className="session-expand"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded
            ? "Mostra meno articoli"
            : "Tutti gli articoli (" + matches.length + ")"}
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function SessionCoverage({ session }: { session: CouncilSessionV0 }) {
  const { articles, media, status, editorialAgenda, searchNote, checkedAt } =
    session.contextResearch;
  const count = articles.length + media.length;
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    if (window.location.hash === "#contenuti-collegati") {
      section.current?.scrollIntoView?.();
    }
  }, [session.id]);

  return (
    <section
      ref={section}
      id="contenuti-collegati"
      aria-labelledby="session-context-title"
      className="session-section scroll-mt-36 session-press"
    >
      <div className="press-top">
        <h2
          id="session-context-title"
          className="font-display text-xl font-bold tracking-tight"
        >
          Copertura della seduta
        </h2>
        <span className="press-count">
          {count
            ? count + (count === 1 ? " collegamento" : " collegamenti")
            : status === "not_run"
              ? "Da controllare"
              : "Nessun risultato"}
        </span>
      </div>
      {count > 0 && (
        <p className="press-caption">
          Articoli e video non sostituiscono le fonti ufficiali.
        </p>
      )}
      {media.length > 0 && <MediaDigest items={media} />}
      {articles.length > 0 && <PressDigest articles={articles} />}
      {editorialAgenda && editorialAgenda.length > 0 && (
        <div className="press-block">
          <h3>Temi emersi dalla copertura</h3>
          <p className="press-caption">
            Ricostruzione editoriale distinta dall'ordine del giorno ufficiale.
            Trattazione, votazioni ed esiti da verificare.
          </p>
          <ul className="press-topics">
            {editorialAgenda.map((item) => (
              <li key={item.title}>
                <details>
                  <summary>
                    {item.title}
                    <ChevronDown size={16} aria-hidden="true" />
                  </summary>
                  <p>
                    <strong>
                      Confidenza{" "}
                      {item.confidence === "high"
                        ? "alta"
                        : item.confidence === "medium"
                          ? "media"
                          : "bassa"}
                    </strong>{" "}
                    · {item.reason}
                  </p>
                  <div className="flex flex-wrap gap-x-4">
                    {item.sourceUrls.map((url, index) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="session-expand"
                      >
                        Fonte editoriale {index + 1}
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </div>
      )}
      <details className="press-method">
        <summary>Dettagli della ricerca</summary>
        {count === 0 && (
          <p>
            {status === "not_run"
              ? "Nessun contenuto ancora revisionato."
              : "Nessun articolo o video pertinente trovato."}
          </p>
        )}
        {count > 0 && !media.length && (
          <p>Nessun video verificabile trovato.</p>
        )}
        {count > 0 && !articles.length && (
          <p>Nessun articolo pertinente trovato.</p>
        )}
        <p>{searchNote}</p>
        {checkedAt && <p>Controllata il {reviewed(checkedAt)}.</p>}
      </details>
    </section>
  );
}
