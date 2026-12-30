import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { isUnpublishedService } from "@/lib/queryRetry";
import { SectionCover } from "@/components/layout/SectionCover";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  useListConfiscatedAssets,
  useGetConfiscatedAssetsSummary,
  type ConfiscatedAsset,
  type ConfiscatedAssetStatus,
  type ListConfiscatedAssetsParams,
} from "@workspace/api-client-react";
import {
  MapPin,
  Building2,
  ArrowRight,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import {
  ConfiscatedAssetsMap,
  STATUS_COLOR,
  STATUS_LABEL,
} from "@/components/ConfiscatedAssetsMap";
import { CivicMonitorReturn } from "@/components/CivicMonitorReturn";
import { DocumentedConfiscatedAssetsRegistry } from "@/components/DocumentedConfiscatedAssetsRegistry";

const STATUS_BADGE: Record<ConfiscatedAssetStatus, string> = {
  sequestrato:
    "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  confiscato: "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  assegnato:
    "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  riutilizzato:
    "border-purple-500/40 bg-purple-500/10 text-purple-700 dark:text-purple-400",
};

function StatusBadge({ status }: { status: ConfiscatedAssetStatus }) {
  return (
    <Badge
      variant="status"
      className={`text-xs ${STATUS_BADGE[status]}`}
      data-testid={`badge-status-${status}`}
    >
      {STATUS_LABEL[status] ?? status}
    </Badge>
  );
}

function SummaryCards() {
  const { data: summary } = useGetConfiscatedAssetsSummary();

  if (!summary || !summary.totale) return null;

  const figures = [
    ["Beni mappati", summary.totale, `${summary.geolocalizzati} geolocalizzati`],
    ["Confiscati", summary.confiscati, `${summary.sequestrati} ancora sequestrati`],
    ["Assegnati", summary.assegnati, "Affidati a enti o associazioni"],
    ["Riutilizzati", summary.riutilizzati, "Restituiti alla collettività"],
  ] as const;

  return (
    <dl className="mb-8 grid grid-cols-2 gap-x-6 border-t border-border lg:grid-cols-4">
      {figures.map(([label, value, hint]) => (
        <div key={label} className="border-b border-border py-4">
          <dt className="text-sm text-muted-foreground">{label}</dt>
          <dd className="mt-1">
            <span className="font-display text-3xl font-bold tracking-tight">{value}</span>
            <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function BeniConfiscati() {
  const [status, setStatus] = useState<string>("all");
  const [tipologia, setTipologia] = useState<string>("all");

  const { data: summary } = useGetConfiscatedAssetsSummary();

  const params = useMemo(() => {
    const p: ListConfiscatedAssetsParams = {};
    if (status !== "all") p.status = status as ConfiscatedAssetStatus;
    if (tipologia !== "all") p.tipologia = tipologia;
    return p;
  }, [status, tipologia]);

  const { data, isLoading, isError, error } = useListConfiscatedAssets(params);
  // Senza archivio la mappa non può comparire: le schede bastano da sole.
  const unlinked = isUnpublishedService(error);
  const assets = Array.isArray(data) ? data : undefined;

  const filtered = status !== "all" || tipologia !== "all";
  const tipologie = useMemo(
    () => Array.isArray(summary?.perTipologia)
      ? summary.perTipologia.map((t) => t.tipologia)
      : [],
    [summary],
  );

  return (
    <div className="civic-wrap pb-12">
      <SectionCover section="beni" title="Beni confiscati alle mafie">
        <p>Immobili sequestrati e confiscati alla criminalità organizzata. Censimento in corso.</p>
      </SectionCover>
      <CivicMonitorReturn percorso="riuso" />

      <DocumentedConfiscatedAssetsRegistry />

      {!unlinked && (
        <>
      <div className="mb-5 max-w-3xl space-y-2">
        <h2 className="title-section">
          Sulla mappa
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          Solo i beni con una posizione verificata. Gli altri sono nelle schede qui
          sopra.
        </p>
      </div>

      <SummaryCards />

      {assets && assets.length > 0 ? (
        <Card data-tour="beni-list" className="mb-8 overflow-hidden p-0">
          <ConfiscatedAssetsMap assets={assets} className="h-[460px] w-full" />
          <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-border p-3 text-xs">
            {(Object.keys(STATUS_LABEL) as ConfiscatedAssetStatus[]).map(
              (s) => (
                <span key={s} className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-3 w-3 rounded-full"
                    style={{ backgroundColor: STATUS_COLOR[s] }}
                  />
                  {STATUS_LABEL[s]}
                </span>
              ),
            )}
          </div>
        </Card>
      ) : null}

      {(filtered || !!summary?.totale || !!assets?.length) && (
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger aria-label="Stato" className="w-[200px]" data-testid="filter-status">
            <SelectValue placeholder="Stato" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tutti gli stati</SelectItem>
            <SelectItem value="sequestrato">Sequestrati</SelectItem>
            <SelectItem value="confiscato">Confiscati</SelectItem>
            <SelectItem value="assegnato">Assegnati</SelectItem>
            <SelectItem value="riutilizzato">Riutilizzati</SelectItem>
          </SelectContent>
        </Select>

        <Select value={tipologia} onValueChange={setTipologia}>
          <SelectTrigger aria-label="Tipologia" className="w-[220px]" data-testid="filter-tipologia">
            <SelectValue placeholder="Tipologia" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tutte le tipologie</SelectItem>
            {tipologie.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {filtered && (
          <button
            type="button"
            className="min-h-11 text-sm font-semibold text-primary hover:underline"
            onClick={() => { setStatus("all"); setTipologia("all"); }}
          >
            Azzera filtri
          </button>
        )}
      </div>
      )}

      {isError || (!isLoading && !assets) ? (
        <p role="status">Mappa temporaneamente indisponibile. Le schede documentate restano consultabili.</p>
      ) : isLoading ? (
        <ListSkeleton label="Caricamento delle schede…" rows={3} />
      ) : assets && assets.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {assets.map((a) => (
            <AssetCard key={a.id} asset={a} />
          ))}
        </div>
      ) : !filtered ? (
        <p role="status">Nessuna posizione puntuale supera ancora i criteri di pubblicazione.</p>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Nessun bene trovato</EmptyTitle>
            <EmptyDescription>
              Non ci sono beni confiscati che corrispondono ai filtri selezionati.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
        </>
      )}
    </div>
  );
}

function AssetCard({ asset }: { asset: ConfiscatedAsset }) {
  return (
    <Link href={`/beni-confiscati/${asset.slug}`}>
      <Card
        className="flex h-full cursor-pointer flex-col gap-3 p-5 transition-colors hover:border-brand/50"
        data-testid={`card-asset-${asset.slug}`}
      >
        <div className="flex items-start justify-between gap-2">
          <StatusBadge status={asset.status} />
          {asset.tipologia && (
            <Badge variant="secondary" className="text-xs">
              {asset.tipologia}
            </Badge>
          )}
        </div>

        <h2 className="font-display text-base font-semibold leading-tight">
          {asset.denominazione}
        </h2>

        {(asset.indirizzo || asset.geoAddress) && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {asset.geoAddress || asset.indirizzo}
            </span>
          </div>
        )}

        {asset.assegnatario?.trim() && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Building2 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{asset.assegnatario}</span>
          </div>
        )}

        {asset.destinazioneUso?.trim() && (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {asset.destinazioneUso}
          </p>
        )}

        <div className="mt-auto flex items-center gap-1 pt-1 text-xs font-medium text-brand">
          Dettagli <ArrowRight className="h-3.5 w-3.5" />
        </div>
      </Card>
    </Link>
  );
}
