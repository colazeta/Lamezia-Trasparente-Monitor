import { createContext, useContext } from "react";
import type { CensusUnit } from "@/lib/spatial/censusZones";

const words = {
  zone: { one: "zona", many: "zone" },
  sezioni: { one: "sezione", many: "sezioni" },
} satisfies Record<CensusUnit, { one: string; many: string }>;

export const CensusUnitContext = createContext<CensusUnit>("sezioni");
/** I nomi dell’unità in uso. Zona e sezione hanno gli stessi articoli. */
export const useUnitWords = () => words[useContext(CensusUnitContext)];
