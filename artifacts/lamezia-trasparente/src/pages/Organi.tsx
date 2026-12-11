import { Link } from "wouter";
import { useListOrgani, type Organo } from "@workspace/api-client-react";
import { Landmark } from "lucide-react";

import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import {
  isOrganoList,
  listStaticOrgani,
} from "@/lib/institutionalStaticData";

const ORGANO_LABELS: Record<string, string> = {
  consiglio: "Consiglio",
  giunta: "Giunta",
  commissione: "Commissione",
};

export function Organi() {
  const { data: organiData, isLoading } = useListOrgani();
  const hasFeed = isOrganoList(organiData);
  const organi: Organo[] = hasFeed ? organiData : listStaticOrgani();
  const showLoading = isLoading && organi.length === 0;
  const totalCurrentMembers = organi.reduce((sum, o) => sum + o.memberCount, 0);
  const totalHistoryRows = organi.reduce((sum, o) => sum + o.historyCount, 0);
  const totalSedute = organi.reduce((sum, o) => sum + o.sedutaCount, 0);

  return (
    <CivicDirectory
      section="Amministratori"
      title="Organi del Comune"
      description="Consulta la composizione del Consiglio, della Giunta e delle Commissioni Consiliari. In ogni scheda trovi i ruoli, le variazioni e le sedute documentate, quando disponibili."
      related={{ href: "/amministratori", label: "Cerca un amministratore per nome" }}
    >
      {organi.length > 0 && (
        <>
          <dl className="grid grid-cols-2 gap-y-4 sm:grid-cols-4">
            {[
              ["Organi in elenco", organi.length],
              ["Componenti correnti", totalCurrentMembers],
              ["Righe storiche", totalHistoryRows],
              // The local register only tracks memberships, never attached meetings.
              ["Sedute collegate", hasFeed ? totalSedute : "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse gap-1 border-border even:border-l even:pl-4 sm:not-first:border-l sm:not-first:pl-6">
                <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
                <dd className="text-3xl font-semibold leading-none tracking-tight text-primary tabular-nums">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 mb-6 max-w-4xl text-sm leading-6 text-muted-foreground">
            Chi partecipa a più organi viene contato in ciascuno di essi. Le righe storiche si riferiscono agli incarichi precedenti.
            {!hasFeed && " Il registro locale non riporta i collegamenti alle sedute."}
          </p>
        </>
      )}

      <div data-tour="organi-list" className="divide-y divide-border border-y border-border">
        {showLoading ? (
          Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="py-5">
              <Skeleton className="mb-3 h-5 w-40" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ))
        ) : organi.length > 0 ? (
          organi.map((o) => (
            <Link
              key={o.id}
              href={`/organi/${o.slug}`}
              className="group grid items-baseline gap-y-2 py-5 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-primary sm:grid-cols-[1fr_auto] sm:gap-x-6 lg:grid-cols-[9rem_1fr_auto]"
            >
              <span className="text-sm font-medium text-muted-foreground sm:col-span-2 lg:col-span-1">
                {ORGANO_LABELS[o.type] ?? o.type}
              </span>
              <div>
                <h2 className="text-lg font-semibold leading-snug text-primary underline-offset-4 group-hover:underline sm:text-xl">
                  {o.name}
                </h2>
                {o.description && (
                  <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                    {o.description}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums sm:flex-col sm:text-right">
                <span className="font-semibold">
                  {o.memberCount} component{o.memberCount === 1 ? "e" : "i"}
                </span>
                <span className="text-muted-foreground">
                  {o.historyCount} {o.historyCount === 1 ? "riga storica" : "righe storiche"}
                </span>
                {hasFeed && (
                  <span className="text-muted-foreground">
                    {o.sedutaCount} sedut{o.sedutaCount === 1 ? "a" : "e"}
                  </span>
                )}
              </div>
            </Link>
          ))
        ) : (
          <Empty className="bg-muted/20">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Landmark />
              </EmptyMedia>
              <EmptyTitle>Nessun organo disponibile</EmptyTitle>
              <EmptyDescription>
                Gli organi del Comune non sono al momento disponibili.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
    </CivicDirectory>
  );
}
