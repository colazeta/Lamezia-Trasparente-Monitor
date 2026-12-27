import { useState } from "react";
import { CouncilProfile } from "./CouncilProfile";
import { applies, overlaps } from "@/lib/councilProfile";
import { ProfileVotes } from "@/components/launch/SessionVotes";
import { useRoute, Link } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";
import { PageMeta } from "@/components/seo/PageMeta";
import { civilDayKey } from "@/components/civic/CivicDateStamp";
import "./civicPeople.css";
import { OfficialMandate } from "./OfficialMandate";
import {
  useGetOfficial,
  useListOfficials,
  getListOfficialsQueryKey,
  getGetOfficialQueryKey,
} from "@workspace/api-client-react";
import {
  ArrowLeft,
  CalendarClock,
  Briefcase,
  Euro,
  FileText,
  User,
  ExternalLink,
  ChevronRight,
  History,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import {
  getStaticOfficial,
  isOfficialProfile,
  isOfficialList,
} from "@/lib/institutionalStaticData";

// Only approved, locally hosted portraits. No requests to third-party image servers.
const portraits = import.meta.glob<string>("../assets/consiglieri/*.webp", {eager:true, import:"default"});
const ROLE_LABELS: Record<string, string> = {
  sindaco: "Sindaco",
  assessore: "Assessore",
  consigliere: "Consigliere",
  dirigente: "Dirigente",
  dipendente: "Dipendente",
};

const displayDate = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long",
  timeZone: "UTC",
});
function formatDate(value: string | null | undefined) {
  const day = civilDayKey(value);
  return day ? displayDate.format(new Date(day)) : "—";
}

function formatDateRange(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
) {
  if (startDate && endDate) {
    return `${formatDate(startDate)} - ${formatDate(endDate)}`;
  }
  if (startDate) return `dal ${formatDate(startDate)}`;
  if (endDate) return `fino al ${formatDate(endDate)}`;
  return null;
}

function formatAmount(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Briefcase;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="people-section">
      <h2>
        <Icon size={20} aria-hidden="true" />
        {title}
      </h2>
      <div>{children}</div>
    </section>
  );
}

// The local biography records the municipal profile as a line of plain text.
// Only turn this specific official source into a link. Leave all other notes intact.
function LocalProfile({ text }: { text: string }) {
  const match =
    /^Scheda personale istituzionale: (https:\/\/www\.comune\.lamezia-terme\.cz\.it\/it\/persone\/[a-zA-Z0-9_-]+)\.$/m.exec(
      text,
    );
  const notes = match ? text.replace(match[0], "").trim() : text;
  return (
    <>
      {match && (
        <a
          href={match[1]}
          target="_blank"
          rel="noopener noreferrer"
          className="people-return"
        >
          Scheda sul sito del Comune{" "}
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      )}
      {notes && (
        <details className="mandate-disclosure">
          <summary>
            {match ? "Note e fonti del registro" : "Leggi il profilo"}
          </summary>
          <p className="text-sm leading-6 text-muted-foreground whitespace-pre-line">
            {notes}
          </p>
        </details>
      )}
    </>
  );
}

export function AmministratoreDetail() {
  const [, route] = useRoute("/amministratori/:id");
  return <ProfilePage key={route?.id}/>;
}
function ProfilePage() {
  const [year,setYear]=useState("");
  const [tab,setTab]=useState(0);
  const [, params] = useRoute("/amministratori/:id");
  const history = useHistoryState<{
    peopleSearch?: string;
    organoSlug?: string;
  } | null>();
  const search = history?.peopleSearch;
  const fromList =
    typeof search === "string" && search.startsWith("?") ? search : "";
  const fromOrgano = history?.organoSlug;
  const routeId = params?.id ?? "";
  const fallbackOfficial = getStaticOfficial(routeId);
  const bySlug = fallbackOfficial?.slug === routeId && fallbackOfficial.role === "consigliere";
  const {data: directory} = useListOfficials({role:"consigliere"}, {
    query: {queryKey:getListOfficialsQueryKey({role:"consigliere"}),enabled:bySlug, staleTime:300000, refetchOnWindowFocus:true}
  });
  const matches = bySlug && isOfficialList(directory)
    ? directory.filter(o=>o.slug===routeId && o.name===fallbackOfficial?.name)
    : [];
  const id = matches.length===1 ? matches[0].id : Number(routeId);
  const apiEnabled = routeId !== "" && !Number.isNaN(id);

  const {
    data: officialData,
    isLoading,
    isError,
  } = useGetOfficial(id, {
    query: {
      enabled: apiEnabled,
      refetchOnWindowFocus: true,
      refetchInterval: apiEnabled ? 300000 : false,
      queryKey: getGetOfficialQueryKey(id),
    },
  });
  const official = isOfficialProfile(officialData) && (!bySlug || (officialData.slug === routeId && officialData.name === fallbackOfficial?.name))
    ? officialData
    : fallbackOfficial;
  const showLoading = isLoading && !official;

  const showMandate =
    official?.role === "consigliere" ||
    official?.role === "assessore" ||
    official?.role === "sindaco";

  const council = official?.role === "consigliere";
  const portrait = council && official ? portraits["../assets/consiglieri/"+official.slug+".webp"] : null;
  const gaps = official
    ? [
        !official.activities.length && "attività presso l’ente",
        !official.remunerations.length && "compensi",
        !official.declarations.length && "dichiarazioni",
        showMandate && !council && !official.votes?.length && "voti sulle delibere",
      ].filter((item): item is string => typeof item === "string")
    : [];

  const memberships = [...(official?.organi ?? []).filter(o=>overlaps(o.startDate,o.endDate,year))].sort(
    (a, b) =>
      Number(b.isCurrent) - Number(a.isCurrent) ||
      (b.startDate ?? "").localeCompare(a.startDate ?? ""),
  );
  if (!official && routeId === "salvatore-gennaro-vescio") {
    return <div className="civic-wrap people-profile">
      <PageMeta title="Salvatore Gennaro Vescio" path="/amministratori/salvatore-gennaro-vescio" description="Voti documentati nel Consiglio comunale del 21 luglio 2026." />
      <h1 className="civic-title">Salvatore Gennaro Vescio</h1>
      <p>Consigliere nella seduta del 21 luglio 2026. Questa scheda storica non attesta incarichi attuali.</p>
      <CouncilProfile person={{name:"Salvatore Gennaro Vescio",slug:routeId,organi:[],activities:[],votes:[],declarations:[],remunerations:[]}} year={year} setYear={setYear} tab={tab} setTab={setTab}/>
    </div>
  }
  return (
    <div className="civic-wrap people-profile">
      <PageMeta
        title={official?.name ?? "Profilo istituzionale"}
        description="Incarichi, documenti, proposte censite e dati elettorali disponibili nel registro civico di Lamezia Terme."
        path={`/amministratori/${encodeURIComponent(routeId)}`}
      />
      <div className="flex flex-wrap gap-x-6">
        <Link href={`/amministratori${fromList}`} className="people-return">
          <ArrowLeft className="h-4 w-4" />
          Torna agli amministratori
        </Link>
        {typeof fromOrgano === "string" && /^[a-z0-9-]+$/.test(fromOrgano) && (
          <Link className="people-return" href={`/organi/${fromOrgano}`}>
            <ArrowLeft aria-hidden="true" size={16} />
            Torna all’organo
          </Link>
        )}
      </div>
      {showLoading ? (
        <div className="rounded-2xl border border-border bg-muted/30 p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start gap-5">
            <Skeleton className="h-16 w-16 rounded-full" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-9 w-3/4" />
              <Skeleton className="h-4 w-40" />
            </div>
          </div>
        </div>
      ) : (isError && !official) || !official ? (
        <Empty className="border bg-muted/20">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <User />
            </EmptyMedia>
            <EmptyTitle className="font-display">
              Soggetto non trovato
            </EmptyTitle>
            <EmptyDescription>
              Il profilo richiesto non è disponibile nelle fonti consultabili.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <header className={council?"people-head cp-hero":"people-head"}>
            <span className="people-initials" aria-hidden="true">
              {portrait ? <img src={portrait} alt="" width={100} height={100}/> : initials(official.name)}
            </span>
            <div>
              <h1 className="civic-title">{official.name}</h1>
              <div className="flex flex-wrap items-baseline gap-2">
                <p className="text-xl font-semibold">
                  {official.roleTitle ||
                    ROLE_LABELS[official.role] ||
                    official.role}
                </p>
                {official.status === "cessato" && (
                  <Badge variant="outline">Incarico cessato</Badge>
                )}
                {official.group && (
                  <span className="text-muted-foreground">
                    {official.group}
                  </span>
                )}
              </div>
              {civilDayKey(official.appointmentDate) && (
                <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                  <CalendarClock className="h-4 w-4" aria-hidden="true" />
                  Inizio incarico · {formatDate(official.appointmentDate)}
                </div>
              )}
            </div>
          </header>

          {council && <CouncilProfile person={official} year={year} setYear={setYear} tab={tab} setTab={setTab}/>}
          {showMandate && (!council || tab===3) && (
            <>
              {!council && <ProfileVotes slug={official.slug} />}
              <OfficialMandate key={official.slug} person={official} year={year} />
              <Link
                href="/archivio-sedute"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                Consulta l’attività documentata nell’archivio consiliare
                <ChevronRight size={16} aria-hidden="true" />
              </Link>
            </>
          )}

          {(!council || tab===3) && <div>
            {memberships.length > 0 && (
              <Section icon={History} title="Incarichi negli organi">
                <ol className="people-timeline">
                  {memberships.map((o) => (
                    <li
                      key={JSON.stringify([
                        o.id,
                        o.termLabel,
                        o.startDate,
                        o.membershipRole,
                      ])}
                      data-current={o.isCurrent}
                    >
                      <div className="flex flex-wrap items-center gap-2 text-sm">
                        <span className="font-semibold">
                          {o.isCurrent ? "In carica" : "Storico"}
                        </span>
                        <span className="text-muted-foreground">
                          {!o.isCurrent && o.startDate && !o.endDate
                            ? "Data di riferimento · " + formatDate(o.startDate)
                            : formatDateRange(o.startDate, o.endDate)}
                        </span>
                      </div>
                      <Link
                        href={`/organi/${o.slug}`}
                        className="inline-flex min-h-11 items-center gap-2 text-lg font-semibold leading-snug text-primary hover:underline"
                      >
                        {o.name}{" "}
                        <ChevronRight
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                      </Link>
                      <p className="text-sm">
                        {[
                          o.membershipRole,
                          o.isCurrent && o.termLabel === "Mandato corrente"
                            ? null
                            : (o.termLabel ?? "Mandato non classificato"),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                      <div className="flex flex-wrap items-baseline gap-x-5">
                        {o.notes && (
                          <details className="mandate-disclosure">
                            <summary>Note sull’incarico</summary>
                            <p className="text-sm leading-6 text-muted-foreground">
                              {o.notes}
                            </p>
                          </details>
                        )}
                        {o.sourceUrl ? (
                          <a
                            href={o.sourceUrl}
                            aria-label={
                              o.sourceLabel
                                ? "Fonte · " + o.sourceLabel
                                : undefined
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:underline"
                          >
                            <ExternalLink
                              size={15}
                              className="shrink-0"
                              aria-hidden="true"
                            />
                            Fonte
                          </a>
                        ) : (
                          o.sourceLabel && (
                            <p className="mt-2 text-sm text-muted-foreground">
                              {o.sourceLabel}
                            </p>
                          )
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </Section>
            )}

            {official.biography && (
              <Section icon={User} title="Profilo e fonti">
                <LocalProfile text={official.biography} />
              </Section>
            )}

            {official.activities.some(a=>applies(a.date,year)) && (
              <Section icon={Briefcase} title="Attività svolte presso l'ente">
                <ul className="space-y-3">
                  {official.activities.filter(a=>applies(a.date,year)).map((a) => (
                    <li
                      key={a.id}
                      className="border-t border-border pt-3 first:border-t-0 first:pt-0"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-medium text-foreground">
                          {a.title}
                        </span>
                        {a.date && (
                          <span className="text-xs font-mono text-muted-foreground">
                            {formatDate(a.date)}
                          </span>
                        )}
                      </div>
                      {a.description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {a.description}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {official.remunerations.some(r=>applies(String(r.year),year)) && (
              <Section icon={Euro} title="Compensi percepiti dall'ente">
                <div className="divide-y divide-border/60">
                  {official.remunerations.filter(r=>applies(String(r.year),year)).map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                    >
                      <div>
                        <div className="font-medium text-foreground">
                          {r.type}
                          <span className="ml-2 font-mono text-xs text-muted-foreground">
                            {r.year}
                          </span>
                        </div>
                        {r.note && (
                          <p className="text-xs text-muted-foreground">
                            {r.note}
                          </p>
                        )}
                      </div>
                      <span className="font-mono font-semibold text-primary">
                        {formatAmount(r.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {official.declarations.some(d=>applies(d.date,year)) && (
              <Section icon={FileText} title="Dichiarazioni">
                <ul className="space-y-3">
                  {official.declarations.filter(d=>applies(d.date,year)).map((d) => (
                    <li key={d.id} className="border-t border-border py-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-medium text-foreground">
                          {d.title}
                        </span>
                        {d.date && (
                          <span className="text-xs font-mono text-muted-foreground">
                            {formatDate(d.date)}
                          </span>
                        )}
                      </div>
                      {d.content && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {d.content}
                        </p>
                      )}
                      {d.url && (
                        <a
                          href={d.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Apri documento
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {gaps.length > 0 && (
              <p className="border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
                Per questo profilo il registro non contiene dati su{" "}
                {new Intl.ListFormat("it-IT").format(gaps)}.
              </p>
            )}
          </div>}
        </>
      )}
    </div>
  );
}
