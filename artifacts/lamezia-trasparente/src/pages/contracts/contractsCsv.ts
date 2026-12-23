import type { Contract } from "@workspace/api-client-react";
import { bdncpUrlForCig } from "@/lib/bdncp";
import type { ContractReferences } from "@/lib/contractIndex";
import { getJourney, type Journeys } from "@/lib/contractJourney";
import type { ContractProcess } from "@/lib/contractProcess";
import { supplierLine } from "@/lib/contractSuppliers";
import { supplierKey } from "./contractCitizenSignals";
import type { Flag } from "./contractFlags";

const source =
  "Albo pretorio e ANAC, elaborazione Lamezia Trasparente, CC BY-SA 4.0. Copertura parziale. Un segnale non dimostra irregolarità.";
const headers = [
  "CIG",
  "CUP",
  "Oggetto",
  "Voce CPV",
  "Codice CPV",
  "Settore",
  "Tipo",
  "Impresa",
  "Procedura",
  "Fase documentata",
  "Ultimo passaggio",
  "Data",
  "Valore del lotto (€)",
  "Aggiudicazione (€)",
  "Segnali da verificare",
  "Scheda",
  "ANAC",
  "Fonte e limiti",
];

// Un foglio di calcolo esegue come formula le celle che iniziano con questi segni.
function cell(value: string | number | null | undefined) {
  if (value == null) return "";
  const text =
    typeof value === "number"
      ? value.toFixed(2).replace(".", ",")
      : value.replace(/^([=+\-@\t\r])/, "'$1").replace(/\s+/g, " ");
  return /[";\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function contractsCsv(
  contracts: readonly Contract[],
  {
    processes,
    journeys,
    refs,
    flags,
    origin,
  }: {
    processes: ReadonlyMap<number, ContractProcess>;
    journeys?: Journeys;
    refs?: ContractReferences;
    flags?: ReadonlyMap<number, Flag[]>;
    origin: string;
  },
) {
  const rows = contracts.map((contract) => {
    const process = processes.get(contract.id);
    const ref = contract.cig ? refs?.[contract.cig] : null;
    const journey = getJourney(contract, journeys);
    return [
      contract.cig,
      contract.cup || journey?.cup,
      process?.title || contract.title,
      process?.cpvLabel,
      ref?.cpvCode,
      process?.categoryLabel,
      process?.typeLabel,
      supplierLine(ref, supplierKey(contract.supplier) && contract.supplier),
      process?.method,
      process?.stageLabel,
      process?.lastDay ? process.lastLabel : null,
      process?.lastDay,
      ref?.tender,
      process?.awardAmount,
      flags?.get(contract.id)?.map(({ text }) => text).join(" · "),
      `${origin}/contratti/${contract.id}`,
      contract.cig && bdncpUrlForCig(contract.cig),
      source,
    ];
  });
  return (
    "\uFEFF" +
    [headers, ...rows].map((row) => row.map(cell).join(";")).join("\r\n") +
    "\r\n"
  );
}

export function downloadCsv(name: string, content: string) {
  const url = URL.createObjectURL(
    new Blob([content], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
