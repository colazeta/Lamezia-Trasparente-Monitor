import { useMemo, useState } from "react";
import { Link, useSearch } from "wouter";
import { useListQuestions, type Question } from "@workspace/api-client-react";
import { ArrowRight, Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { QuestionPreview } from "@/components/questions/QuestionPreview";
import { iconForTopic } from "@/lib/questionTopics";
import "./servicePaths.css";

const paths = [
  [
    "/convocazioni",
    "Quando si riunisce il Consiglio?",
    "Calendario delle sedute",
  ],
  ["/albo/", "Dove trovo un atto del Comune?", "Albo pretorio"],
  ["/contratti", "A chi affida i lavori il Comune?", "Appalti e contratti"],
  ["/amministratori", "Chi amministra la città?", "Amministratori"],
  ["/accesso-civico", "Come chiedo un documento?", "Accesso civico"],
];

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function Domande() {
  const searchString = useSearch();
  const initialTopic = useMemo(() => {
    const params = new URLSearchParams(searchString);
    return params.get("topic") ?? "all";
  }, [searchString]);

  const { data, isLoading, isError } = useListQuestions(undefined, {
    query: { queryKey: ["/api/questions"], retry: false },
  });
  const questions = useMemo(
    () =>
      !isError &&
      Array.isArray(data) &&
      data.every(
        (q) =>
          q &&
          typeof q.topic === "string" &&
          typeof q.text === "string" &&
          typeof q.destinationPath === "string",
      )
        ? data
        : undefined,
    [data, isError],
  );
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<string>(initialTopic);

  const topics = useMemo(() => {
    const list = questions ?? [];
    const set = new Set<string>();
    for (const q of list) set.add(q.topic);
    return Array.from(set).sort((a, b) => a.localeCompare(b, "it"));
  }, [questions]);

  // Se l'argomento dell'URL non esiste (più), torna a "tutti".
  const activeTopic =
    topic !== "all" && !topics.includes(topic) ? "all" : topic;

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    const list = questions ?? [];
    return list.filter((item) => {
      if (activeTopic !== "all" && item.topic !== activeTopic) return false;
      if (!q) return true;
      const haystack = normalize(
        `${item.text} ${item.teaser ?? ""} ${item.topic} ${item.ctaLabel}`,
      );
      return haystack.includes(q);
    });
  }, [questions, query, activeTopic]);

  const grouped = useMemo(() => {
    const map = new Map<string, Question[]>();
    for (const item of filtered) {
      const list = map.get(item.topic) ?? [];
      list.push(item);
      map.set(item.topic, list);
    }
    return Array.from(map.entries()).sort((a, b) =>
      a[0].localeCompare(b[0], "it"),
    );
  }, [filtered]);

  return (
    <CivicDirectory
      section="Domande"
      title="Cosa vuoi scoprire?"
      description="Scegli una domanda per aprire la pagina con i dati e i documenti che ti servono."
      related={{ label: "Mappa del sito", href: "/guida" }}
    >
      {isLoading ? (
        <ListSkeleton label="Caricamento delle domande…" />
      ) : !questions?.length ? (
        <div data-tour="questions-new">
          <p role="status" className="mb-4 text-muted-foreground">
            {questions
              ? "Nessuna domanda pubblicata dalla redazione."
              : "L’elenco delle domande della redazione non è disponibile."}{" "}
            Puoi partire da questi percorsi.
          </p>
          <nav
            className="service-paths"
            data-tour="questions-list"
            aria-label="Domande per orientarsi"
          >
            {paths.map(([href, question, label]) => (
              <Link key={href} href={href}>
                <strong>{question}</strong>
                <span>{label}</span>
                <ArrowRight size={19} aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </div>
      ) : (
        <>
          {/* Ricerca + filtro per argomento */}
          <div data-tour="questions-new" className="mb-8 space-y-4">
            <div className="relative max-w-xl">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Cerca una domanda… (es. appalti, scuole, voto)"
                className="h-11 pl-9 pr-11"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Cerca tra le domande"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Azzera ricerca"
                  className="absolute right-0 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover-elevate"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            {topics.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                <TopicChip
                  label="Tutti gli argomenti"
                  active={activeTopic === "all"}
                  onClick={() => setTopic("all")}
                />
                {topics.map((t) => (
                  <TopicChip
                    key={t}
                    label={t}
                    topic={t}
                    active={activeTopic === t}
                    onClick={() => setTopic(t)}
                  />
                ))}
              </div>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-wrap gap-4 items-center">
              <p role="status">Nessuna domanda corrisponde alla ricerca.</p>
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setTopic("all");
                }}
              >
                <X className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Azzera filtri
              </Button>
            </div>
          ) : (
            <div data-tour="questions-list" className="space-y-9">
              {grouped.map(([topicName, items]) => (
                <section key={topicName}>
                  <h2 className="mb-3 text-xl font-bold tracking-tight">
                    {topicName}{" "}
                    <span className="ml-1 text-sm font-normal text-muted-foreground tabular-nums">
                      {items.length}
                    </span>
                  </h2>
                  <div className="service-paths">
                    {items.map((q) => (
                      <Link key={q.id} href={q.destinationPath}>
                        <div className="grid min-w-0 gap-1">
                          {q.featured && (
                            <span className="text-sm">In evidenza</span>
                          )}
                          <strong>{q.text}</strong>
                          {q.teaser && (
                            <p className="text-base font-normal text-muted-foreground">
                              {q.teaser}
                            </p>
                          )}
                          <QuestionPreview
                            destinationPath={q.destinationPath}
                          />
                        </div>
                        <span>{q.ctaLabel}</span>
                        <ArrowRight size={19} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </CivicDirectory>
  );
}

function TopicChip({
  label,
  topic,
  active,
  onClick,
}: {
  label: string;
  topic?: string;
  active: boolean;
  onClick: () => void;
}) {
  const Icon = topic ? iconForTopic(topic) : null;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors hover-elevate ${
        active
          ? "border-brand bg-brand/10 text-brand"
          : "border-border text-muted-foreground"
      }`}
    >
      {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
      {label}
    </button>
  );
}
