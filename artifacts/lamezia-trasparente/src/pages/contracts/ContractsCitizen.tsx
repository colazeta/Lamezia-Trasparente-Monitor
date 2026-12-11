import { useEffect, useMemo, useRef, useState } from "react";
import {
  useGetContractsFeedStatus,
  useListContracts,
  useListThemes,
  type Contract,
  type Theme,
} from "@workspace/api-client-react";
import {
  ChevronDown,
  MapPin,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";
import { useLocation } from "wouter";
import { useContractFilters } from "./useContractFilters";

import { Button } from "@/components/ui/button";
import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { InterventionsMap } from "@/components/InterventionsMap";
import { SourceAvailabilityNotice } from "@/components/SourceAvailabilityNotice";
import { asApiList } from "@/lib/apiList";
import { BDNCP_APPALTI_URL } from "@/lib/bdncp";
import { buildContractDossier } from "@/lib/contractDossier";
import { quartiereLabel } from "@/lib/gis";
import {
  attentionSignals,
  buildSignalContext,
  matchesDossierFilters,
} from "./contractCitizenSignals";
import {
  AttentionContracts,
  CitizenSummary,
  ContractsList,
  FilterGroup,
} from "./ContractsCitizenSections";

function formatDateTime(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : format(date, "dd MMM yyyy, HH:mm", { locale: it });
}

export function Contracts() {
  const searchInput = useRef<HTMLInputElement>(null);
  const { read, update } = useContractFilters();
  const search = read("q");
  const procedureType = read("procedureType");
  const minAmount = read("minAmount");
  const maxAmount = read("maxAmount");
  const from = read("from");
  const to = read("to");
  const themeId = read("themeId");
  const quartiere = read("quartiere");
  const acquisitionTool = read("acquisitionTool");
  const lifecycleFilter = read("lifecycleFilter");
  const identifierFilter = read("identifierFilter");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [mapOpen, setMapOpen] = useState(false);
  const [, navigate] = useLocation();

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(handler);
  }, [search]);

  const { data: themesData, isLoading: themesLoading } = useListThemes();
  const themes = asApiList<Theme>(themesData);

  const filters = useMemo(() => {
    const next: Record<string, string | number> = {};
    if (debouncedSearch) next.search = debouncedSearch;
    if (procedureType !== "all") next.procedureType = procedureType;
    if (minAmount && !Number.isNaN(Number(minAmount)))
      next.minAmount = Number(minAmount);
    if (maxAmount && !Number.isNaN(Number(maxAmount)))
      next.maxAmount = Number(maxAmount);
    if (from) next.from = from;
    if (to) next.to = to;
    if (themeId !== "all") next.themeId = Number(themeId);
    if (quartiere !== "all") next.quartiere = quartiere;
    if (acquisitionTool !== "all") next.acquisitionTool = acquisitionTool;
    return next;
  }, [
    acquisitionTool,
    debouncedSearch,
    from,
    maxAmount,
    minAmount,
    procedureType,
    quartiere,
    themeId,
    to,
  ]);

  const {
    data: contractsData,
    isLoading,
    isError: contractsError,
  } = useListContracts(filters);
  const contractsUnavailable =
    contractsError || (!isLoading && !Array.isArray(contractsData));
  const contracts = asApiList<Contract>(contractsData);
  const { data: feedStatus } = useGetContractsFeedStatus();

  const dossierByContractId = useMemo(
    () =>
      new Map(
        contracts.map((contract) => [
          contract.id,
          buildContractDossier({ contract }),
        ]),
      ),
    [contracts],
  );

  const visibleContracts = useMemo(
    () =>
      contracts.filter((contract) =>
        matchesDossierFilters(dossierByContractId.get(contract.id), {
          lifecycleFilter,
          identifierFilter,
        }),
      ),
    [contracts, dossierByContractId, identifierFilter, lifecycleFilter],
  );

  const signalContext = useMemo(
    () => buildSignalContext(contracts),
    [contracts],
  );
  const signalsByContractId = useMemo(
    () =>
      new Map(
        contracts.map((contract) => [
          contract.id,
          attentionSignals(contract, signalContext),
        ]),
      ),
    [contracts, signalContext],
  );
  const attentionContracts = useMemo(
    () =>
      contracts
        .map((contract) => ({
          contract,
          signals: signalsByContractId.get(contract.id) ?? [],
        }))
        .filter((item) => item.signals.length > 0)
        .sort(
          (a, b) =>
            b.signals.length - a.signals.length ||
            Math.max(0, b.contract.amount) - Math.max(0, a.contract.amount),
        )
        .slice(0, 4),
    [contracts, signalsByContractId],
  );

  const { procedures, tools } = useMemo(() => {
    const procedureSet = new Set<string>();
    const toolSet = new Set<string>();
    for (const contract of contracts) {
      if (contract.procedureType) procedureSet.add(contract.procedureType);
      if (contract.acquisitionTool) toolSet.add(contract.acquisitionTool);
    }
    return {
      procedures: Array.from(procedureSet).sort(),
      tools: Array.from(toolSet).sort(),
    };
  }, [contracts]);

  const locatedContracts = useMemo(
    () =>
      visibleContracts.filter(
        (contract) =>
          typeof contract.latitude === "number" &&
          typeof contract.longitude === "number",
      ),
    [visibleContracts],
  );

  const advancedFilterCount = [
    themeId,
    quartiere,
    acquisitionTool,
    lifecycleFilter,
    identifierFilter,
  ].filter((value) => value !== "all").length;
  const hasActiveFilters = Boolean(
    search ||
    procedureType !== "all" ||
    minAmount ||
    maxAmount ||
    from ||
    to ||
    advancedFilterCount,
  );

  const resetFilters = () => {
    update();
    setDebouncedSearch("");
    searchInput.current?.focus();
  };

  return (
    <CivicDirectory
      section="Contratti pubblici"
      title="Cosa affida il Comune, a chi e per quanto"
      description="Cerca un affidamento e apri la scheda per seguire gli atti nel tempo, consultarne le fonti e verificare gli importi disponibili."
      related={{ href: "/pnrr", label: "Consulta i progetti PNRR" }}
    >
      <div className="mb-5 flex flex-wrap gap-x-6 gap-y-1 text-sm leading-6 text-muted-foreground">
        <span>
          Ultimo aggiornamento: {formatDateTime(feedStatus?.lastUpdatedAt)}
        </span>
        <span>
          I dati mancanti non sono trattati come zero e non indicano
          irregolarità.
        </span>
      </div>

      {contractsUnavailable ? (
        <>
          <SourceAvailabilityNotice
            description="Al momento non possiamo verificare i dati dei contratti. La pagina non mostra valori sostitutivi. Puoi consultare la fonte ufficiale di ANAC."
            sourceHref={BDNCP_APPALTI_URL}
            sourceLabel="Verifica su BDNCP ANAC"
          />
          {hasActiveFilters && (
            <Button variant="outline" type="button" onClick={resetFilters}>
              Azzera filtri
            </Button>
          )}
        </>
      ) : (
        <section
          id="contratti-elenco"
          className="scroll-mt-24"
          aria-labelledby="contratti-titolo"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2
              id="contratti-titolo"
              className="text-2xl font-semibold tracking-tight"
            >
              Esplora tutti i contratti
            </h2>
            <p
              role="status"
              className="font-semibold text-primary tabular-nums"
            >
              {isLoading
                ? "Ricerca in corso…"
                : `${visibleContracts.length} ${visibleContracts.length === 1 ? "risultato" : "risultati"}`}
            </p>
          </div>

          <div
            data-tour="contracts-search"
            role="search"
            aria-label="Archivio dei contratti"
          >
            <div className="grid gap-4 md:grid-cols-2 min-[76rem]:grid-cols-[1.4fr_1fr_1.7fr_1fr] [&>div]:min-w-0">
              <FilterGroup label="Cerca">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    ref={searchInput}
                    type="search"
                    maxLength={250}
                    aria-label="Oggetto, operatore o CIG"
                    value={search}
                    onChange={(event) => update("q", event.target.value)}
                    placeholder="Oggetto, operatore o CIG"
                    className="h-11 bg-background pl-9"
                  />
                </div>
              </FilterGroup>

              <FilterGroup label="Procedura">
                <Select
                  value={procedureType}
                  onValueChange={(value) => update("procedureType", value)}
                >
                  <SelectTrigger
                    className="h-11 bg-background"
                    aria-label="Filtra per procedura"
                  >
                    <span className="truncate">
                      {procedureType === "all"
                        ? "Tutte le procedure"
                        : procedureType}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tutte le procedure</SelectItem>
                    {procedures.map((procedure) => (
                      <SelectItem key={procedure} value={procedure}>
                        {procedure}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FilterGroup>

              <FilterGroup label="Periodo">
                <div className="grid gap-2 min-[24.375rem]:grid-cols-2">
                  <Input
                    type="date"
                    aria-label="Data iniziale"
                    value={from}
                    onChange={(event) => update("from", event.target.value)}
                    className="h-11 bg-background px-2"
                  />
                  <Input
                    type="date"
                    aria-label="Data finale"
                    value={to}
                    onChange={(event) => update("to", event.target.value)}
                    className="h-11 bg-background px-2"
                  />
                </div>
              </FilterGroup>

              <FilterGroup label="Importo">
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    placeholder="Min €"
                    aria-label="Importo minimo"
                    value={minAmount}
                    onChange={(event) =>
                      update("minAmount", event.target.value)
                    }
                    className="h-11 bg-background"
                  />
                  <Input
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    placeholder="Max €"
                    aria-label="Importo massimo"
                    value={maxAmount}
                    onChange={(event) =>
                      update("maxAmount", event.target.value)
                    }
                    className="h-11 bg-background"
                  />
                </div>
              </FilterGroup>
            </div>

            <details className="group mt-2 open:pb-4">
              <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 text-sm font-semibold text-primary">
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Filtri avanzati
                {advancedFilterCount > 0 && (
                  <span>
                    ({advancedFilterCount}{" "}
                    {advancedFilterCount === 1 ? "attivo" : "attivi"})
                  </span>
                )}
                <ChevronDown
                  className="h-4 w-4 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Select
                  value={themeId}
                  onValueChange={(value) => update("themeId", value)}
                >
                  <SelectTrigger
                    className="h-11 bg-background"
                    aria-label="Filtra per tema"
                  >
                    <span className="truncate">
                      {themeId === "all"
                        ? "Tutti i temi"
                        : (themes.find(
                            (theme) => theme.id.toString() === themeId,
                          )?.title ?? "Tema")}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tutti i temi</SelectItem>
                    {!themesLoading &&
                      themes.map((theme) => (
                        <SelectItem key={theme.id} value={theme.id.toString()}>
                          {theme.title}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>

                <Select
                  value={quartiere}
                  onValueChange={(value) => update("quartiere", value)}
                >
                  <SelectTrigger
                    className="h-11 bg-background"
                    aria-label="Filtra per quartiere"
                  >
                    <span className="truncate">
                      {quartiere === "all"
                        ? "Tutti i quartieri"
                        : quartiereLabel(quartiere)}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tutti i quartieri</SelectItem>
                    <SelectItem value="nicastro">Nicastro</SelectItem>
                    <SelectItem value="sambiase">Sambiase</SelectItem>
                    <SelectItem value="santeufemia">
                      Sant&apos;Eufemia
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={acquisitionTool}
                  onValueChange={(value) => update("acquisitionTool", value)}
                >
                  <SelectTrigger
                    className="h-11 bg-background"
                    aria-label="Filtra per strumento di acquisto"
                  >
                    <span className="truncate">
                      {acquisitionTool === "all"
                        ? "Tutti gli strumenti"
                        : acquisitionTool}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tutti gli strumenti</SelectItem>
                    {tools.map((tool) => (
                      <SelectItem key={tool} value={tool}>
                        {tool}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={lifecycleFilter}
                  onValueChange={(value) => update("lifecycleFilter", value)}
                >
                  <SelectTrigger
                    className="h-11 bg-background"
                    aria-label="Filtra per completezza della cronologia"
                  >
                    <span className="truncate">
                      {lifecycleFilter === "all"
                        ? "Qualsiasi cronologia"
                        : lifecycleFilter === "complete"
                          ? "Fasi documentate"
                          : lifecycleFilter === "missing-execution"
                            ? "Esecuzione da integrare"
                            : lifecycleFilter === "missing-evaluation"
                              ? "Valutazione da integrare"
                              : "Da verificare"}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Qualsiasi cronologia</SelectItem>
                    <SelectItem value="complete">Fasi documentate</SelectItem>
                    <SelectItem value="needs-review">Da verificare</SelectItem>
                    <SelectItem value="missing-execution">
                      Esecuzione da integrare
                    </SelectItem>
                    <SelectItem value="missing-evaluation">
                      Valutazione da integrare
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={identifierFilter}
                  onValueChange={(value) => update("identifierFilter", value)}
                >
                  <SelectTrigger
                    className="h-11 bg-background"
                    aria-label="Filtra per identificativo"
                  >
                    <span className="truncate">
                      {identifierFilter === "all"
                        ? "Qualsiasi identificativo"
                        : identifierFilter === "with-cig"
                          ? "Con CIG"
                          : identifierFilter === "without-cig"
                            ? "Senza CIG"
                            : identifierFilter === "with-cup"
                              ? "Con CUP"
                              : "Senza CUP"}
                    </span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">
                      Qualsiasi identificativo
                    </SelectItem>
                    <SelectItem value="with-cig">Con CIG</SelectItem>
                    <SelectItem value="without-cig">Senza CIG</SelectItem>
                    <SelectItem value="with-cup">Con CUP</SelectItem>
                    <SelectItem value="without-cup">Senza CUP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </details>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="mb-3 min-h-11"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                Azzera filtri
              </Button>
            )}
          </div>

          <CitizenSummary contracts={contracts} loading={isLoading} />
          {(lifecycleFilter !== "all" || identifierFilter !== "all") && (
            <p className="mb-3 text-sm leading-6 text-muted-foreground">
              I filtri per cronologia e identificativo modificano solo l’elenco
              e la mappa. Il riepilogo e gli approfondimenti tengono conto degli
              altri filtri.
            </p>
          )}
          {attentionContracts.length > 0 && (
            <div className="border-b border-border pb-4">
              <details className="marker:text-primary">
                <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-primary">
                  Contratti da approfondire e criteri di selezione
                </summary>
                <AttentionContracts
                  items={attentionContracts}
                  loading={isLoading}
                  onOpen={(contract) => navigate(`/contratti/${contract.id}`)}
                />
              </details>
              <p className="text-sm leading-6 text-muted-foreground">
                Le indicazioni accanto ai contratti aiutano a orientarsi fra le
                schede. Non costituiscono una valutazione del rischio.
              </p>
            </div>
          )}

          <ContractsList
            contracts={visibleContracts}
            signalsByContractId={signalsByContractId}
            loading={isLoading}
            onOpen={(contract) => navigate(`/contratti/${contract.id}`)}
          />

          {locatedContracts.length > 0 ? (
            <div className="mt-6 border-y border-border">
              <button
                type="button"
                aria-expanded={mapOpen}
                onClick={() => setMapOpen((open) => !open)}
                className="flex w-full flex-wrap items-center justify-between gap-3 py-4 text-left font-semibold text-foreground"
              >
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  Vedi gli interventi localizzati sulla mappa
                </span>
                <span className="inline-flex items-center gap-2 text-xs font-normal text-muted-foreground">
                  {locatedContracts.length} localizzati
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${mapOpen ? "rotate-180" : ""}`}
                  />
                </span>
              </button>
              {mapOpen ? (
                <div className="border-t border-border p-4 sm:p-5">
                  <p className="mb-4 text-sm text-muted-foreground">
                    La mappa include soltanto i contratti per cui è disponibile
                    una localizzazione riconoscibile. Non è quindi una vista
                    completa dell’archivio.
                  </p>
                  <InterventionsMap
                    contracts={locatedContracts}
                    onSelect={(contract) =>
                      navigate(`/contratti/${contract.id}`)
                    }
                    className="h-[420px] w-full"
                  />
                </div>
              ) : null}
            </div>
          ) : null}
        </section>
      )}
    </CivicDirectory>
  );
}
