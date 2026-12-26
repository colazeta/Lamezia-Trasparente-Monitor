import { ReportLocali, usaSchedeLocali } from "./monitoraggio/SchedaLocale";
import { SectionCover } from "@/components/layout/SectionCover";
import { useMemo } from "react";
import { Registro } from "./monitoraggio/Registro";
import { Link } from "wouter";
import {
  useListMonitoringReports,
  getListMonitoringReportsQueryKey,
  type MonitoringReport,
} from "@workspace/api-client-react";
import {
  Telescope,
  Plus,
  FileText,
  Landmark,
  ArrowRight,
  ThumbsUp,
  Minus,
  ThumbsDown,
  Paperclip,
  MessageSquareWarning,
  ListChecks,
  Gavel,
  ClipboardList,
  ShieldCheck,
  FileQuestion,
} from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { asApiList } from "@/lib/apiList";

const ASSESSMENT_META: Record<
  MonitoringReport["overallAssessment"],
  { label: string; icon: typeof ThumbsUp; className: string }
> = {
  positivo: {
    label: "Positivo",
    icon: ThumbsUp,
    className:
      "border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  },
  neutro: {
    label: "Neutro",
    icon: Minus,
    className:
      "border-transparent bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300",
  },
  critico: {
    label: "Critico",
    icon: ThumbsDown,
    className:
      "border-transparent bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300",
  },
};

const HUB_MODULES = [
  {
    id: "presidi",
    title: "Quali controlli spettano al Comune?",
    links: [
      { href: "/presidi", label: "Presìdi comunali" },
      { href: "/piao", label: "PIAO · Misure e scadenze" },
      {
        href: "/presidi?vista=casi&stato=da_verificare",
        label: "Casi da chiarire",
      },
    ],
    icon: ShieldCheck,
  },
  {
    id: "criticita-pubbliche",
    title: "Quali problemi sono stati segnalati?",
    links: [{ href: "/criticita-pubbliche", label: "Criticità pubbliche" }],
    icon: MessageSquareWarning,
  },
  {
    id: "programma-sotto-verifica",
    title: "A che punto sono le promesse del 2025?",
    links: [
      {
        href: "/promessometro",
        label: "Programma di Mario Murone e liste collegate",
      },
    ],
    icon: ListChecks,
  },
  {
    id: "atti-prodotti",
    title: "Cosa ha deciso il Comune?",
    links: [
      { href: "/delibere", label: "Delibere" },
      { href: "/albo/", label: "Albo Pretorio" },
    ],
    icon: Gavel,
  },
  {
    id: "risorse-affidamenti",
    title: "Come vengono spesi i fondi pubblici?",
    links: [
      { href: "/contratti", label: "Contratti" },
      { href: "/incarichimetro", label: "Incarichi e consulenze" },
      { href: "/pnrr", label: "PNRR" },
    ],
    icon: ClipboardList,
  },
  {
    id: "memoria-civica",
    title: "Legalità e beni confiscati",
    links: [
      { href: "/legalita", label: "Legalità" },
      { href: "/beni-confiscati", label: "Beni confiscati" },
    ],
    icon: ShieldCheck,
  },
  {
    id: "cosa-manca",
    title: "Manca un documento?",
    links: [
      {
        href: "/accesso-civico",
        label: "Prepara una richiesta di accesso civico",
      },
    ],
    icon: FileQuestion,
  },
];

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return format(d, "d MMMM yyyy", { locale: it });
}

export function Monitoraggio() {
  return (
    <div className="container mx-auto max-w-6xl px-4 py-5 md:py-8">
      <SectionCover section="partecipa" title="Monitor civico" data-tour="monitoring-intro">
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Segui atti e risposte del Comune. Verifica le segnalazioni sulle fonti
          ufficiali. Da sole non dimostrano responsabilità individuali.
        </p>
        <div className="mt-1 flex flex-wrap gap-x-4 text-sm font-semibold">
          <a
            href="#monitor-civico-moduli"
            className="inline-flex min-h-11 items-center gap-2 hover:underline"
          >
            Percorsi <ArrowRight size={16} aria-hidden />
          </a>
          <a
            href="#monitor-civico-report"
            className="inline-flex min-h-11 items-center gap-2 hover:underline"
          >
            Report civici <ArrowRight size={16} aria-hidden />
          </a>
          <Link href="/metodologia" className="inline-flex min-h-11 items-center hover:underline">
            Fonti e cautele
          </Link>
        </div>
      </SectionCover>

      <Registro />

      <nav aria-labelledby="monitor-civico-moduli" className="mt-10">
        <h2 id="monitor-civico-moduli" className="mb-4 scroll-mt-24 font-display text-2xl font-bold">
          Scegli una domanda
        </h2>
        <ul className="divide-y divide-border border-y border-border">
          {HUB_MODULES.map(({ id, title, icon: Icon, links }) => (
            <li
              key={id}
              id={id}
              className="grid scroll-mt-24 gap-x-6 py-3 md:grid-cols-2 md:items-center"
            >
              <h3 className="flex items-start gap-3 text-lg font-bold leading-snug">
                <Icon
                  className="mt-1 h-5 w-5 shrink-0 text-primary"
                  aria-hidden
                />
                {title}
              </h3>
              <div className="flex flex-wrap gap-x-5 pl-8 md:pl-0">
                {links.map(({ href, label }) => (
                  <Link
                    key={href}
                    href={href}
                    className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary hover:underline"
                  >
                    {label}{" "}
                    <ArrowRight className="shrink-0" size={15} aria-hidden />
                  </Link>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </nav>

      {usaSchedeLocali() ? <ReportLocali /> : <ReportConnessi />}
    </div>
  );
}

function ReportConnessi() {
  const { data, isLoading, isError } = useListMonitoringReports(undefined, {
    query: { queryKey: getListMonitoringReportsQueryKey() },
  });

  const reports = useMemo(() => asApiList<MonitoringReport>(data), [data]);

  return (
      <section
        aria-labelledby="monitor-civico-report"
        className="mt-10"
        data-tour="monitoring-phases"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2
            id="monitor-civico-report"
            tabIndex={-1}
            className="scroll-mt-24 font-display text-2xl font-bold tracking-tight"
          >
            Report civici
          </h2>
          <Button
            data-tour="monitoring-new"
            asChild
            variant="brand"
            className="min-h-11 gap-2"
          >
            <Link href="/monitoraggio/nuovo">
              <Plus className="h-4 w-4" aria-hidden />
              Crea un report
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-44 w-full rounded-2xl" />
            ))}
          </div>
        ) : isError && reports.length === 0 ? (
          <p role="status">
            Report temporaneamente non disponibili. Riprova più tardi.
          </p>
        ) : reports.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Telescope className="h-6 w-6" />
              </EmptyMedia>
              <EmptyTitle>Ancora nessun report pubblicato</EmptyTitle>
              <EmptyDescription>
                Sii il primo a monitorare un progetto: scegli un appalto o un
                progetto PNRR e racconta com'è andato.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {reports.map((report) => (
              <ReportCard key={report.id} report={report} />
            ))}
          </div>
        )}
      </section>
  );
}

function ReportCard({ report }: { report: MonitoringReport }) {
  const assessment = ASSESSMENT_META[report.overallAssessment];
  const AssessmentIcon = assessment.icon;
  const SubjectIcon = report.subjectType === "pnrr" ? Landmark : FileText;

  return (
    <Link
      href={`/monitoraggio/${report.id}`}
      className="group"
      data-testid={`card-monitoraggio-${report.id}`}
    >
      <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-brand/50">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge
            className={`gap-1 text-xs shadow-none ${assessment.className}`}
          >
            <AssessmentIcon className="h-3 w-3" />
            {assessment.label}
          </Badge>
          <Badge variant="outline" className="gap-1 text-xs shadow-none">
            <SubjectIcon className="h-3 w-3" />
            {report.subjectType === "pnrr" ? "PNRR" : "Appalto"}
          </Badge>
          {report.cig ? (
            <Badge variant="outline" className="font-mono text-xs shadow-none">
              CIG {report.cig}
            </Badge>
          ) : report.cup ? (
            <Badge variant="outline" className="font-mono text-xs shadow-none">
              CUP {report.cup}
            </Badge>
          ) : null}
        </div>

        <h2 className="mt-3 font-display text-lg font-bold leading-snug tracking-tight">
          {report.title}
        </h2>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
          {report.subjectTitle}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-xs text-muted-foreground">
          <span>
            {report.authorName ? `${report.authorName} · ` : ""}
            {formatDate(report.publishedAt ?? report.createdAt)}
          </span>
          <span className="flex items-center gap-2">
            {report.attachments.length > 0 && (
              <span className="inline-flex items-center gap-1">
                <Paperclip className="h-3 w-3" />
                {report.attachments.length}
              </span>
            )}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
          </span>
        </div>
      </article>
    </Link>
  );
}
