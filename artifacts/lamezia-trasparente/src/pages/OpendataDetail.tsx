import { lazy, Suspense, useState } from "react";
import { Link, useRoute } from "wouter";
import {
  useGetOpendataDataset,
  type OpendataResource,
} from "@workspace/api-client-react";
import {
  Database,
  ExternalLink,
  Download,
  ChevronLeft,
  Layers,
  Tag,
  Calendar,
  RefreshCw,
  FileSpreadsheet,
  ScrollText,
  Building2,
  Table2,
  ChevronDown,
  Braces,
  FileJson,
} from "lucide-react";
import { formatPublicTimeField as formatDate } from "@/lib/time";
import "./opendata.css";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { ResourceTable } from "@/components/opendata/ResourceTable";
import { apiUrl } from "@/lib/apiBaseUrl";

const Fuel = lazy(() => import("./Fuel").then(({ Fuel }) => ({ default: Fuel })));

export function OpendataDetail() {
  const [, params] = useRoute("/opendata/:id");
  if (params?.id === "carburanti") {
    return (
      <Suspense fallback={<p role="status">Caricamento prezzi…</p>}>
        <Fuel />
      </Suspense>
    );
  }
  return <MunicipalDatasetDetail />;
}

function MunicipalDatasetDetail() {
  const [, params] = useRoute("/opendata/:id");
  const id = params?.id ? Number(params.id) : NaN;
  const {
    data: dataset,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetOpendataDataset(id);
  const missing =
    !Number.isSafeInteger(id) ||
    id < 1 ||
    (error &&
      typeof error === "object" &&
      "status" in error &&
      error.status === 404);

  return (
    <div className="civic-wrap od-page">
      <Link
        href="/opendata"
        className="mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Torna al catalogo
      </Link>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-40 w-full mt-6" />
        </div>
      ) : isError || !dataset ? (
        <Empty className="border border-dashed border-border bg-muted/20">
          <EmptyHeader>
            <EmptyMedia variant="icon" className="bg-brand/10 text-brand">
              <Database className="h-6 w-6" />
            </EmptyMedia>
            <EmptyTitle className="font-display">
              {missing
                ? "Dataset non trovato"
                : "Scheda comunale non disponibile"}
            </EmptyTitle>
            <EmptyDescription>
              {missing
                ? "Verifica l’indirizzo o cerca il titolo nel catalogo."
                : "Non è stato possibile recuperare la scheda. Puoi riprovare o cercarla sul portale comunale."}
            </EmptyDescription>
            <div className="flex flex-wrap justify-center gap-3">
              {!missing && (
                <Button className="min-h-11" onClick={() => void refetch()}>
                  Riprova
                </Button>
              )}
              <a
                className="od-inline-link"
                href="https://opendata.comune.lamezia-terme.cz.it"
                target="_blank"
                rel="noopener noreferrer"
              >
                Portale comunale <ExternalLink size={16} aria-hidden="true" />
              </a>
            </div>
          </EmptyHeader>
        </Empty>
      ) : (
        <>
          {/* Header */}
          <div className="mb-6">
            <div className="mb-3 flex flex-wrap items-center gap-1.5">
              {dataset.category ? (
                <Badge variant="outline">
                  <Layers className="mr-1 h-3 w-3" />
                  {dataset.category}
                </Badge>
              ) : null}
              {dataset.theme ? (
                <Badge variant="outline">
                  <Tag className="mr-1 h-3 w-3" />
                  {dataset.theme}
                </Badge>
              ) : null}
            </div>
            <h1 className="civic-title">{dataset.title}</h1>
            {dataset.description ? (
              <p className="mt-3 whitespace-pre-line text-muted-foreground leading-relaxed max-w-3xl">
                {dataset.description}
              </p>
            ) : null}
          </div>

          {/* Metadata + portal link */}
          <div className="mb-6 grid gap-4 border-y border-border py-5 sm:grid-cols-2">
            <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-4 sm:col-span-2">
              <MetaRow
                label="Risorse"
                value={String(dataset.resourceCount)}
                icon={FileSpreadsheet}
              />
              <MetaRow
                label="Modifica dei metadati"
                value={formatDate(dataset.metadataModified)}
                icon={RefreshCw}
              />
              <MetaRow
                label="Frequenza"
                value={dataset.frequency}
                icon={Calendar}
              />
              <MetaRow
                label="Titolare"
                value={dataset.holderName}
                icon={Building2}
              />
              <MetaRow
                label="Licenza"
                value={dataset.licenseTitle ?? dataset.licenseId}
                icon={ScrollText}
              />
            </dl>
            {dataset.tags && dataset.tags.length > 0 ? (
              <div className="sm:col-span-2">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Tag
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {dataset.tags.map((t) => (
                    <Badge
                      key={t}
                      variant="outline"
                      className="text-[11px] shadow-none"
                    >
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>
            ) : null}
            {dataset.portalUrl ? (
              <div className="sm:col-span-2 border-t border-border/60 pt-4">
                <a
                  href={dataset.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="od-inline-link"
                >
                  <ExternalLink className="h-4 w-4" />
                  Scheda ufficiale sul portale Opendata
                </a>
              </div>
            ) : null}
          </div>

          {/* Resources */}
          <div className="mb-4 flex items-center gap-2">
            <Table2 className="h-5 w-5 text-brand" />
            <h2 className="text-xl font-display font-bold tracking-tight">
              Risorse
            </h2>
          </div>
          <div className="divide-y divide-border">
            {!dataset.resources.length && (
              <p className="py-4 text-sm text-muted-foreground">
                La scheda comunale non elenca file scaricabili.
              </p>
            )}
            {dataset.resources.map((r) => (
              <ResourceItem key={r.id} resource={r} />
            ))}
          </div>
          {/* Interoperabilità: metadati DCAT-AP_IT e API CKAN */}
          <InteropLinks
            dcatUrl={apiUrl(`/api/opendata/datasets/${dataset.id}/dcat.jsonld`)}
            apiUrl={apiUrl(
              `/api/3/action/package_show?id=${encodeURIComponent(dataset.sourceId)}`,
            )}
          />
        </>
      )}
    </div>
  );
}

function ResourceItem({ resource }: { resource: OpendataResource }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <div className="flex flex-col gap-3 py-5 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display font-bold text-foreground">
              {resource.name}
            </h3>
            {resource.format ? (
              <Badge
                variant="outline"
                className="font-mono text-[10px] shadow-none"
              >
                <FileSpreadsheet className="mr-1 h-3 w-3" />
                {resource.format.toUpperCase()}
              </Badge>
            ) : null}
            {resource.tabular ? (
              <Badge variant="outline">
                Anteprima disponibile
              </Badge>
            ) : null}
          </div>
          {resource.description ? (
            <p className="mt-1.5 text-sm text-muted-foreground">
              {resource.description}
            </p>
          ) : null}
          {resource.lastModified ? (
            <p className="mt-1.5 text-xs text-muted-foreground">
              Aggiornata il {formatDate(resource.lastModified)}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {resource.tabular ? (
            <Button
              variant="outline"
              size="sm"
              className="min-h-11"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
            >
              <Table2 className="mr-1.5 h-4 w-4" />
              {open ? "Nascondi" : "Anteprima"}
              <ChevronDown
                className={`ml-1 h-4 w-4 transition-transform ${
                  open ? "rotate-180" : ""
                }`}
              />
            </Button>
          ) : null}
          <Button size="sm" className="min-h-11" asChild>
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              download
            >
              <Download className="mr-1.5 h-4 w-4" />
              Scarica<span className="sr-only"> {resource.name}</span>
            </a>
          </Button>
        </div>
      </div>

      {resource.tabular && open ? (
        <div className="border-t border-border/60 py-5">
          <ResourceTable resourceId={resource.id} />
        </div>
      ) : null}
    </div>
  );
}

function InteropLinks({
  dcatUrl,
  apiUrl,
}: {
  dcatUrl: string;
  apiUrl: string;
}) {
  return (
    <details className="mt-4 border-t border-border py-3">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold text-primary">
        Metadati e API per il riuso
      </summary>
      <p className="mb-3 text-sm text-muted-foreground">
        Consulta i metadati in formato standard o interroga il catalogo via API.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" asChild className="min-h-11">
          <a href={dcatUrl} target="_blank" rel="noopener noreferrer">
            <FileJson className="mr-1.5 h-4 w-4" />
            Metadati DCAT-AP_IT
            <ExternalLink className="ml-1.5 h-3.5 w-3.5 opacity-60" />
          </a>
        </Button>
        <Button variant="outline" size="sm" asChild className="min-h-11">
          <a href={apiUrl} target="_blank" rel="noopener noreferrer">
            <Braces className="mr-1.5 h-4 w-4" />
            API CKAN (package_show)
            <ExternalLink className="ml-1.5 h-3.5 w-3.5 opacity-60" />
          </a>
        </Button>
      </div>
    </details>
  );
}

function MetaRow({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | null | undefined;
  icon: React.ComponentType<{ className?: string }>;
}) {
  if (!value || value === "—") return null;
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div className="flex flex-col">
        <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </dt>
        <dd className="text-sm text-foreground">{value}</dd>
      </div>
    </div>
  );
}
