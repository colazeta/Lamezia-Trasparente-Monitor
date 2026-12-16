import { Download } from "lucide-react";
import type { PnrrViewProject } from "@/data/lameziaPnrr";
import { paymentData, type PaymentRecord } from "@/lib/pnrrPayments";
import type { PnrrSpending, ProjectSpending } from "@/lib/pnrrSpending";
import { describeProject, topics } from "@/lib/pnrrTopics";

type Cell = string | number | null | undefined;

function csvCell(value: Cell) {
  if (value == null) return "";
  if (typeof value === "number") {
    return Number.isFinite(value) ? String(value).replace(".", ",") : "";
  }
  // Quoting alone does not neutralise spreadsheet formulas.
  const text = value.replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  const prefix = /^[=+@\-＝＋＠－]/u.test(text) ? "'" : "";
  return '"' + prefix + text.replaceAll('"', '""') + '"';
}

function euros(value?: number | null) {
  return value == null || !Number.isFinite(value)
    ? null
    : value.toFixed(2).replace(".", ",");
}

function DownloadCsv({
  file,
  label,
  rows,
}: {
  file: string;
  label: string;
  rows: Cell[][];
}) {
  if (rows.length < 2) return null;
  const csv =
    rows.map((row) => row.map(csvCell).join(";")).join("\r\n") + "\r\n";
  return (
    <a
      className="funds-csv"
      download={file}
      aria-label={label}
      href={"data:text/csv;charset=utf-8,%EF%BB%BF" + encodeURIComponent(csv)}
    >
      <Download size={16} aria-hidden /> CSV
    </a>
  );
}

type ProjectExportProps = {
  projects: PnrrViewProject[];
  payments: Map<string, PaymentRecord>;
  spending: PnrrSpending;
  edition: string;
  registerDate?: string | null;
};

export function ProjectExport({
  projects,
  payments,
  spending,
  edition,
  registerDate,
}: ProjectExportProps) {
  const columns = [
    "CUP",
    "Progetto breve",
    "Titolo ufficiale",
    "Tema redazionale",
    "Missione",
    "Importo scheda comunale EUR",
    "Edizione schede comunali",
    "URL scheda comunale",
    "CIG collegati",
    "CIG con aggiudicazione nota",
    "Aggiudicazioni note EUR",
    "Edizione contratti",
    "ReGiS codice locale progetto",
    "ReGiS submisura",
    "ReGiS soggetto attuatore",
    "ReGiS finanziamento totale EUR",
    "ReGiS finanziamento PNRR EUR",
    "ReGiS pagamenti totali EUR",
    "ReGiS pagamenti PNRR EUR",
    "ReGiS estrazione di riferimento",
    "Verifica archivio nazionale",
    "URL Italia Domani",
    "URL copia consultata",
    "URL nota sulla data",
    "Limiti",
  ];
  const rows = projects.map((project) => {
    const { name, topic } = describeProject(project);
    const register = spending.get(project.key);
    const record = payments.get(project.key);
    return [
      project.cup,
      name,
      project.title,
      topic && topics[topic],
      project.mission,
      euros(project.importoFinanziato),
      edition,
      project.projectSourceUrl,
      register?.contracts.map((c) => c.cig).join(" | ") || null,
      register?.awards.known || null,
      euros(register?.awards.amount),
      registerDate,
      record?.clp,
      record?.submeasure,
      record?.implementer,
      euros(record?.fundedTotal),
      euros(record?.fundedPnrr),
      euros(record?.paidTotal),
      euros(record?.paidPnrr),
      paymentData.referenceDate,
      paymentData.checkedAt,
      paymentData.sourceUrl,
      paymentData.mirrorUrl,
      paymentData.notesUrl,
      "Celle vuote per dati non disponibili. Le aggiudicazioni sono parziali. I pagamenti cumulati possono includere anticipi. La quota PNRR è inclusa nel totale e soggetta a verifica. Data di estrazione dei pagamenti indicata nella nota tecnica. Date dei singoli mandati non disponibili. Non sommare importi di fasi diverse.",
    ];
  });
  return (
    <DownloadCsv
      file="lamezia-pnrr-progetti.csv"
      label="Scarica i progetti PNRR selezionati in CSV"
      rows={[columns, ...rows]}
    />
  );
}

export function ActExport({ acts }: { acts: ProjectSpending["acts"] }) {
  const columns = [
    "CUP",
    "Progetto",
    "Data di pubblicazione o registrazione",
    "Oggetto",
    "Importo liquidato EUR",
    "Riferimento",
    "URL atto",
    "Limiti",
  ];
  const rows = acts.map((act) => [
    act.cup,
    act.title,
    act.date,
    act.scope,
    euros(act.amount),
    act.source,
    act.url,
    "Selezione parziale. Le liquidazioni non attestano il pagamento. Non sommare agli importi ReGiS.",
  ]);
  return (
    <DownloadCsv
      file="lamezia-pnrr-liquidazioni.csv"
      label="Scarica gli atti di liquidazione selezionati in CSV"
      rows={[columns, ...rows]}
    />
  );
}
