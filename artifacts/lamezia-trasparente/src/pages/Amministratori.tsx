import { useEffect, useRef, useState } from "react";
import { Link, useSearch } from "wouter";
import { useListOfficials, type Official } from "@workspace/api-client-react";
import { Search, ChevronRight } from "lucide-react";

import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  isOfficialList,
  listStaticOfficials,
} from "@/lib/institutionalStaticData";
import { electionFor } from "@/lib/officialElection";
import "./civicPeople.css";

const ROLES = [
  ["all", "Tutti"],
  ["sindaco", "Sindaco"],
  ["assessore", "Assessori"],
  ["consigliere", "Consiglieri"],
  ["dirigente", "Dirigenti"],
  ["dipendente", "Dipendenti"],
] as const;

/** Chi governa oggi viene prima di chi ha governato. */
const GROUPS = [
  ["Sindaco e Giunta", (o: Official) => o.status !== "cessato" && ["sindaco", "assessore"].includes(o.role)],
  ["Consiglio comunale", (o: Official) => o.status !== "cessato" && o.role === "consigliere"],
  ["Personale", (o: Official) => o.status !== "cessato" && !["sindaco", "assessore", "consigliere"].includes(o.role)],
  ["Incarichi cessati", (o: Official) => o.status === "cessato"],
] as const;

/** In testa a ogni gruppo chi lo guida, poi l’ordine alfabetico. */
function rank({ role, roleTitle }: Official) {
  if (role === "sindaco") return 0;
  return /^(vicesindaco|presidente)/i.test(roleTitle ?? "") ? 1 : 2;
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function Amministratori() {
  const params = new URLSearchParams(useSearch());
  const role = ROLES.find(([id]) => id === params.get("ruolo"))?.[0] ?? "all";
  const search = (params.get("q") ?? "").slice(0, 120);
  const status = params.get("stato");
  const period =
    status === "in_carica" || status === "cessato" ? status : "all";
  const active = role !== "all" || Boolean(search) || period !== "all";
  const field = useRef<HTMLInputElement>(null);
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  function update(key?: "q" | "ruolo" | "stato", value = "") {
    const url = new URL(window.location.href);
    if (!key) {
      for (const name of ["q", "ruolo", "stato"]) url.searchParams.delete(name);
      field.current?.focus();
    } else if (!value || (key !== "q" && value === "all")) {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, value);
    }
    window.history.replaceState(window.history.state, "", url);
  }

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(handler);
  }, [search]);

  const filters = {
    role: role !== "all" ? role : undefined,
    q: debouncedSearch.trim() || undefined,
  };
  const { data: officialsData, isLoading } = useListOfficials(filters);
  const hasFeed = isOfficialList(officialsData);
  const people: Official[] = hasFeed
    ? officialsData
    : listStaticOfficials(filters);
  const officials = people
    .filter((person) => period === "all" || person.status === period)
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name, "it"));
  // Un filtro che non trova mai nessuno non si mostra.
  const roles = ROLES.filter(
    ([id]) => id === "all" || id === role || hasFeed || listStaticOfficials({ role: id }).length > 0,
  );
  const busy = search !== debouncedSearch || (isLoading && !officials.length);

  return (
    <CivicDirectory
      section="Rubrica civica"
      title="Amministratori"
      description="Chi governa la città, con incarichi, voti in aula e preferenze ufficiose delle comunali 2025."
      related={{ href: "/organi", label: "Consulta gli organi del Comune" }}
    >
      <div role="search" aria-label="Rubrica civica" className="people-tools">
        <label>
          <span className="relative block">
            <Search
              aria-hidden="true"
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={field}
              type="search"
              maxLength={120}
              placeholder="Nome o cognome"
              aria-label="Cerca soggetti per nome"
              className="pl-10 font-normal shadow-none"
              value={search}
              onChange={(e) => update("q", e.target.value)}
            />
          </span>
        </label>
        <label>
          <span className="sr-only">Stato dell’incarico</span>
          <select
            value={period}
            onChange={(e) => update("stato", e.target.value)}
          >
            <option value="all">Tutti gli incarichi</option>
            <option value="in_carica">In carica</option>
            <option value="cessato">Cessati</option>
          </select>
        </label>
        <div
          role="group"
          aria-label="Filtra per ruolo"
          className="people-roles"
        >
          {roles.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={role === id}
              onClick={() => update("ruolo", id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4">
        <p role="status" className="text-sm font-semibold tabular-nums">
          {busy
            ? "Ricerca in corso…"
            : officials.length === 1
              ? "1 profilo"
              : officials.length + " profili"}
        </p>
        {active && (
          <button
            className="min-h-11 text-sm font-semibold text-primary hover:underline"
            type="button"
            onClick={() => update()}
          >
            Azzera filtri
          </button>
        )}
      </div>
      {!hasFeed && !isLoading && (
        <p className="mb-4 text-sm leading-6 text-muted-foreground">
          Incarichi alla data delle fonti nei profili.
        </p>
      )}
      {busy ? (
        <div className="people-list">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="my-3 h-16" />
          ))}
        </div>
      ) : officials.length ? (
        GROUPS.map(([title, belongs]) => {
          const members = officials.filter(belongs);
          return members.length > 0 && (
            <section key={title} className="people-group">
              <h2 className="title-block">
                {title} <span>{members.length}</span>
              </h2>
              <ul className="people-list">
                {members.map((o) => {
                  const result = electionFor(o);
                  return (
                    <li key={o.id}>
                      <Link
                        href={`/amministratori/${o.id}`}
                        state={{ peopleSearch: window.location.search }}
                        className="people-line"
                      >
                        <span aria-hidden="true" className="people-initials">
                          {initials(o.name)}
                        </span>
                        <div>
                          <h3>{o.name}</h3>
                          <p className="mt-1 text-sm first-letter:uppercase">
                            {o.roleTitle || o.role}
                            {result && (
                              <span className="font-medium text-primary">
                                {" · "}
                                {result.total.toLocaleString("it-IT")}{" "}
                                {result.list
                                  ? "preferenze"
                                  : "voti per la candidatura a sindaco · Primo turno"}
                              </span>
                            )}
                          </p>
                          {o.group && (
                            <p className="mt-1 text-sm text-muted-foreground">
                              {o.group}
                            </p>
                          )}
                        </div>
                        <ChevronRight aria-hidden="true" size={18} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      ) : (
        <div className="border-y border-border py-8">
          <h2 className="title-block">Nessun soggetto trovato</h2>
          <p className="mt-1 text-muted-foreground">
            La rubrica disponibile non contiene profili che corrispondono alla
            selezione.
          </p>
        </div>
      )}
    </CivicDirectory>
  );
}
