import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { useEffect } from "react";
import { useListFundamentalActs } from "@workspace/api-client-react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ListUnavailable } from "@/components/ListUnavailable";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { CivicRecordLink } from "@/components/CivicRecordLink";
import { AlboLink } from "@/components/AlboLink";
import { IstatDimensionChips } from "@/components/istat/IstatPaLens";
import { getIstatActTags } from "@/data/istatPaLens";
import { formatPublicTimeField } from "@/lib/time";

export function AttiFondamentali() {
  const { data: acts, isLoading, isError, error, refetch } = useListFundamentalActs();

  // The target does not exist when the page first loads from the atlas.
  useEffect(() => {
    if (!acts?.length || !window.location.hash.startsWith("#atto-")) return;
    const target = acts.find(
      (act) => window.location.hash === "#atto-" + encodeURIComponent(act.slug),
    );
    if (!target) return;
    const card = document.getElementById("atto-" + target.slug);
    card?.focus({ preventScroll: true });
    card?.scrollIntoView?.({ block: "start" });
  }, [acts]);

  return (
    <CivicDirectory
      section="Documenti di programmazione"
      illustration="decisioni"
      title="Atti fondamentali"
      description="PIAO, DUP, bilanci, rendiconto, statuto, regolamenti e opere pubbliche. Per ogni atto trovi l’ultima versione disponibile."
      related={{ href: "/programmazione", label: "Programmazione del Comune" }}
    >
      {!!acts?.length && (
        <div className="mb-5">
          <p className="text-sm leading-6 text-muted-foreground">
            Le etichette ISTAT segnalano un documento utile da leggere. Non sono
            una valutazione del Comune.
          </p>
          <IstatDimensionChips
            className="mt-3"
            dimensions={[
              "formazione",
              "organizzazione",
              "digitalizzazione",
              "servizi",
              "sostenibilita",
            ]}
          />
        </div>
      )}

      {isError && !acts?.length ? (
        <ListUnavailable
          error={error}
          title="Atti non disponibili"
          subject="gli atti"
          onRetry={() => void refetch()}
          alternatives={[
            { href: "/programmazione", label: "Programmazione", note: "Lavori e acquisti previsti dal Comune" },
            { href: "/piao", label: "PIAO", note: "Il piano 2026–2028 alla prova dei numeri" },
            { href: "/regolamenti", label: "Regolamenti", note: "Che cosa è cambiato, articolo per articolo" },
            { href: "/delibere", label: "Delibere", note: "Giunta e Consiglio" },
          ]}
        />
      ) : isLoading ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 w-full" />
          ))}
        </div>
      ) : acts && acts.length > 0 ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {acts.map((act) => {
            const istatTags = getIstatActTags(act.slug);
            const manual =
              act.source === "manual" &&
              !!act.slug?.trim() &&
              !!act.attachments?.length &&
              Number.isFinite(Date.parse(act.updatedAt));
            const title = act.title?.trim() || act.label;

            return (
              <Card
                key={act.id}
                id={manual ? `atto-${act.slug}` : undefined}
                tabIndex={manual ? -1 : undefined}
                className="flex scroll-mt-24 flex-col gap-3 py-4 target:ring-2 target:ring-primary"
                data-testid={`card-atto-${act.slug}`}
              >
                <div className="min-w-0 space-y-1">
                  <h2 className="font-display text-lg font-semibold leading-tight">
                    {title}
                  </h2>
                  {act.title?.trim() && (
                    <p className="text-xs text-muted-foreground">{act.label}</p>
                  )}
                </div>

                {istatTags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {istatTags.map((tag) => (
                      <Badge
                        key={`${act.slug}-${tag.label}`}
                        variant="outline"
                      >
                        ISTAT PA · {tag.label}
                      </Badge>
                    ))}
                  </div>
                ) : null}

                {act.description?.trim() && (
                  <p className="text-sm text-muted-foreground">
                    {act.description}
                  </p>
                )}

                <div className="mt-auto flex flex-col gap-3 pt-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono text-xs">
                      Agg. {formatPublicTimeField(act.updatedAt)}
                    </Badge>
                    {act.source === "auto" && (
                      <Badge variant="secondary" className="text-xs">
                        Da Albo / Pubblicazioni
                      </Badge>
                    )}
                  </div>
                  <AlboLink attachments={act.attachments} />
                  {manual && (
                    <CivicRecordLink
                      recordId={`atto-manuale:${act.slug}`}
                      title={title}
                    />
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Nessun atto pubblicato</EmptyTitle>
            <EmptyDescription>
              Al momento non ci sono atti fondamentali pubblicati. Torna a
              trovarci più avanti.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </CivicDirectory>
  );
}
