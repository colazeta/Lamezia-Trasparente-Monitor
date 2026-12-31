import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, ChevronDown, Download, Loader2, Play } from "lucide-react";

import { AddressField, CopyButton } from "@/components/AddressField";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { SectionCover } from "@/components/layout/SectionCover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CKAN_ENDPOINTS,
  DCAT_ENDPOINTS,
  MCP_EXAMPLE,
  REST_EXAMPLE,
  TRANSPARENCY_DATASETS,
  type CkanEndpoint,
  type TransparencyDataset,
} from "@/data/apiTransparency";
import { absoluteApiUrl, apiUrl } from "@/lib/apiBaseUrl";
import { withPublicBasePath } from "@/lib/publicBasePath";
import "./sviluppatori.css";

const PUBLIC_API_BASE = "/api/public/v1";
const OPENAPI_URL = apiUrl(`${PUBLIC_API_BASE}/openapi.json`);
const MCP_ENDPOINT = apiUrl("/api/mcp");

type OpenApiParam = {
  name: string;
  in: "query" | "path";
  description?: string;
  required?: boolean;
  schema?: { type?: string | string[]; enum?: string[]; default?: unknown };
};

type Endpoint = {
  path: string;
  method: string;
  operationId?: string;
  summary?: string;
  description?: string;
  tags: string[];
  parameters: OpenApiParam[];
};

type OpenApiSpec = {
  info?: { title?: string; version?: string; description?: string };
  tags?: { name: string; description?: string }[];
  paths?: Record<
    string,
    Record<
      string,
      {
        operationId?: string;
        summary?: string;
        description?: string;
        tags?: string[];
        parameters?: OpenApiParam[];
      }
    >
  >;
};

const DATA_KINDS = [
  {
    label: "Dato ufficiale",
    text: "Viene da una fonte pubblica istituzionale o da una banca dati indicata nella documentazione. Per un uso ufficiale va verificato sulla fonte.",
  },
  {
    label: "Dato derivato",
    text: "Raggruppamento o indicatore creato dal portale per la consultazione civica. Non è una classificazione ufficiale dell’ente.",
  },
  {
    label: "Dato arricchito",
    text: "Metadati, testo Markdown, collegamenti tematici o coordinate aggiunti per ricerca e accessibilità. In caso di dubbio vale il documento originale.",
  },
];

function AddressRow({
  title,
  note,
  description,
  url,
  children,
}: {
  title: string;
  note?: string;
  description: string;
  url?: string;
  children?: ReactNode;
}) {
  return (
    <li className="dv-row">
      <div>
        <h3>{title}</h3>
        <p>{description}</p>
        {note && <p className="dv-note">{note}</p>}
      </div>
      {url ? <AddressField url={url} name={title} open /> : children}
    </li>
  );
}

function CodeExample({
  title,
  description,
  code,
}: {
  title: string;
  description: string;
  code: string;
}) {
  return (
    <div className="dv-example">
      <div>
        <h3>{title}</h3>
        <CopyButton text={code} label={`Copia: ${title}`} />
      </div>
      <p>{description}</p>
      <pre role="group" tabIndex={0} aria-label={`Esempio ${title}`}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function EndpointRow({ endpoint }: { endpoint: Endpoint }) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<number | null>(null);
  const [response, setResponse] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const method = endpoint.method.toUpperCase();

  const builtPath = useMemo(() => {
    let p = endpoint.path;
    for (const param of endpoint.parameters) {
      if (param.in === "path") {
        const v = values[param.name]?.trim();
        p = p.replace(
          `{${param.name}}`,
          v ? encodeURIComponent(v) : `{${param.name}}`,
        );
      }
    }
    const query = endpoint.parameters
      .filter((param) => param.in === "query" && values[param.name]?.trim())
      .map(
        (param) =>
          `${encodeURIComponent(param.name)}=${encodeURIComponent(values[param.name].trim())}`,
      );
    return apiUrl(
      `${PUBLIC_API_BASE}${p}${query.length ? `?${query.join("&")}` : ""}`,
    );
  }, [endpoint, values]);

  const fullUrl = absoluteApiUrl(builtPath);

  const run = async () => {
    setLoading(true);
    setError(null);
    setResponse(null);
    setStatus(null);
    try {
      const res = await fetch(builtPath, {
        method,
        headers: { Accept: "application/json" },
      });
      setStatus(res.status);
      const text = await res.text();
      try {
        setResponse(JSON.stringify(JSON.parse(text), null, 2));
      } catch {
        setResponse(text);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Richiesta non riuscita");
    } finally {
      setLoading(false);
    }
  };

  const succeeded = status !== null && status >= 200 && status < 300;

  return (
    <details
      className="dv-line"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <code>
          <span>{method}</span> {endpoint.path}
        </code>
        <span className="dv-kind">{endpoint.summary}</span>
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      {open && (
        <div className="dv-body">
          {endpoint.description && <p>{endpoint.description}</p>}
          {endpoint.parameters.length > 0 && (
            <div className="dv-params">
              {endpoint.parameters.map((param) => {
                const type = Array.isArray(param.schema?.type)
                  ? param.schema?.type.join(" | ")
                  : param.schema?.type;
                return (
                  <label key={param.name}>
                    <span>
                      <code>{param.name}</code> {param.in}
                      {type ? ` · ${type}` : ""}
                      {param.required ? " · obbligatorio" : ""}
                    </span>
                    <Input
                      value={values[param.name] ?? ""}
                      onChange={(event) =>
                        setValues((current) => ({
                          ...current,
                          [param.name]: event.target.value,
                        }))
                      }
                      placeholder={
                        param.schema?.enum
                          ? param.schema.enum.join(" | ")
                          : (param.description ?? "")
                      }
                    />
                  </label>
                );
              })}
            </div>
          )}
          <AddressField url={fullUrl} name={endpoint.summary ?? endpoint.path} open />
          <div className="dv-run">
            <Button type="button" onClick={run} disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" aria-hidden="true" />
              )}
              Esegui
            </Button>
            <p role="status" data-failed={(status !== null && !succeeded) || !!error || undefined}>
              {error ?? (status !== null ? `Risposta HTTP ${status}` : "")}
            </p>
          </div>
          {response !== null && (
            <pre role="group" tabIndex={0} aria-label="Risposta">
              {response}
            </pre>
          )}
        </div>
      )}
    </details>
  );
}

function DatasetLine({ dataset }: { dataset: TransparencyDataset }) {
  const rows = [
    ["Fonte", dataset.sourceNote],
    ["Aggiornamento", dataset.updateCadenceNote],
    ["Campi principali", dataset.fields],
    ["Accesso documentato", dataset.access],
    ["Limiti noti", dataset.knownLimits],
  ];
  return (
    <details className="dv-line">
      <summary>
        <h3>{dataset.datasetName}</h3>
        <span className="dv-kind">
          {dataset.dataKindLabel} · {dataset.coverageStatus}
        </span>
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <dl className="dv-definition dv-body">
        {rows.map(([label, text]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function CkanRow({ endpoint }: { endpoint: CkanEndpoint }) {
  return (
    <AddressRow
      title={endpoint.title}
      description={endpoint.description}
      note={endpoint.params && `Parametri: ${endpoint.params}`}
      url={absoluteApiUrl(endpoint.example)}
    />
  );
}

export function Sviluppatori() {
  const [spec, setSpec] = useState<OpenApiSpec | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(OPENAPI_URL, { headers: { Accept: "application/json" } })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: OpenApiSpec) => {
        if (active) {
          setSpec(data);
          setLoadError(false);
        }
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const endpoints = useMemo<Endpoint[]>(() => {
    if (!spec?.paths) return [];
    const list: Endpoint[] = [];
    for (const [path, methods] of Object.entries(spec.paths)) {
      if (!methods || typeof methods !== "object") continue;
      for (const [method, op] of Object.entries(methods)) {
        // L'API pubblica è in sola lettura: esponiamo solo gli endpoint GET.
        if (method.toLowerCase() !== "get") continue;
        if (!op || typeof op !== "object") continue;
        list.push({
          path,
          method,
          operationId: op.operationId,
          summary: op.summary,
          description: op.description,
          tags: op.tags ?? ["altro"],
          parameters: op.parameters ?? [],
        });
      }
    }
    return list;
  }, [spec]);

  const grouped = useMemo(() => {
    const tagOrder = (spec?.tags ?? []).map((t) => t.name);
    const map = new Map<string, Endpoint[]>();
    for (const ep of endpoints) {
      const tag = ep.tags[0] ?? "altro";
      if (!map.has(tag)) map.set(tag, []);
      map.get(tag)!.push(ep);
    }
    const tagDesc = new Map(
      (spec?.tags ?? []).map((t) => [t.name, t.description] as const),
    );
    return Array.from(map.entries())
      .sort(([a], [b]) => {
        const ia = tagOrder.indexOf(a);
        const ib = tagOrder.indexOf(b);
        return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
      })
      .map(([tag, eps]) => ({
        tag,
        description: tagDesc.get(tag),
        endpoints: eps,
      }));
  }, [endpoints, spec]);

  return (
    <div className="civic-wrap dv-page">
      <SectionCover data-tour="api-intro" section="dati" title="API e riuso dei dati">
        <p>Dati ufficiali, derivati e arricchiti tramite REST, MCP e catalogo open data. La copertura è parziale.</p>
      </SectionCover>

      <section aria-labelledby="api-indirizzi">
        <h2 id="api-indirizzi">Indirizzi</h2>
        <ul role="list" className="dv-list">
          <AddressRow
            title="Specifica OpenAPI"
            description="Definizione OpenAPI 3.1 leggibile dalle macchine."
            url={absoluteApiUrl(OPENAPI_URL)}
          />
          <AddressRow
            title="Base dell’API"
            description="Gli endpoint REST documentati partono da questo indirizzo."
            url={absoluteApiUrl(PUBLIC_API_BASE)}
          />
          <AddressRow
            title="Server MCP"
            description="Per assistenti AI compatibili con MCP. Accetta richieste POST."
            url={absoluteApiUrl(MCP_ENDPOINT)}
          />
          <AddressRow
            title="Atlante dei temi"
            description="Edizione statica con identificativi, fonti, fasi e collegamenti tra luoghi e documenti. Segnalazioni e temi redazionali restano separati."
          >
            <div className="dv-links">
              <Link href="/temi">
                Esplora <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a href={withPublicBasePath("/data/atlante-civico.json")} download>
                <Download size={16} aria-hidden="true" /> Indice JSON
              </a>
              <a href={withPublicBasePath("/data/atlante-civico.jsonld")} download>
                <Download size={16} aria-hidden="true" /> Grafo JSON-LD
              </a>
            </div>
          </AddressRow>
        </ul>
      </section>

      <section aria-labelledby="api-esempi">
        <h2 id="api-esempi">Esempi</h2>
        <div className="dv-examples">
          <CodeExample
            title="REST"
            description="Un elenco documentato, in sola lettura."
            code={REST_EXAMPLE}
          />
          <CodeExample
            title="MCP"
            description="L’elenco degli strumenti disponibili. Non serve Authorization. Content-Type e Accept sono richiesti dal trasporto."
            code={MCP_EXAMPLE}
          />
        </div>
      </section>

      <section aria-labelledby="api-copertura">
        <h2 id="api-copertura">Che cosa copre l’API</h2>
        <p>
          Che cosa sta nella REST, nel server MCP o solo nel sito. Nessuna garanzia su completezza e tempestività.
        </p>
        <div className="dv-list">
          {TRANSPARENCY_DATASETS.map((dataset) => (
            <DatasetLine key={dataset.datasetName} dataset={dataset} />
          ))}
        </div>
        <dl className="dv-definition dv-kinds">
          {DATA_KINDS.map((item) => (
            <div key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.text}</dd>
            </div>
          ))}
        </dl>
        <div className="dv-links">
          <Link href="/fonti-dati">
            Fonti <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/note-legali">
            Note legali <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section aria-labelledby="api-prova">
        <h2 id="api-prova">Prova l’API</h2>
        {loading ? (
          <ListSkeleton label="Caricamento della specifica…" rows={4} />
        ) : loadError ? (
          <p role="status">
            La specifica dell’API non risponde: per ora la prova non è disponibile. Riprova più tardi.
          </p>
        ) : (
          <div data-tour="api-docs">
            <p>
              {spec?.info?.description ??
                "Apri un endpoint, compila i parametri e premi «Esegui» per vedere la risposta."}
            </p>
            {grouped.map((group) => (
              <div key={group.tag} className="dv-group">
                <h3>{group.tag}</h3>
                {group.description && <p>{group.description}</p>}
                <div className="dv-list">
                  {group.endpoints.map((endpoint) => (
                    <EndpointRow key={`${endpoint.method}-${endpoint.path}`} endpoint={endpoint} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="api-catalogo">
        <h2 id="api-catalogo">Catalogo DCAT-AP_IT e CKAN</h2>
        <p>
          Metadati standard e lettura compatibile CKAN. Le parentesi graffe vanno sostituite con un valore del catalogo.
        </p>
        <ul role="list" className="dv-list">
          {[...DCAT_ENDPOINTS, ...CKAN_ENDPOINTS].map((endpoint) => (
            <CkanRow key={endpoint.example} endpoint={endpoint} />
          ))}
        </ul>
      </section>
    </div>
  );
}
