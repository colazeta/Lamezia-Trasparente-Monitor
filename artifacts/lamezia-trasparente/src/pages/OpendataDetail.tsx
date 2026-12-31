import { PageSkeleton } from "@/components/layout/LoadingSkeleton";
import { lazy, Suspense, useState } from "react";
import { useLocation, useRoute } from "wouter";
import {
  useGetOpendataDataset,
  type OpendataResource,
} from "@workspace/api-client-react";
import {
  ExternalLink,
  Download,
  FileSpreadsheet,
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
import { PageMeta } from "@/components/seo/PageMeta";
import { RecordUnavailable } from "@/components/RecordUnavailable";
import { ResourceTable } from "@/components/opendata/ResourceTable";
import { SheetBar, SheetCover } from "@/components/opendata/sheet/SheetFrame";
import { apiUrl } from "@/lib/apiBaseUrl";

const Fuel = lazy(() => import("./Fuel").then(({ Fuel }) => ({ default: Fuel })));

export function OpendataDetail() {
  const [, params] = useRoute("/opendata/:id");
  if (params?.id === "carburanti") {
    return (
      <>
        <PageMeta
          title="Prezzi dei carburanti"
          description="Prezzi comunicati dai distributori di Lamezia Terme, con mappa e andamento."
          path="/opendata/carburanti"
        />
        <Suspense fallback={<PageSkeleton path="/opendata/carburanti" />}>
          <Fuel />
        </Suspense>
      </>
    );
  }
  return <MunicipalDatasetDetail />;
}

function MunicipalDatasetDetail() {
  const [, params] = useRoute("/opendata/:id");
  const [, navigate] = useLocation();
  const id = params?.id ? Number(params.id) : NaN;
  const {
    data: dataset,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetOpendataDataset(id);
  const back = { href: "/opendata", label: "Torna al catalogo" };

  if (isLoading) {
    return (
      <div className="civic-wrap od-page space-y-4">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="mt-6 h-40 w-full" />
      </div>
    );
  }
  if (isError || !dataset) {
    return (
      <div className="civic-wrap od-page">
        <RecordUnavailable error={error} back={back} missing="Dataset non trovato" onRetry={() => void refetch()}>
          <a
            className="inline-flex min-h-11 items-center gap-1.5 hover:underline"
            href="https://opendata.comune.lamezia-terme.cz.it"
            target="_blank"
            rel="noopener noreferrer"
          >
            Portale comunale <ExternalLink size={16} aria-hidden="true" />
          </a>
        </RecordUnavailable>
      </div>
    );
  }

  const modified = formatDate(dataset.metadataModified);
  return (
    <div className="ds">
      <PageMeta
        title={dataset.title}
        description="Dataset del Comune di Lamezia Terme: risorse, formati e aggiornamento."
        path={`/opendata/${dataset.id}`}
      />
      <SheetBar
        backLabel={back.label}
        onBack={() => navigate(back.href)}
        shareUrl={() => window.location.href}
      />
      <SheetCover
        id="catalogo-comunale"
        title={dataset.title}
        place={dataset.holderName ?? "Comune di Lamezia Terme"}
        facts={[
          dataset.category ?? dataset.theme,
          modified !== "—" && `Aggiornato il ${modified}`,
        ]}
        files={[]}
      />
      <div className="civic-wrap ds-body">
        <section className="ds-part" aria-labelledby="dataset-files">
          <h2 id="dataset-files">{dataset.resources.length === 1 ? "Il file" : `I file (${dataset.resources.length})`}</h2>
          {dataset.description && <p className="whitespace-pre-line">{dataset.description}</p>}
          <div className="mt-3 divide-y divide-border border-y border-border">
            {!dataset.resources.length && (
              <p className="py-4 text-sm text-muted-foreground">
                La scheda comunale non elenca file scaricabili.
              </p>
            )}
            {dataset.resources.map((r) => (
              <ResourceItem key={r.id} resource={r} />
            ))}
          </div>
        </section>
        {/* Interoperabilità: metadati DCAT-AP_IT e API CKAN */}
        <InteropLinks
          dcatUrl={apiUrl(`/api/opendata/datasets/${dataset.id}/dcat.jsonld`)}
          apiUrl={apiUrl(
            `/api/3/action/package_show?id=${encodeURIComponent(dataset.sourceId)}`,
          )}
        />
        <footer className="ds-source">
          <p>
            Fonte · {dataset.portalUrl
              ? <a href={dataset.portalUrl}>Scheda ufficiale sul portale Opendata</a>
              : "Portale Open Data del Comune"}
            {(dataset.licenseTitle ?? dataset.licenseId) && <> · {dataset.licenseTitle ?? dataset.licenseId}</>}
          </p>
          <dl className="mt-3">
            {[["Aggiornamento", dataset.frequency], ["Tema", dataset.theme], ["Parole chiave", dataset.tags?.join(", ")]]
              .map(([label, value]) => value && [<dt key={label}>{label}</dt>, <dd key={`${label}-v`}>{value}</dd>])}
          </dl>
        </footer>
      </div>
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
                className="font-mono text-xs shadow-none"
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
