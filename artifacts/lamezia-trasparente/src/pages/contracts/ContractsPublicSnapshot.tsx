import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { BDNCP_APPALTI_URL } from "@/lib/bdncp";
import { formatDateTime } from "./contractValues";

const SNAPSHOT_PATH = "/data/processed/contracts/lamezia-contracts-current.json";
const PAGE_SIZE = 15;

type SnapshotRow = { cig: string; title: string };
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
    const { cig, title } = row as Record<string, unknown>;
    if (typeof cig !== "string" || !/^[A-Z0-9]{10}$/.test(cig) ||
        seen.has(cig) || typeof title !== "string" || !title.trim())
      throw new Error("Inconsistent row");
    seen.add(cig);
    return { cig, title: title.trim() };
  });
  return { generatedAt: x.generatedAt, rows };
}

export function ContractsPublicSnapshot() {
  const [snapshot, setSnapshot] = useState<PublicSnapshot>();
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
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

  if (failed) return null;
  if (!snapshot) return <ListSkeleton label="Cerco l’ultima copia pubblicata…" />;
  const needle = query.trim().toLocaleLowerCase("it");
  const results = snapshot.rows.filter(({ cig, title }) =>
    `${cig} ${title}`.toLocaleLowerCase("it").includes(needle),
  );

  return (
    <section aria-labelledby="contratti-copia-titolo" className="space-y-4 rounded-lg border p-4">
      <h2 id="contratti-copia-titolo" className="text-xl font-semibold">Cerca nell’ultima copia pubblicata</h2>
      <p>Questa copia del {formatDateTime(snapshot.generatedAt)} include {snapshot.rows.length} CIG da fonti pubbliche. Non è un elenco completo.</p>
      <div>
        <label htmlFor="contratti-copia-query">Cerca per CIG o oggetto</label>
        <Input id="contratti-copia-query" className="min-h-11" type="search" value={query} onChange={(event) => {
          setQuery(event.target.value);
          setLimit(PAGE_SIZE);
        }} />
      </div>
      <p role="status">{results.length === 0 ? "Nessun risultato in questa copia." : results.length === 1 ? "1 risultato" : `${results.length} risultati`}</p>
      <ul className="divide-y">
        {results.slice(0, limit).map(({ cig, title }) => (
          <li key={cig} className="py-2">
            <strong>{title}</strong><br />CIG <code className="text-sm text-muted-foreground">{cig}</code>
          </li>
        ))}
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
