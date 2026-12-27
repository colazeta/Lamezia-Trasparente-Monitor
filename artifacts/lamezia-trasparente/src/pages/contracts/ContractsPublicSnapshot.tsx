import { useEffect, useState, type ReactNode, type Ref } from "react";
import { ArrowUpRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { BDNCP_APPALTI_URL, bdncpUrlForCig } from "@/lib/bdncp";
import { classifyProcurementIdentifier } from "@/lib/procurementIdentifiers";
import { formatDateTime } from "./contractValues";
import { useContractFilters } from "./useContractFilters";

const SNAPSHOT_PATH = "/data/processed/contracts/lamezia-contracts-current.json";
const PAGE_SIZE = 15;

type SnapshotRow = { cig: string; title: string; cup?: string };
type PublicSnapshot = { generatedAt: string; rows: SnapshotRow[] };

export function parsePublicContractSnapshot(value: unknown): PublicSnapshot {
  if (!value || typeof value !== "object") throw new Error("Missing snapshot");
  const x = value as Record<string, unknown>;
  const source = x.source as { scope?: unknown } | undefined;
  const coverage = x.coverage as
    | { multiSourceContracts?: unknown; unionInvariantSatisfied?: unknown }
    | undefined;
  if (
    x.schemaVersion !== "lamezia-contracts-multisource.v1" ||
    source?.scope !== "known-public-sources" ||
    typeof x.generatedAt !== "string" ||
    !Number.isFinite(Date.parse(x.generatedAt)) ||
    !Array.isArray(x.contracts) ||
    !x.contracts.length ||
    coverage?.multiSourceContracts !== x.contracts.length ||
    coverage?.unionInvariantSatisfied !== true
  ) throw new Error("Invalid snapshot");

  const seen = new Set<string>();
  const rows = x.contracts.map((row: unknown) => {
    if (!row || typeof row !== "object") throw new Error("Invalid row");
    const { cig, title, cup } = row as Record<string, unknown>;
    if (typeof cig !== "string" || !/^[A-Z0-9]{10}$/.test(cig) ||
        seen.has(cig) || typeof title !== "string" || !title.trim())
      throw new Error("Inconsistent row");
    seen.add(cig);
    const project = typeof cup === "string" ? classifyProcurementIdentifier(cup) : null;
    return {
      cig,
      title: title.trim(),
      cup: project?.type === "cup" && project.formallyValid ? project.normalized : undefined,
    };
  });
  return { generatedAt: x.generatedAt, rows };
}

function SnapshotItem({ cig, title, cup }: SnapshotRow) {
  const url = bdncpUrlForCig(cig);
  const details = (
    <span className="min-w-0">
      <strong className="block">{title}</strong>
      <span className="flex flex-wrap gap-x-4 text-sm text-muted-foreground">
        <span>CIG <code>{cig}</code></span>
        {cup && <span>CUP <code>{cup}</code></span>}
      </span>
    </span>
  );
  if (!url) return <li className="py-3">{details}</li>;
  return (
    <li>
      <a href={url} className="flex min-h-11 flex-wrap items-center justify-between gap-2 py-3 hover:text-primary">
        {details}
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
          Cerca su ANAC <ArrowUpRight size={16} aria-hidden="true" />
        </span>
      </a>
    </li>
  );
}

export function ContractsPublicSnapshot({ fallback, inputRef, onReset }: {
  fallback?: ReactNode;
  inputRef?: Ref<HTMLInputElement>;
  onReset?: () => void;
}) {
  const [snapshot, setSnapshot] = useState<PublicSnapshot>();
  const [failed, setFailed] = useState(false);
  const { read, update } = useContractFilters();
  const query = read("q");
  const [limit, setLimit] = useState(PAGE_SIZE);
  useEffect(() => setLimit(PAGE_SIZE), [query]);
  const href = withPublicBasePath(SNAPSHOT_PATH);
  useEffect(() => {
    const controller = new AbortController();
    void (async () => {
      try {
        const response = await fetch(href, { signal: controller.signal });
        if (!response.ok ||
            !response.headers.get("content-type")?.toLowerCase().includes("application/json"))
          throw new Error("Snapshot not available");
        const parsed = parsePublicContractSnapshot(await response.json());
        if (!controller.signal.aborted) setSnapshot(parsed);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    })();
    return () => controller.abort();
  }, [href]);

  if (failed) return fallback ?? null;
  if (!snapshot) return <ListSkeleton label="Cerco l’ultima copia pubblicata…" />;
  const needle = query.trim().toLocaleLowerCase("it");
  const results = snapshot.rows.filter(({ cig, cup, title }) =>
    `${cig} ${cup ?? ""} ${title}`.toLocaleLowerCase("it").includes(needle),
  );

  return (
    <section aria-labelledby="contratti-copia-titolo" className="space-y-3">
      <h2 id="contratti-copia-titolo" className="text-xl font-semibold">Cerca nell’ultima copia pubblicata</h2>
      <p>Questa copia del {formatDateTime(snapshot.generatedAt)} include {snapshot.rows.length} CIG da fonti pubbliche. Non è un elenco completo.</p>
      <p className="text-sm text-muted-foreground" id="contratti-copia-limiti">
        Registro temporaneamente indisponibile. La copia consente solo la ricerca testuale. I segnali e gli altri filtri non si applicano.
      </p>
      <div className="space-y-1">
        <label htmlFor="contratti-copia-query">Cerca per CIG, CUP o oggetto</label>
        <Input ref={inputRef} id="contratti-copia-query" aria-describedby="contratti-copia-limiti" className="min-h-11" type="search"
          value={query} maxLength={250} onChange={(event) => update("q", event.target.value)} />
      </div>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4">
        <p role="status">{results.length === 0 ? "Nessun risultato in questa copia." : results.length === 1 ? "1 risultato" : `${results.length} risultati`}</p>
        {onReset && <Button variant="outline" type="button" className="min-h-11" onClick={onReset}>Azzera filtri</Button>}
      </div>
      <ul className="divide-y border-t">
        {results.slice(0, limit).map(row => <SnapshotItem key={row.cig} {...row} />)}
      </ul>
      {results.length > limit && (
        <Button type="button" variant="outline" className="min-h-11" onClick={() => setLimit(limit + PAGE_SIZE)}>Mostra altri risultati</Button>
      )}
      <p className="flex flex-wrap gap-4">
        <a className="inline-flex min-h-11 items-center underline" href={BDNCP_APPALTI_URL}>Consulta ANAC per i dettagli</a>
        <a className="inline-flex min-h-11 items-center underline" href={href} download>Scarica la copia (JSON)</a>
      </p>
    </section>
  );
}
