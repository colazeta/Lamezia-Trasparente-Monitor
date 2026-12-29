import {
  Database,
  Download,
  ExternalLink,
  FileCheck2,
  MapPin,
  MapPinOff,
} from "lucide-react";

import {
  DOCUMENTED_CONFISCATED_ASSETS_DATA_PATH,
  documentedConfiscatedAssetsRegistry,
  type DocumentedConfiscatedAssetSource,
} from "@/data/documentedConfiscatedAssets";
import { withPublicBasePath } from "@/lib/publicBasePath";

const SOURCE_KIND_LABEL: Record<
  DocumentedConfiscatedAssetSource["source_kind"],
  string
> = {
  institutional: "Fonte istituzionale",
  manager: "Soggetto gestore",
  service_provider: "Soggetto attuatore",
  press: "Fonte giornalistica",
};

const euroFormatter = new Intl.NumberFormat("it-IT", {
  style: "currency", useGrouping: "always",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatIsoDate(value: string) {
  return dateFormatter.format(new Date(`${value}T00:00:00Z`));
}

export function DocumentedConfiscatedAssetsRegistry() {
  const registry = documentedConfiscatedAssetsRegistry;

  return (
    <section
      id="censimento-documentato"
      className="mb-12 space-y-6"
      aria-labelledby="censimento-documentato-title"
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-3xl space-y-2">
          <h2
            id="censimento-documentato-title"
            className="font-display text-2xl font-bold tracking-tight"
          >
            Primi siti di riuso documentati
          </h2>
          <p className="text-sm leading-6 text-muted-foreground">
            {registry.records.length} siti da fonti pubbliche. Il censimento non sostituisce l’inventario ANBSC.
          </p>
        </div>

        <a
          href={withPublicBasePath(DOCUMENTED_CONFISCATED_ASSETS_DATA_PATH)}
          download
          className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Scarica il registro JSON
        </a>
      </div>

      <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
        L’indirizzo non basta: finché manca la prova del collegamento
        all’inventario ANBSC, il sito non compare sulla mappa. Fonti
        ricontrollate il {formatIsoDate(registry.last_verified_at)}.
      </p>

      <div className="grid gap-x-12 gap-y-7 lg:grid-cols-2">
        {registry.records.map((record) => (
          <article
            key={record.id}
            id={record.slug}
            className="grid scroll-mt-24 gap-4 border-t pt-5 [overflow-wrap:anywhere] lg:row-span-5 lg:grid-rows-subgrid"
            data-testid={`documented-asset-${record.slug}`}
          >
            <div className="space-y-3">
              <h3 className="font-display text-xl font-bold leading-tight">
                {record.name}
              </h3>
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{record.address.label}</span>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">
                {record.context}
              </p>
            </div>

            <dl className="grid content-start gap-3 border-y py-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">
                  Gestore documentato
                </dt>
                <dd className="font-medium">{record.manager}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  Finanziamento
                </dt>
                <dd className="font-medium">
                  {euroFormatter.format(record.refunctionalization.amount_eur)}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  Protocollo progetto
                </dt>
                <dd className="font-mono">
                  {record.refunctionalization.protocol}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  CUP
                </dt>
                <dd className="font-mono">
                  {record.refunctionalization.cup}
                </dd>
              </div>
            </dl>

            <div>
              <h4 className="text-sm font-semibold">Funzioni sociali</h4>
              <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                {record.public_uses.map((use) => (
                  <li key={use} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground" />
                    <span>{use}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 text-sm">
              <p className="flex items-start gap-2">
                <FileCheck2
                  className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <span>
                  <strong>Indirizzo:</strong> documentato da fonti pubbliche.
                </span>
              </p>
              <p className="flex items-start gap-2">
                <MapPinOff
                  className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <span>
                  <strong>Coordinate:</strong> non pubblicate; verifica puntuale
                  aperta.
                </span>
              </p>
              <p className="flex items-start gap-2">
                <Database
                  className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <span>
                  <strong>ANBSC:</strong> nessun identificativo individuale
                  attribuito.
                </span>
              </p>
            </div>

            <div className="border-t pt-4">
              <a
                href={withPublicBasePath(`/contratti?q=${encodeURIComponent(record.refunctionalization.cup)}`)}
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
              >
                Cerca il CUP nei contratti
              </a>
              <h4 className="text-sm font-semibold">Fonti della scheda</h4>
              <ul className="mt-3 space-y-3">
                {record.sources.map((source) => (
                  <li key={`${record.id}:${source.url}`}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block text-sm"
                    >
                      <span className="font-medium text-foreground underline decoration-border underline-offset-4 group-hover:text-primary group-hover:decoration-primary">
                        {source.title}
                        <ExternalLink
                          className="ml-1 inline h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="mt-0.5 block text-muted-foreground">
                        {SOURCE_KIND_LABEL[source.source_kind]} ·{" "}
                        {source.publisher}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">
                Riferimento all'atto citato dalle fonti:{" "}
                {record.refunctionalization.municipal_act_reference}.
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
