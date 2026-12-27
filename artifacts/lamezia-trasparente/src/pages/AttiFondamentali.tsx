import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { useEffect } from "react";
import { useListFundamentalActs } from "@workspace/api-client-react";
import { FileText, Info } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { CivicRecordLink } from "@/components/CivicRecordLink";
import { AlboLink } from "@/components/AlboLink";
import { IstatDimensionChips } from "@/components/istat/IstatPaLens";
import { getIstatActTags } from "@/data/istatPaLens";
import { formatPublicTimeField } from "@/lib/time";

export function AttiFondamentali() {
  const { data: acts, isLoading, isError, refetch } = useListFundamentalActs();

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
      <div className="mb-5">
        <div className="border-l-2 border-primary pl-4">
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
      </div>

      {isError && !acts?.length ? (
          <div role="status" className="rounded-xl border border-border p-5">
            <p>Impossibile caricare gli atti fondamentali.</p>
            <button type="button" className="min-h-11 text-primary font-semibold underline" onClick={() => void refetch()}>Riprova</button>
          </div>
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
                className="flex scroll-mt-24 flex-col gap-3 p-4 shadow-none target:ring-2 target:ring-primary"
                data-testid={`card-atto-${act.slug}`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <h2 className="font-display text-base font-semibold leading-tight">
                      {title}
                    </h2>
                    {act.title?.trim() && (
                      <p className="text-xs text-muted-foreground">{act.label}</p>
                    )}
                  </div>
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
                    <Badge variant="outline" className="font-mono text-[10px]">
                      Agg. {formatPublicTimeField(act.updatedAt)}
                    </Badge>
                    {act.source === "auto" && (
                      <Badge variant="secondary" className="text-[10px]">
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
            <EmptyMedia variant="icon">
              <Info className="h-6 w-6" />
            </EmptyMedia>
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
