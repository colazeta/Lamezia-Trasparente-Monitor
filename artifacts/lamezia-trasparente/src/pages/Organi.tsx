import { Link } from "wouter";
import { useListOrgani, type Organo } from "@workspace/api-client-react";
import { ArrowUpRight, ChevronRight, Landmark } from "lucide-react";

import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { Skeleton } from "@/components/ui/skeleton";
import { isOrganoList, listStaticOrgani } from "@/lib/institutionalStaticData";
import "./civicPeople.css";

export const COMMISSIONS_OVERVIEW = "commissioni-consiliari";

function isCommission(item: Organo) {
  return item.type === "commissione" && item.slug !== COMMISSIONS_OVERVIEW;
}

function countsFor(item: Organo, hasFeed: boolean) {
  const counts = [
    item.memberCount > 0 &&
      `${item.memberCount} component${item.memberCount === 1 ? "e" : "i"} in elenco`,
    item.historyCount > 0 &&
      `${item.historyCount} ${item.historyCount === 1 ? "incarico storico" : "incarichi storici"}`,
    hasFeed &&
      item.sedutaCount > 0 &&
      `${item.sedutaCount} sedut${item.sedutaCount === 1 ? "a" : "e"}`,
  ].filter(Boolean);
  return counts.join(" · ") || "Composizione da documentare";
}

function CommissionRows({
  commissions,
  hasFeed,
}: {
  commissions: Organo[];
  hasFeed: boolean;
}) {
  const historical = commissions.every(
    (item) => !item.memberCount && item.historyCount > 0,
  );
  const sameCount =
    historical &&
    commissions.every(
      (item) =>
        item.historyCount === commissions[0].historyCount &&
        !(hasFeed && item.sedutaCount),
    );
  if (!commissions.length) return null;
  return (
    <>
      {historical && (
        <p className="mb-3 text-sm text-muted-foreground">
          Per queste commissioni il registro documenta solo composizioni
          passate.
          {sameCount && (
            <>
              {" "}
              {commissions[0].historyCount}{" "}
              {commissions[0].historyCount === 1
                ? "incarico storico"
                : "incarichi storici"}{" "}
              per commissione.
            </>
          )}
        </p>
      )}
      <ul className="body-list">
        {commissions.map((item) => (
          <OrganoRow
            key={item.id}
            item={item}
            hasFeed={hasFeed}
            showCounts={!sameCount}
          />
        ))}
      </ul>
    </>
  );
}

function OrganoRow({
  item,
  hasFeed,
  showCounts,
}: {
  item: Organo;
  hasFeed: boolean;
  showCounts: boolean;
}) {
  // Keep the number next to the subject; the group heading supplies the repeated prefix.
  const match =
    isCommission(item) && /^([IVXL]+) Commissione - (.+)$/i.exec(item.name);
  const title = match
    ? match[2].replace(/\b(sanit|attivit)a'/g, "$1à")
    : item.name;
  return (
    <li>
      <Link className="body-row" href={`/organi/${item.slug}`}>
        {match && (
          <span className="body-number" aria-hidden="true">
            {match[1]}
          </span>
        )}
        <span className="body-name">
          {match && <span className="sr-only">{match[1]} Commissione · </span>}
          {title}
        </span>
        {showCounts && (
          <span className="body-counts">{countsFor(item, hasFeed)}</span>
        )}
        <ChevronRight size={17} aria-hidden="true" />
      </Link>
    </li>
  );
}

function useBodies() {
  const { data, isLoading } = useListOrgani();
  const hasFeed = isOrganoList(data);
  const organi = hasFeed ? data : listStaticOrgani();
  return { organi, hasFeed, isLoading };
}

// The overview has a stable public URL but no memberships of its own.
export function CommissionDirectory() {
  const { organi, hasFeed } = useBodies();
  const commissions = organi.filter(isCommission);
  return commissions.length ? (
    <div className="mb-8">
      <CommissionRows commissions={commissions} hasFeed={hasFeed} />
    </div>
  ) : (
    <p className="mb-8 text-muted-foreground">
      Nessuna commissione disponibile nel registro.
    </p>
  );
}

export function Organi() {
  const { organi, hasFeed, isLoading } = useBodies();
  const overview = organi.find((item) => item.slug === COMMISSIONS_OVERVIEW);
  const commissions = organi.filter(isCommission);
  const bodies = organi.filter(
    (item) => !isCommission(item) && item !== overview,
  );
  return (
    <CivicDirectory
      section="Amministratori"
      title="Organi del Comune"
      description="Scegli un organo per consultarne componenti, mandati e fonti."
      related={{
        href: "/amministratori",
        label: "Cerca un amministratore per nome",
      }}
    >
      <div data-tour="organi-list">
        {!organi.length ? (
          isLoading ? (
            <Skeleton className="h-32" />
          ) : (
            <p className="flex items-center gap-3 py-5">
              <Landmark aria-hidden="true" /> Nessun organo disponibile
            </p>
          )
        ) : (
          <>
            <div className="bodies-index">
              {bodies.map((item) => (
                <section key={item.id}>
                  <Link href={`/organi/${item.slug}`} className="body-feature">
                    <h2>{item.name}</h2>
                    <ArrowUpRight aria-hidden="true" size={22} />
                    <p>{countsFor(item, hasFeed)}</p>
                  </Link>
                </section>
              ))}
            </div>

            {(overview || commissions.length > 0) && (
              <section className="body-commissions">
                <h2>
                  {overview ? (
                    <Link href={`/organi/${overview.slug}`}>
                      {overview.name}
                      <ArrowUpRight aria-hidden="true" size={20} />
                    </Link>
                  ) : (
                    "Commissioni Consiliari"
                  )}
                </h2>
                <CommissionRows commissions={commissions} hasFeed={hasFeed} />
              </section>
            )}

            {!hasFeed && (
              <p className="mt-5 text-sm text-muted-foreground">
                Il registro locale non riporta i collegamenti alle sedute.
              </p>
            )}
            <details className="body-figures">
              <summary>Come leggere i conteggi</summary>
              <dl>
                <div>
                  <dt>Organi in elenco</dt>
                  <dd>{organi.length}</dd>
                </div>
                <div>
                  <dt>Componenti correnti</dt>
                  <dd>
                    {organi.reduce((sum, item) => sum + item.memberCount, 0)}
                  </dd>
                </div>
                <div>
                  <dt>Righe storiche</dt>
                  <dd>
                    {organi.reduce((sum, item) => sum + item.historyCount, 0)}
                  </dd>
                </div>
                {hasFeed && (
                  <div>
                    <dt>Sedute collegate</dt>
                    <dd>
                      {organi.reduce((sum, item) => sum + item.sedutaCount, 0)}
                    </dd>
                  </div>
                )}
              </dl>
              <p>
                {overview &&
                  "L’elenco include la scheda generale delle commissioni. "}
                Chi partecipa a più organi viene contato in ciascuno di essi. Le
                righe storiche si riferiscono agli incarichi precedenti.
              </p>
            </details>
          </>
        )}
      </div>
    </CivicDirectory>
  );
}
