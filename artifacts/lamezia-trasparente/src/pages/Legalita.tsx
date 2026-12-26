import { Link, useSearch } from "wouter";
import {
  useGetLegalitySection,
  type LegalityRequirement,
  type LegalityRequirementStatus,
  type LegalityAreaWithRequirements,
} from "@workspace/api-client-react";
import {
  Scale,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  CircleDashed,
  MinusCircle,
  ExternalLink,
  FileText,
  Quote,
  RefreshCw,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";

import { SectionCover } from "@/components/layout/SectionCover";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { percorsi, type Percorso } from "@/lib/presidi/osservatorio";
import { Badge } from "@/components/ui/badge";
type StatusMeta = {
  label: string;
  icon: typeof CheckCircle2;
  badgeClass: string;
  dotClass: string;
};

const STATUS_META: Record<LegalityRequirementStatus, StatusMeta> = {
  present: {
    label: "Presente",
    icon: CheckCircle2,
    badgeClass: "border-success/30 bg-success/10 text-success",
    dotClass: "bg-success",
  },
  absent: {
    label: "Assente",
    icon: XCircle,
    badgeClass: "border-destructive/30 bg-destructive/10 text-destructive",
    dotClass: "bg-destructive",
  },
  partial: {
    label: "Parziale",
    icon: CircleDashed,
    badgeClass: "border-warning/30 bg-warning/10 text-warning",
    dotClass: "bg-warning",
  },
  not_applicable: {
    label: "Non applicabile",
    icon: MinusCircle,
    badgeClass: "border-border bg-muted text-muted-foreground",
    dotClass: "bg-muted-foreground",
  },
};

function statusMeta(status: string): StatusMeta {
  return (
    STATUS_META[status as LegalityRequirementStatus] ??
    STATUS_META.not_applicable
  );
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? null
    : format(d, "dd MMM yyyy, HH:mm", { locale: it });
}

const topics: Record<Percorso["id"], string> = {
  contratto: "Appalti",
  riuso: "Beni confiscati",
  territorio: "Urbanistica",
  contributo: "Contributi",
  servizio: "Servizi pubblici",
  prevenzione: "Prevenzione",
};

const references = [
  ["/contratti?vista=segnali", "Segnali nei contratti", "Un segnale indica cosa verificare. Da solo non prova un’irregolarità."],
  ["/beni-confiscati", "Beni confiscati e riuso", "Le sedi documentate e le fonti su chi le gestisce."],
  ["/presidi?vista=schede&funzione=AML", "Antiriciclaggio", "Responsabilità e formazione negli uffici comunali."],
  ["/presidi?vista=schede&funzione=AMF", "Verifiche antimafia", "Le schede sui controlli e sulle white list."],
  ["/cronaca?sviluppi=noti", "Sviluppi nella cronaca", "Rassegna parziale. Le notizie non provano responsabilità."],
  ["/accesso-civico", "Manca un documento?", "Prepara una richiesta di accesso civico."],
] as const;

function Guide() {
  const selected = new URLSearchParams(useSearch()).get("percorso");
  const route = percorsi.find((item) => item.id === selected) ?? percorsi[0];
  const destination = "/presidi?vista=schede&percorso=" + route.id;
  return (
    <>
      <nav aria-label="Percorsi di verifica" className="flex flex-wrap gap-1 border-b pb-3">
        {percorsi.map(({ id }) => (
          <Link
            key={id}
            className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold hover:bg-accent aria-[current=page]:bg-foreground aria-[current=page]:text-background sm:px-4 sm:text-base"
            aria-current={route.id === id ? "page" : undefined}
            href={"/legalita?percorso=" + id}
          >
            {topics[id]}
          </Link>
        ))}
      </nav>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
        <section aria-labelledby="guide-title">
          <div aria-live="polite" aria-atomic="true">
            <h2 id="guide-title" className="text-2xl font-bold tracking-tight">{route.titolo}</h2>
            <p className="mt-1 text-muted-foreground">{route.intro}</p>
          </div>
          <ol className="mt-4 grid gap-x-6 lg:grid-cols-2">
            {route.passi.map(([code, title], index) => (
              <li key={code}>
                <Link
                  className="flex min-h-14 items-center gap-3 border-b py-3 hover:text-primary"
                  href={destination + "&scheda=" + code}
                >
                  <span className="text-lg font-bold tabular-nums text-brand" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1 font-semibold">{title}</span>
                  <ChevronRight className="size-4 shrink-0 text-primary" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
          <Link className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline" href={destination}>
            Tutte le schede del percorso <ArrowRight size={17} aria-hidden="true" />
          </Link>
          <p className="text-sm text-muted-foreground">
            La mancanza di un documento pubblico non dimostra che un controllo sia stato omesso.
          </p>
        </section>
        <section aria-labelledby="guide-references">
          <h2 id="guide-references" className="text-2xl font-bold tracking-tight">Dove cercare</h2>
          <ul className="mt-2">
            {references.map(([href, title, caption]) => (
              <li key={href}>
                <Link href={href} className="civic-row">
                  <span><strong>{title}</strong><small>{caption}</small></span>
                  <ChevronRight size={18} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <nav aria-label="Fonti e approfondimenti" className="flex flex-wrap gap-x-6 border-y py-2 text-sm font-semibold text-primary">
        {[
          ["/presidi", "Presìdi comunali"],
          ["/presidi?vista=fonti", "Fonti e aggiornamenti"],
          ["/monitoraggio", "Monitor civico"],
          ["/cronaca", "Cronaca di Lamezia"],
          ["/legalita/trame-festival", "Trame - Festival"],
        ].map(([href, label]) => (
          <Link key={href} href={href} className="inline-flex min-h-11 items-center hover:underline">
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}

export function Legalita() {
  const { data, isLoading, isError } = useGetLegalitySection();
  const areas = Array.isArray(data?.areas) ? data.areas : [];
  const overallJudgment =
    typeof data?.overallJudgment === "string" ? data.overallJudgment : "";
  const hasContent = areas.length > 0 || Boolean(overallJudgment.trim());
  const updatedAt = formatDateTime(data?.updatedAt);

  return (
    <div className="civic-wrap space-y-6 pt-4 pb-14 md:space-y-8">
      <SectionCover section="legalita" title="Guida alle verifiche">
        <p>Scegli un tema e apri un passaggio per leggere le verifiche e le fonti.</p>
      </SectionCover>
      <Guide />
      {isLoading ? (
        <ListSkeleton label="Carico le valutazioni redazionali…" rows={2} />
      ) : hasContent ? (
        <div data-tour="legality-areas" className="space-y-8">
          <p className="text-sm text-muted-foreground">
            Le valutazioni sono redazionali, non un punteggio automatico.
          </p>
          {overallJudgment.trim() ? (
            <OverallJudgment text={overallJudgment} updatedAt={updatedAt} />
          ) : null}
          {areas.map((area) => (
            <AreaSection key={area.id} area={area} />
          ))}
        </div>
      ) : isError ? (
        <p role="status" className="text-sm text-muted-foreground">
          Le valutazioni redazionali sono temporaneamente indisponibili.
        </p>
      ) : null}
    </div>
  );
}

function OverallJudgment({
  text,
  updatedAt,
}: {
  text: string;
  updatedAt: string | null;
}) {
  return (
    <section
      data-tour="legality-overview"
      className="rounded-2xl border border-brand/30 bg-brand/5 p-6 md:p-8"
    >
      <div className="flex items-center gap-2 text-brand">
        <ShieldCheck className="h-5 w-5" />
        <h2 className="font-display text-lg font-bold tracking-tight">
          Giudizio complessivo della Redazione
        </h2>
      </div>
      <p className="mt-3 whitespace-pre-line text-foreground/90 leading-relaxed">
        {text}
      </p>
      {updatedAt ? (
        <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
          <RefreshCw className="h-3.5 w-3.5" />
          Aggiornato il {updatedAt}
        </div>
      ) : null}
    </section>
  );
}

function AreaSection({ area }: { area: LegalityAreaWithRequirements }) {
  const requirements = area.requirements;

  return (
    <section>
      <div className="mb-4">
        <h2 className="flex items-center gap-2 text-xl font-display font-bold tracking-tight">
          <Scale className="h-5 w-5 text-brand" />
          {area.title}
        </h2>
        {area.description ? (
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground whitespace-pre-line">
            {area.description}
          </p>
        ) : null}
      </div>

      {requirements.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {requirements.map((req) => (
            <RequirementCard key={req.id} requirement={req} />
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border bg-muted/20 p-4 text-sm text-muted-foreground">
          Nessun requisito ancora pubblicato per quest'area.
        </p>
      )}

      {area.finalJudgment.trim() ? (
        <div className="mt-4 rounded-xl border border-card-border bg-muted/30 p-5">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Quote className="h-4 w-4 text-brand" />
            Giudizio della Redazione su quest'area
          </div>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
            {area.finalJudgment}
          </p>
        </div>
      ) : null}
    </section>
  );
}

function RequirementCard({
  requirement,
}: {
  requirement: LegalityRequirement;
}) {
  const meta = statusMeta(requirement.status);
  const StatusIcon = meta.icon;

  return (
    <div className="flex flex-col rounded-xl border border-card-border bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="font-display font-bold leading-snug text-foreground">
          {requirement.title}
        </h3>
        <Badge
          variant="status"
          className={`shrink-0 gap-1 ${meta.badgeClass}`}
        >
          <StatusIcon className="h-3.5 w-3.5" />
          {meta.label}
        </Badge>
      </div>

      {requirement.description ? (
        <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">
          {requirement.description}
        </p>
      ) : null}

      {requirement.comment.trim() ? (
        <p className="mt-3 text-sm leading-relaxed text-foreground/90 whitespace-pre-line">
          {requirement.comment}
        </p>
      ) : null}

      {requirement.linkedActs.length > 0 ? (
        <div className="mt-4 space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Atti collegati
          </div>
          <ul className="space-y-1">
            {requirement.linkedActs.map((act, i) => (
              <li key={`${act.url}-${i}`}>
                <ActLink label={act.label} url={act.url} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function ActLink({ label, url }: { label: string; url: string }) {
  const isInternal = url.startsWith("/") && !url.startsWith("//");

  if (isInternal) {
    return (
      <Link
        href={url}
        className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
      >
        <FileText className="h-3.5 w-3.5 shrink-0" />
        {label}
      </Link>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
    >
      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
      {label}
    </a>
  );
}
