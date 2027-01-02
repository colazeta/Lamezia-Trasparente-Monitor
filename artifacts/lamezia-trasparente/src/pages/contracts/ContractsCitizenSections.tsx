import {
  lotOf,
  referenceDay,
  type ContractReferences,
} from "@/lib/contractIndex";
import { getJourney, type Journeys } from "@/lib/contractJourney";
import { bdncpUrlForCig } from "@/lib/bdncp";
import {
  awardTotals,
  type ContractProcess,
  type Stage,
} from "@/lib/contractProcess";
import { supplierId, supplierLine } from "@/lib/contractSuppliers";
import { civilDayKey } from "@/components/civic/CivicDateStamp";
import { formatDate, formatEuro } from "./contractValues";
import { useMemo, type ReactNode } from "react";
import type { Contract } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ArrowUpRight, ChevronDown, FileText } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { supplierKey, type AttentionSignal } from "./contractCitizenSignals";
import type { Flag } from "./contractFlags";
import { SignalLines } from "./ContractSignals";

export function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 text-sm font-semibold text-foreground">
        {label}
      </div>
      {children}
    </div>
  );
}

export function CitizenSummary({
  journeys,
  refs,
  contracts,
  loading,
}: {
  refs?: ContractReferences;
  journeys?: Journeys;
  contracts: Contract[];
  loading: boolean;
}) {
  const stats = useMemo(() => {
    const { known: awards, amount: awarded } = awardTotals(
      contracts.flatMap((c) => getJourney(c, journeys) ?? []),
    );
    const knownAmounts = contracts.filter((contract) => contract.amount > 0);
    const totalAmount = knownAmounts.reduce(
      (sum, contract) => sum + contract.amount,
      0,
    );
    const knownSuppliers = contracts
      .map((contract) =>
        supplierId(
          contract.cig ? refs?.[contract.cig] : null,
          supplierKey(contract.supplier),
        ),
      )
      .filter((value): value is string => Boolean(value));
    const years = contracts
      .map((contract) => civilDayKey(referenceDay(contract, refs)))
      .filter((day): day is string => day != null)
      .map((day) => Number(day.slice(0, 4)));
    const minYear = years.length > 0 ? Math.min(...years) : null;
    const maxYear = years.length > 0 ? Math.max(...years) : null;

    return {
      awards,
      awarded,
      lots: contracts.filter((c) => lotOf(c, refs) != null).length,
      total: contracts.length,
      knownAmountCount: knownAmounts.length,
      totalAmount,
      suppliers: new Set(knownSuppliers).size,
      missingSuppliers: contracts.length - knownSuppliers.length,
      period:
        minYear == null || maxYear == null
          ? "—"
          : minYear === maxYear
            ? String(minYear)
            : `${minYear}–${maxYear}`,
    };
  }, [contracts, refs, journeys]);

  if (loading) return <Skeleton className="my-4 h-20" />;

  return (
    <section aria-label="Quadro sintetico" className="contract-stats">
      <details>
        <summary>
          <span>
            <strong>{stats.total}</strong>{" "}
            <span>{stats.total === 1 ? "contratto" : "contratti"}</span>
          </span>
          <span>
            {stats.awards ? (
              <span>
                <strong>{formatEuro(stats.awarded!)}</strong> · {stats.awards}{" "}
                {stats.awards === 1
                  ? "importo di aggiudicazione"
                  : "aggiudicazioni con importo"}
              </span>
            ) : stats.knownAmountCount ? (
              <>
                <strong>{formatEuro(stats.totalAmount)}</strong>
                <span>
                  Valore rilevato su {stats.knownAmountCount}{" "}
                  {stats.knownAmountCount === 1 ? "contratto" : "contratti"}
                </span>
              </>
            ) : stats.lots ? (
              <span>
                <strong>{stats.lots}</strong>{" "}
                {stats.lots === 1 ? "lotto con valore" : "lotti con valore"}
              </span>
            ) : (
              <span>Importi non disponibili</span>
            )}
          </span>
          <span className="contract-stats-more">
            Dettagli <ChevronDown size={16} aria-hidden="true" />
          </span>
        </summary>
        <div
          className="contract-stats-extra"
          role="group"
          aria-label="Contratti nel perimetro"
        >
          <div>
            <strong>{stats.suppliers || "—"}</strong>
            <span>Operatori economici</span>
            {stats.missingSuppliers > 0 && (
              <small>
                nome assente in {stats.missingSuppliers}{" "}
                {stats.missingSuppliers === 1 ? "contratto" : "contratti"}
              </small>
            )}
          </div>
          <div>
            <strong>{stats.period}</strong>
            <span>Periodo osservato</span>
          </div>
          {journeys && (
            <div>
              <strong>{stats.lots}</strong> con valore del lotto
            </div>
          )}
        </div>
      </details>
    </section>
  );
}

export function AttentionContracts({
  items,
  loading,
  onOpen,
}: {
  items: { contract: Contract; signals: AttentionSignal[] }[];
  loading: boolean;
  onOpen: (contract: Contract) => void;
}) {
  if (loading) return <Skeleton className="my-4 h-16" />;
  if (items.length === 0) return null;
  return (
    <section id="contratti-da-approfondire">
      <h2 className="title-block">
        Contratti da approfondire
      </h2>
      <p className="my-3 max-w-3xl text-sm leading-6 text-muted-foreground">
        Operatori ricorrenti, affidamenti diretti dichiarati e importi più alti
        tra quelli rilevati. Non misurano il rischio e non indicano
        irregolarità.
      </p>
      {items.map(({ contract, signals }) => (
        <button
          key={contract.id}
          type="button"
          onClick={() => onOpen(contract)}
        >
          <span>
            <strong>{contract.title}</strong>
            <span>{contract.supplier || "Operatore non indicato"}</span>
            <span>{signals.map(({ label }) => label).join(" · ")}</span>
          </span>
          <span>
            {contract.amount > 0 && (
              <strong>{formatEuro(contract.amount)}</strong>
            )}
            <span>{formatDate(contract.awardDate, "short")}</span>
          </span>
        </button>
      ))}
    </section>
  );
}

const steps: Stage[] = [
  "procedura",
  "affidamento",
  "stipula",
  "esecuzione",
  "chiusura",
];

function StageSteps({ stage }: { stage: Stage }) {
  const reached = steps.indexOf(stage);
  if (reached < 0) return null;
  return (
    <span className="ledger-steps" aria-hidden="true">
      {steps.map((step, i) => (
        <i key={step} data-reached={i <= reached} />
      ))}
    </span>
  );
}

// La voce CPV dice che cosa si compra. Se il titolo la contiene già, non si ripete.
function purchaseNote(process: ContractProcess) {
  const { cpvLabel, title } = process;
  if (!cpvLabel) return null;
  return title
    .toLocaleLowerCase("it")
    .includes(cpvLabel.toLocaleLowerCase("it"))
    ? null
    : cpvLabel;
}

export function ContractsList({
  processes,
  showLots,
  journeys,
  refs,
  contracts,
  flags,
  signal,
  signalsByContractId,
  searchQuery,
  loading,
  onOpen,
}: {
  refs?: ContractReferences;
  contracts: Contract[];
  journeys?: Journeys;
  showLots?: boolean;
  processes?: Map<number, ContractProcess>;
  flags?: Map<number, Flag[]>;
  signal?: string;
  signalsByContractId: Map<number, AttentionSignal[]>;
  searchQuery?: string;
  loading: boolean;
  onOpen: (contract: Contract) => void;
}) {
  if (loading)
    return (
      <div className="mt-4 space-y-3">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
    );

  if (!contracts.length) {
    // The local view is partial; a formal CIG can be checked in the official registry.
    // Restrict the direct link to a single exact search term, never a free-text query.
    const query = searchQuery?.trim() ?? "";
    const officialCig = /^[A-Za-z0-9]{10}$/.test(query) ? bdncpUrlForCig(query) : null;
    return (
      <div className="flex flex-col items-center border-t border-border py-12 text-center">
        <FileText
          size={22}
          aria-hidden="true"
          className="text-muted-foreground"
        />
        <h3 className="mt-3 font-semibold">
          {officialCig ? "Nessun fascicolo in questa selezione" : "Nessun contratto trovato"}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {officialCig
            ? "Il registro è parziale: un risultato mancante non dimostra l’assenza del contratto."
            : "Modifica la ricerca oppure azzera i filtri."}
        </p>
        {officialCig && (
          <a className="mt-3 inline-flex min-h-11 items-center gap-1 text-primary underline" href={officialCig} target="_blank" rel="noopener noreferrer">
            Cerca il CIG in ANAC <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
      </div>
    );
  }

  // The source may have no monetary coverage. Keep the explicit note in the
  // summary instead of drawing a whole column of identical empty amounts.
  const showAmounts = contracts.some(
    (c) =>
      c.amount > 0 ||
      lotOf(c, refs) != null ||
      getJourney(c, journeys)?.awardAmount != null,
  );
  return (
    <table
      className="contract-ledger"
      data-tour="contracts-list"
      aria-label="Contratti pubblici"
    >
      <thead>
        <tr>
          <th scope="col">Che cosa si compra</th>
          <th scope="col" className="ledger-stage">
            {journeys ? "Fase documentata" : "Stato e data"}
          </th>
          {showAmounts && (
            <th scope="col" className="ledger-price">
              Importo
            </th>
          )}
          <th scope="col" className="ledger-open">
            <span className="sr-only">Scheda</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {contracts.map((contract) => {
          const row = getJourney(contract, journeys);
          const process = processes?.get(contract.id);
          const ref = contract.cig ? refs?.[contract.cig] : null;
          const day = formatDate(
            process?.lastDay ?? referenceDay(contract, refs),
            "short",
          );
          const scope =
            row && process
              ? [
                  process.category !== "altro" && process.categoryLabel,
                  process.type !== "altro" &&
                    process.typeLabel + (ref?.contractType ? "" : " (stima)"),
                ].filter(Boolean)
              : [];
          const note = row && process ? purchaseNote(process) : null;
          const supplier = supplierLine(
            ref,
            supplierKey(contract.supplier) && contract.supplier,
          );
          const warnings = row ? flags?.get(contract.id) : undefined;
          const signals = (signalsByContractId.get(contract.id) ?? []).filter(
            (signal) =>
              signal.key !== "direct-award" ||
              !contract.procedureType
                ?.toLowerCase()
                .includes("affidamento diretto"),
          );
          return (
            <tr
              key={contract.id}
              data-flagged={warnings?.length ? true : undefined}
              onClick={(event) => {
                if ((event.target as Element).closest("a")) return;
                const selection = window.getSelection();
                if (
                  selection?.toString() &&
                  event.currentTarget.contains(selection.anchorNode)
                )
                  return;
                onOpen(contract);
              }}
            >
              <td className="ledger-title">
                <Link
                  href={`/contratti/${contract.id}`}
                  state={{ contractsSearch: window.location.search }}
                >
                  {process?.title || row?.headline || contract.title}
                </Link>
                {scope.length > 0 && (
                  <span className="ledger-category">{scope.join(" · ")}</span>
                )}
                {note && <span>{note}</span>}
                {supplier ? (
                  <span className="ledger-supplier">{supplier}</span>
                ) : (
                  <span className="sr-only">
                    {row
                      ? "Operatore da verificare negli atti"
                      : contract.supplier || "Operatore non indicato"}
                  </span>
                )}
                <SignalLines flags={warnings} first={signal} limit={2} />
                {contract.cig && (
                  <span className="ledger-code">CIG {contract.cig}</span>
                )}
              </td>
              <td className="ledger-stage">
                {row && process ? (
                  <>
                    <StageSteps stage={process.stage} />
                    <span className="ledger-phase">{process.stageLabel}</span>
                    {process.lastDay && (
                      <span>
                        {process.lastLabel} · {day}
                      </span>
                    )}
                    {process.method && <span>{process.method}</span>}
                  </>
                ) : (
                  <>
                    <span>{contract.status}</span>
                    <span>{day}</span>
                    {contract.procedureType && (
                      <span>
                        {contract.procedureType ===
                        "Non determinabile dagli atti pubblici collegati"
                          ? "Procedura non determinabile dagli atti collegati"
                          : contract.procedureType}
                      </span>
                    )}
                  </>
                )}
                {!row && signals.length > 0 && (
                  <span className="ledger-signals">
                    {signals.map(({ label }) => label).join(" · ")}
                  </span>
                )}
              </td>
              {showAmounts && (
                <td className="ledger-price">
                  {row?.awardAmount && !(showLots && ref?.tender != null) ? (
                    <>
                      <span>{formatEuro(row.awardAmount)}</span>
                      <small>Aggiudicazione</small>
                    </>
                  ) : showLots && ref?.tender != null ? (
                    <>
                      <span>{formatEuro(ref.tender)}</span>
                      <small>Valore del lotto</small>
                    </>
                  ) : contract.amount > 0 ? (
                    formatEuro(contract.amount)
                  ) : ref?.tender != null ? (
                    <>
                      <span>{formatEuro(ref.tender)}</span>
                      <small>Valore del lotto</small>
                    </>
                  ) : (
                    "Non disponibile"
                  )}
                </td>
              )}
              <td className="ledger-open">
                <ArrowUpRight size={18} aria-hidden="true" />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
