import { useState } from "react";
import { useRoute, Link } from "wouter";
import {
  useGetSeduta,
  useGetPublicationStoria,
  getGetSedutaQueryKey,
  getGetPublicationStoriaQueryKey,
} from "@workspace/api-client-react";
import {
  ArrowLeft,
  Calendar,
  FileText,
  MessageSquare,
  User,
  Building2,
  Vote,
  Layers,
  GitMerge,
  ChevronRight,
  Link2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { AlboLink } from "@/components/AlboLink";
import { PageMeta } from "@/components/seo/PageMeta";
import {
  MacrotemaBadge,
  macrotemaColors,
  macrotemaLabel,
} from "@/lib/macrotema";
import { CouncilSessionV0Detail } from "@/components/launch/CouncilSessionV0Card";
import { SessionProposalLinks } from "@/components/ProposalSessionLinks";
import { councilSessionV0DemoFixture } from "@/data/councilSessionV0";
import { findCouncilSessionV0ReviewedRecord } from "@/data/councilSessionV0Reviewed";

const VOTE_VARIANTS: Record<
  string,
  "success" | "destructive" | "warning" | "outline"
> = {
  favorevole: "success",
  contrario: "destructive",
  astenuto: "warning",
  assente: "outline",
};

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("it-IT", { dateStyle: "long", timeZone: "Europe/Rome" });
}

function SessionShareLink({ sessionId }: { sessionId: string }) {
  const [result, setResult] = useState<{ copied: boolean; url: string } | null>(null);

  async function copyLink() {
    // Share the reviewed detail only, never the visitor's archive query or fragment.
    const appBase = new URL(import.meta.env.BASE_URL, window.location.origin);
    const url = new URL(`convocazioni/${encodeURIComponent(sessionId)}`, appBase).href;
    try {
      await navigator.clipboard.writeText(url);
      setResult({ copied: true, url });
    } catch {
      setResult({ copied: false, url });
    }
  }

  return (
    <>
      <Button id="seduta-copy-link" className="min-h-11" type="button" variant="outline" onClick={copyLink}>
        <Link2 aria-hidden="true" className="h-4 w-4" />
        Copia link
      </Button>
      <div className={result ? "basis-full" : "sr-only"}>
        <p className="text-sm text-muted-foreground" role="status">
          {result ? result.copied ? "Link copiato." : "Copia il link dalla casella qui sotto." : ""}
        </p>
        {result && !result.copied && (
          <Input
            aria-label="Link alla scheda convocazione"
            className="mt-1 h-11 max-w-lg"
            onFocus={(event) => event.currentTarget.select()}
            readOnly
            value={result.url}
          />
        )}
      </div>
    </>
  );
}

function archiveLinkOnEntry() {
  const historyState = typeof window === "undefined" ? null : window.history.state;
  const filters = new URLSearchParams(historyState?.sessionArchiveSearch);
  const query = historyState?.sessionArchiveQuery ?? filters.get("q");
  const back = new URLSearchParams();
  if (typeof query === "string" && query.trim()) back.set("q", query.slice(0, 160));
  const month = filters.get("mese");
  const day = filters.get("giorno");
  const kind = filters.get("tipo");
  if (month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month)) back.set("mese", month);
  if (day && /^\d{4}-\d{2}-\d{2}$/.test(day)) back.set("giorno", day);
  if (kind === "consiglio" || kind === "commissioni") back.set("tipo", kind);
  const content = filters.get("contenuti");
  if (content === "articoli" || content === "video") back.set("contenuti", content);
  if (filters.get("senzaData") === "1") back.set("senzaData", "1");
  return back.size ? `/convocazioni?${back}` : "/convocazioni";
}

function SessionReturnLink() {
  // A fragment jump creates a history entry with no state. Keep the entry
  // link for this sitting only, even after jumping to the agenda and acts.
  const [href] = useState(archiveLinkOnEntry);
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
    >
      <ArrowLeft className="h-4 w-4" />
      {href === "/convocazioni" ? "Torna alle convocazioni" : "Torna ai risultati"}
    </Link>
  );
}

export function SedutaDetail() {
  const [, params] = useRoute("/convocazioni/:id");
  const routeId = params?.id ?? "";
  const reviewedSession = findCouncilSessionV0ReviewedRecord(routeId);
  const staticSession =
    reviewedSession ??
    (routeId === councilSessionV0DemoFixture.id
      ? councilSessionV0DemoFixture
      : undefined);
  const isStaticRoute = staticSession !== undefined;
  const id = routeId && !isStaticRoute ? Number(routeId) : NaN;

  const {
    data: seduta,
    isLoading,
    isError,
  } = useGetSeduta(id, {
    query: {
      enabled: !Number.isNaN(id) && !isStaticRoute,
      queryKey: getGetSedutaQueryKey(id),
    },
  });

  const { data: storia } = useGetPublicationStoria(id, {
    query: {
      enabled: !Number.isNaN(id) && !isStaticRoute && !!seduta,
      queryKey: getGetPublicationStoriaQueryKey(id),
    },
  });

  const storiaContracts = Array.isArray(storia?.contracts)
    ? storia.contracts
    : [];
  const storiaPnrrProjects = Array.isArray(storia?.pnrrProjects)
    ? storia.pnrrProjects
    : [];
  const storiaSiblings = Array.isArray(storia?.siblings) ? storia.siblings : [];
  const sedutaOdgPoints = Array.isArray(seduta?.odgPoints)
    ? seduta.odgPoints
    : [];
  const sedutaVotes = Array.isArray(seduta?.votes) ? seduta.votes : [];
  const sedutaInterventions = Array.isArray(seduta?.interventions)
    ? seduta.interventions
    : [];
  const storiaDelibere = storiaSiblings.filter(
    (s) => s.category === "delibera",
  );
  const storiaAltriAtti = storiaSiblings.filter(
    (s) => s.category !== "delibera",
  );

  const hasStoria =
    storia &&
    (storiaContracts.length > 0 ||
      storiaPnrrProjects.length > 0 ||
      storiaSiblings.length > 0 ||
      storia.originatingSeduta !== null);

  return (
    <div className="session-detail-page civic-wrap">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <SessionReturnLink key={routeId} />
        {reviewedSession?.provenance && (
          <SessionShareLink key={reviewedSession.id} sessionId={reviewedSession.id} />
        )}
      </div>

      {staticSession ? (
        <>
          <PageMeta
            title={
              staticSession.title.value ??
              (staticSession.isDemoFixture
                ? "Scheda demo convocazione"
                : "Scheda seduta")
            }
            description={
              staticSession.isDemoFixture
                ? "Fixture dimostrativa per verificare il formato minimo di una scheda seduta. Non rappresenta una convocazione reale."
                : staticSession.provenance
                  ? "Data, ordine del giorno, atti ufficiali e rassegna della seduta del Consiglio o della Commissione, quando disponibili."
                  : "Rassegna su una possibile seduta consiliare. La fonte istituzionale è ancora da acquisire."
            }
            path={`/convocazioni/${staticSession.id}`}
            type="article"
          />
          <CouncilSessionV0Detail session={staticSession} />
          <SessionProposalLinks sessionId={staticSession.id} />
        </>
      ) : isLoading ? (
        <div className="rounded-2xl border border-border bg-muted/30 p-6 md:p-8 space-y-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ) : isError || !seduta ? (
        <Empty className="border bg-muted/20">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileText />
            </EmptyMedia>
            <EmptyTitle className="font-display">Seduta non trovata</EmptyTitle>
            <EmptyDescription>
              La convocazione richiesta non esiste o non è più disponibile.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          <header className="session-masthead mb-10">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="eyebrow text-primary">
                  <Calendar className="h-3.5 w-3.5" />
                  {seduta.dataAtto ? "Data dell’atto" : "Inizio pubblicazione"} · {formatDate(seduta.dataAtto ?? seduta.pubStart)}
                </span>
                {seduta.organo ? (
                  <Link href={`/organi/${seduta.organo.slug}`}>
                    <Badge
                      variant="secondary"
                      className="uppercase tracking-wide gap-1.5 hover:bg-secondary/80 transition-colors"
                    >
                      <Building2 className="h-3.5 w-3.5" />
                      {seduta.organo.name}
                    </Badge>
                  </Link>
                ) : (
                  seduta.subcategory && (
                    <Badge
                      variant="secondary"
                      className="uppercase tracking-wide"
                    >
                      {seduta.subcategory === "consiglio"
                        ? "Consiglio Comunale"
                        : seduta.subcategory === "commissione"
                          ? "Commissione"
                          : seduta.subcategory}
                    </Badge>
                  )
                )}
                {seduta.isNew && <Badge variant="brand">Nuovo</Badge>}
              </div>
              <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight leading-tight">
                {seduta.oggetto}
              </h1>
              {seduta.provenienza && (
                <p className="text-sm text-muted-foreground">
                  {seduta.provenienza}
                </p>
              )}
              {seduta.macrotema && seduta.macrotema !== "altro" && (
                <MacrotemaBadge macrotema={seduta.macrotema} size="lg" />
              )}
              <div className="pt-1">
                <AlboLink />
              </div>
            </div>
          </header>

          {/* Ordine del giorno — punti con macrotema per punto */}
          {sedutaOdgPoints.length > 0 && (
            <>
              <div className="mb-6 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand/10 text-brand">
                  <Layers className="h-4 w-4" />
                </span>
                <h2 className="text-xl md:text-2xl font-display font-bold tracking-tight">
                  Ordine del giorno
                </h2>
              </div>
              <ol className="mb-10 space-y-3">
                {sedutaOdgPoints.map((punto) => (
                  <li
                    key={punto.index}
                    className="rounded-xl border border-border bg-card p-4"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand">
                        {punto.index}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm leading-snug text-foreground">
                          {punto.text}
                        </p>
                        {punto.macrotema && punto.macrotema !== "altro" && (
                          <span
                            className={`mt-1.5 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${macrotemaColors(punto.macrotema)}`}
                          >
                            {macrotemaLabel(punto.macrotema)}
                          </span>
                        )}
                      </div>
                    </div>
                    {Array.isArray(punto.outcomes) &&
                      punto.outcomes.length > 0 && (
                        <div className="mt-3 ml-10 space-y-1.5">
                          {punto.outcomes.map((out, oi) => (
                            <Link
                              key={oi}
                              href={
                                out.type === "contract"
                                  ? `/contratti/${out.id}`
                                  : `/albo/${out.id}`
                              }
                              className="flex items-center gap-2 rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-xs font-medium text-muted-foreground hover:border-brand/40 hover:text-brand transition-colors"
                            >
                              <span className="shrink-0 rounded border px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide">
                                {out.type === "contract"
                                  ? "Contratto"
                                  : out.type === "delibera"
                                    ? "Delibera"
                                    : "Atto"}
                              </span>
                              <span className="flex-1 truncate">
                                {out.title}
                              </span>
                              <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                            </Link>
                          ))}
                        </div>
                      )}
                  </li>
                ))}
              </ol>
            </>
          )}

          <div className="mb-6 flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand/10 text-brand">
              <MessageSquare className="h-4 w-4" />
            </span>
            <h2 className="text-xl md:text-2xl font-display font-bold tracking-tight">
              Resoconto stenografico
            </h2>
          </div>

          {seduta.summary && (
            <details className="mb-4 border-y border-border text-sm">
              <summary className="min-h-11 cursor-pointer py-3 font-semibold">Sintesi della seduta</summary>
              <p className="whitespace-pre-line pb-4 leading-relaxed">{seduta.summary}</p>
            </details>
          )}

          {sedutaInterventions.length > 0 ? (
            <ol className="relative space-y-6 border-l-2 border-border pl-6">
              {sedutaInterventions.map((intervento) => (
                <li key={intervento.id} className="relative">
                  <span className="absolute -left-[2.05rem] flex h-8 w-8 items-center justify-center rounded-full border-4 border-background bg-brand/10 text-brand">
                    <User className="h-4 w-4" />
                  </span>
                  <details className="border-b border-border">
                    <summary className="min-h-11 cursor-pointer py-2 marker:text-primary">
                      <span className="font-display font-bold text-foreground">
                        {intervento.speakerName}
                      </span>
                      {intervento.speakerRole && (
                        <span className="ml-2 text-xs text-muted-foreground">
                          {intervento.speakerRole}
                        </span>
                      )}
                    </summary>
                    <p className="pb-4 text-sm leading-relaxed text-foreground/90 whitespace-pre-line">
                      {intervento.content}
                    </p>
                  </details>
                </li>
              ))}
            </ol>
          ) : (
            <Empty className="border bg-muted/20">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FileText />
                </EmptyMedia>
                <EmptyTitle className="font-display">
                  Resoconto non disponibile
                </EmptyTitle>
                <EmptyDescription>
                  Il resoconto stenografico non è ancora stato pubblicato per
                  questa seduta.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}

          {sedutaVotes.length > 0 && (
            <>
              <div className="mt-10 mb-6 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand/10 text-brand">
                  <Vote className="h-4 w-4" />
                </span>
                <h2 className="text-xl md:text-2xl font-display font-bold tracking-tight">
                  Esito delle votazioni
                </h2>
              </div>
              <ul className="space-y-2">
                {sedutaVotes.map((v) => (
                  <li key={v.officialId}>
                    <Link
                      href={`/amministratori/${v.officialId}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/60 p-3 transition-colors hover:border-brand/40"
                    >
                      <span className="text-sm font-medium text-foreground">
                        {v.name}
                      </span>
                      <Badge
                        variant={VOTE_VARIANTS[v.vote] ?? "outline"}
                        className="capitalize shrink-0"
                      >
                        {v.vote}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}

          {/* Storia collegata — contratti, PNRR e atti fratelli */}
          {hasStoria && (
            <>
              <div className="mt-10 mb-6 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand/10 text-brand">
                  <GitMerge className="h-4 w-4" />
                </span>
                <h2 className="text-xl md:text-2xl font-display font-bold tracking-tight">
                  Storia collegata
                </h2>
              </div>
              <p className="mb-4 text-sm text-muted-foreground">
                Contratti e atti collegati a questa seduta tramite CIG o CUP.
              </p>

              <div className="space-y-6">
                {storiaContracts.length > 0 && (
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      <Building2 className="h-3.5 w-3.5" />
                      Appalti collegati ({storiaContracts.length})
                    </h3>
                    <div className="space-y-2">
                      {storiaContracts.map((c) => (
                        <Link
                          key={c.id}
                          href={`/contratti/${c.id}`}
                          className="block"
                        >
                          <Card className="group p-4 transition-all hover:shadow-md hover:-translate-y-0.5 hover:border-brand/40">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-medium text-foreground text-sm leading-snug group-hover:text-brand transition-colors line-clamp-2 flex-1">
                                {c.title}
                              </p>
                              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 transition-transform group-hover:translate-x-0.5" />
                            </div>
                            {c.cig && (
                              <p className="mt-1 font-mono text-xs text-muted-foreground">
                                CIG {c.cig}
                              </p>
                            )}
                          </Card>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {storiaPnrrProjects.length > 0 && (
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      Progetti PNRR collegati ({storiaPnrrProjects.length})
                    </h3>
                    <div className="space-y-2">
                      {storiaPnrrProjects.map((p) => (
                        <Link key={p.id} href="/pnrr" className="block">
                          <Card className="group p-4 transition-all hover:shadow-md hover:-translate-y-0.5 hover:border-brand/40">
                            <p className="font-medium text-foreground text-sm leading-snug group-hover:text-brand transition-colors">
                              {p.title}
                            </p>
                            <p className="mt-1 font-mono text-xs text-muted-foreground">
                              CUP {p.cup}
                            </p>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Delibere: esiti della seduta */}
                {storiaDelibere.length > 0 && (
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      <FileText className="h-3.5 w-3.5" />
                      Delibere approvate ({storiaDelibere.length})
                    </h3>
                    <div className="space-y-2">
                      {storiaDelibere.map((s) => (
                        <Link
                          key={s.publicId}
                          href={`/albo/${s.publicId}`}
                          className="block"
                        >
                          <Card className="group p-4 transition-all hover:shadow-md hover:-translate-y-0.5 hover:border-brand/40">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-medium text-foreground text-sm leading-snug group-hover:text-brand transition-colors line-clamp-2 flex-1">
                                {s.oggetto}
                              </p>
                              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 transition-transform group-hover:translate-x-0.5" />
                            </div>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Altri atti collegati */}
                {storiaAltriAtti.length > 0 && (
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      <GitMerge className="h-3.5 w-3.5" />
                      Altri atti collegati ({storiaAltriAtti.length})
                    </h3>
                    <div className="space-y-2">
                      {storiaAltriAtti.map((s) => (
                        <Link
                          key={s.publicId}
                          href={`/albo/${s.publicId}`}
                          className="block"
                        >
                          <Card className="group p-4 transition-all hover:shadow-md hover:-translate-y-0.5 hover:border-brand/40">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-medium text-foreground text-sm leading-snug group-hover:text-brand transition-colors line-clamp-2 flex-1">
                                {s.oggetto}
                              </p>
                              <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0 transition-transform group-hover:translate-x-0.5" />
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {s.tipologia}
                            </p>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
