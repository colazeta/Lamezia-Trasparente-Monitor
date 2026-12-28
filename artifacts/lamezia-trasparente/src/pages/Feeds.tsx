import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { Check, Copy } from "lucide-react";
import { useListThemes } from "@workspace/api-client-react";

import { FeedSubscribeButton } from "@/components/FeedSubscribeButton";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { SectionCover } from "@/components/layout/SectionCover";
import { Skeleton } from "@/components/ui/skeleton";
import { absoluteApiUrl, apiFetch } from "@/lib/apiBaseUrl";
import "./feeds.css";

type StaticFeed = {
  section: string;
  path: string;
  title: string;
  description: string;
};

const STATIC_FEEDS: StaticFeed[] = [
  {
    section: "/albo",
    path: "/feeds/albo.xml",
    title: "Albo Pretorio",
    description: "Gli atti più recenti: delibere, determine, ordinanze e convocazioni.",
  },
  {
    section: "/delibere",
    path: "/feeds/delibere.xml",
    title: "Delibere",
    description: "Solo le delibere di Giunta e Consiglio più recenti.",
  },
  {
    section: "/contratti",
    path: "/feeds/contratti.xml",
    title: "Appalti e contratti",
    description: "Contratti e affidamenti, con i limiti delle fonti e i documenti collegati.",
  },
];

/** URL assoluto di un feed sulla stessa origine del sito. */
function absoluteFeedUrl(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return absoluteApiUrl(`/api${clean}`);
}

function CopyableUrl({ path, title }: { path: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const url = absoluteFeedUrl(path);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fd-url">
      <code title={url}>{url.replace(/^https?:\/\//, "")}</code>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copiato" : `Copia indirizzo del feed: ${title}`}
      >
        {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      </button>
    </div>
  );
}

function FeedRow({
  heading,
  description,
  path,
  title,
  children,
}: {
  heading: ReactNode;
  description?: string;
  path: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <li className="fd-row">
      <div>
        <h3>{heading}</h3>
        {description && <p>{description}</p>}
      </div>
      {children ?? (
        <>
          <CopyableUrl path={path} title={title} />
          <FeedSubscribeButton feedPath={path} title={title} />
        </>
      )}
    </li>
  );
}

function StaticFeedRow({ section, title, description, path }: StaticFeed) {
  const [available, setAvailable] = useState<boolean | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
      setAvailable(false);
    }, 8000);
    apiFetch(`/api${path}`, { method: "HEAD", signal: controller.signal })
      .then((response) => {
        if (!controller.signal.aborted) {
          const type = response.headers.get("content-type")?.split(";")[0].trim();
          setAvailable(response.ok && /^(?:application\/(?:rss\+xml|atom\+xml|xml)|text\/xml)$/i.test(type ?? ""));
        }
      })
      .catch(() => { if (!controller.signal.aborted) setAvailable(false); })
      .finally(() => clearTimeout(timeout));
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [path]);

  return (
    <FeedRow heading={title} title={title} description={description} path={path}>
      {available === null ? (
        <Skeleton className="fd-wait" />
      ) : available ? null : (
        <p role="status" className="fd-still">
          Feed non disponibile. <Link href={section}>Apri la sezione</Link>
        </p>
      )}
    </FeedRow>
  );
}

export function Feeds() {
  const { data: themes, isLoading, isError } = useListThemes();

  const sortedThemes = useMemo(
    () =>
      (Array.isArray(themes) ? themes : [])
        .filter((theme) => typeof theme?.title === "string" && theme.id != null)
        .sort((a, b) => a.title.localeCompare(b.title, "it")),
    [themes],
  );

  return (
    <div className="civic-wrap fd-page">
      <SectionCover section="dati" title="Feed e abbonamenti">
        <p>Atti, delibere, contratti e temi nel tuo lettore RSS, appena escono.</p>
      </SectionCover>
      <details className="method">
        <summary>Cos’è un feed RSS?</summary>
        <p>Un indirizzo che segnala le novità. Copialo in un lettore RSS oppure usa «Abbonati al feed».</p>
      </details>

      <section aria-labelledby="feed-principali">
        <h2 id="feed-principali">Feed principali</h2>
        <ul role="list" className="fd-list">
          {STATIC_FEEDS.map((feed) => (
            <StaticFeedRow key={feed.path} {...feed} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="feed-temi">
        <h2 id="feed-temi">Feed per tema di monitoraggio</h2>
        {(isLoading || sortedThemes.length > 0) && (
          <p>Documenti, atti, corrispondenza e cronistoria di un solo tema.</p>
        )}
        {isLoading ? (
          <ListSkeleton label="Caricamento dei feed tematici…" rows={3} />
        ) : sortedThemes.length > 0 ? (
          <ul role="list" className="fd-list">
            {sortedThemes.map((theme) => (
              <FeedRow
                key={theme.id}
                heading={<Link href={`/temi/${theme.id}`}>{theme.title}</Link>}
                title={`Tema: ${theme.title}`}
                path={`/feeds/temi/${theme.id}.xml`}
              />
            ))}
          </ul>
        ) : (
          <p role="status">
            {isError || !Array.isArray(themes) || themes.length > 0
              ? "Il servizio dei feed tematici non è disponibile."
              : "Al momento non ci sono temi di monitoraggio attivi."}
          </p>
        )}
      </section>
    </div>
  );
}
