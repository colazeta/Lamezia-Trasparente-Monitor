import { ExternalLink, FileJson, Info, Users } from "lucide-react";
import { PopulationHistoryPanel } from "@/components/demographics/PopulationHistoryPanel";
import {
  POPULATION_STRUCTURE_ANCHOR,
  PopulationStructurePanel,
} from "@/components/demographics/PopulationStructurePanel";
import { PopulationCitizenshipPanel } from "@/components/demographics/PopulationCitizenshipPanel";
import { PopulationBirthCountryPanel } from "@/components/demographics/PopulationBirthCountryPanel";
import { PopulationHouseholdsPanel } from "@/components/demographics/PopulationHouseholdsPanel";
import { ChangeDriversPanel } from "@/components/demographics/ChangeDriversPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LAMEZIA_HOUSEHOLD_COMPOSITION_2023_DATA_URL } from "@/data/lameziaHouseholdComposition2023";
import { apiUrl } from "@/lib/apiBaseUrl";

const POPULATION_API = "/api/demographics/series/population-resident-jan1";
const CITIZENSHIP_API = "/api/demographics/citizenship";
const BIRTHPLACE_API = "/api/demographics/birthplace";
const HOUSEHOLDS_API = "/api/demographics/households";
const CHANGE_DRIVERS_API =
  "/api/demographics/change-drivers?granularity=annual";
const ISTAT_DEMO_URL = "https://demo.istat.it/";

export function DemographicTrendDatasetCard() {
  return (
    <section
      aria-labelledby="trend-demografico-title"
      className="space-y-8"
      id="trend-demografico-lamezia"
    >
      <header className="pb-1">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <span className="eyebrow text-primary">
              <Users className="h-3.5 w-3.5" />
              Popolazione e società
            </span>
            <h2
              className="mt-2 text-2xl font-display font-bold text-foreground"
              id="trend-demografico-title"
            >
              Osservatorio demografico · Lamezia Terme
            </h2>
          </div>
          <Button asChild variant="outline" size="sm" className="min-h-11">
            <a href={`#${POPULATION_STRUCTURE_ANCHOR}`}>
              <Users className="h-4 w-4" aria-hidden="true" />
              Vai ai dati per età
            </a>
          </Button>
        </div>
      </header>

      <PopulationHistoryPanel />
      <PopulationStructurePanel />
      <PopulationCitizenshipPanel />
      <PopulationBirthCountryPanel />
      <PopulationHouseholdsPanel />
      <ChangeDriversPanel />

      <section className="border-t border-border pt-4">
        <h3 className="mb-3 text-lg font-bold">Fonti e API</h3>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <a href={apiUrl(POPULATION_API)} target="_blank" rel="noreferrer">
              <FileJson className="h-4 w-4" />
              API popolazione
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={apiUrl(CITIZENSHIP_API)} target="_blank" rel="noreferrer">
              <FileJson className="h-4 w-4" />
              API cittadinanza
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={apiUrl(BIRTHPLACE_API)} target="_blank" rel="noreferrer">
              <FileJson className="h-4 w-4" />
              API paese di nascita
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a href={apiUrl(HOUSEHOLDS_API)} target="_blank" rel="noreferrer">
              <FileJson className="h-4 w-4" />
              API famiglie
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a
              download="lamezia-famiglie-componenti-2023.json"
              href={LAMEZIA_HOUSEHOLD_COMPOSITION_2023_DATA_URL}
            >
              <FileJson className="h-4 w-4" />
              JSON famiglie 2023
            </a>
          </Button>
          <Button asChild variant="outline" size="sm">
            <a
              href={apiUrl(CHANGE_DRIVERS_API)}
              target="_blank"
              rel="noreferrer"
            >
              <FileJson className="h-4 w-4" />
              API bilancio
            </a>
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="outline" className="shadow-none">
            Fonte canonica: ISTAT
          </Badge>
          <Badge variant="outline" className="shadow-none">
            Release versionate
          </Badge>
          <Badge variant="outline" className="shadow-none">
            Dati aggregati comunali
          </Badge>
          <a
            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            href={ISTAT_DEMO_URL}
            target="_blank"
            rel="noreferrer"
          >
            Fonte ISTAT
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Popolazione, età, cittadinanza, famiglie e bilancio. Se la serie dei
          residenti manca, vedi un estratto ISTAT con la sua data.
        </p>
      </section>

      <Card className="border-dashed">
        <CardContent className="flex gap-3 p-5 text-sm leading-6 text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p>
            La fonte è ISTAT. Il file comunale sui figli resta a parte: non
            indica l’anno né le famiglie senza figli.
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
