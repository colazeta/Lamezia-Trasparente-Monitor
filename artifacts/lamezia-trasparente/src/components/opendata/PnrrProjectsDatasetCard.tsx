import { useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import { formatPublicTimeField } from "@/lib/time";
import { Bars, Choice, count, Figures, Night, percent, Source, Values } from "./sheet/parts";
import { isRecord, number, text, useDistribution } from "./sheet/useDistribution";
import { Waiting } from "./sheet/Waiting";

interface Project { cup: string; title: string; mission: string; amount: number | null }

const SOURCE = "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr";
const euro = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR", maximumFractionDigits: 0, useGrouping: "always" });
const compact = new Intl.NumberFormat("it-IT", { useGrouping: "always", maximumFractionDigits: 1 });
const millions = (value: number) => `${compact.format(value / 1e6)} mln €`;

function readProjects(payload: unknown) {
  if (!isRecord(payload) || !Array.isArray(payload.projects)) return null;
  const projects = payload.projects.filter(isRecord).map((project): Project => ({
    cup: text(project.cup) ?? "—",
    title: text(project.title) ?? "Senza titolo",
    mission: text(project.mission)?.replace(/^M\d+ - /, "") ?? "Non indicata",
    amount: number(project.amount_eur),
  }));
  return { projects, copied: isRecord(payload.metadata) ? text(payload.metadata.materialized_at) : null };
}

export function PnrrProjectsDatasetCard() {
  const file = useDistribution("lamezia-pnrr-projects", readProjects);
  const [measure, setMeasure] = useState<"amount" | "projects">("amount");
  const link = (
    <Link href="/pnrr" className="ds-link">
      Esplora i progetti e le spese PNRR <ArrowUpRight size={16} aria-hidden="true" />
    </Link>
  );
  if (file.state !== "ready") return <><Waiting state={file.state} />{link}<Origin /></>;

  const { projects, copied } = file.data;
  const total = projects.reduce((sum, project) => sum + (project.amount ?? 0), 0);
  const missions = [...new Set(projects.map((project) => project.mission))].map((mission) => {
    const own = projects.filter((project) => project.mission === mission);
    return { mission, projects: own.length, amount: own.reduce((sum, project) => sum + (project.amount ?? 0), 0) };
  }).sort((a, b) => b[measure] - a[measure]);
  const biggest = [...projects].sort((a, b) => (b.amount ?? 0) - (a.amount ?? 0));
  const cups = new Set(projects.map((project) => project.cup)).size;

  return (
    <>
      <div className="ds-pair">
        <Night
          caption={measure === "amount" ? "Importi indicati nei progetti" : "Progetti pubblicati dal Comune"}
          control={
            <Choice label="Misura del grafico" value={measure} onChange={setMeasure}
              options={[["amount", "Importi"], ["projects", "Progetti"]]} />
          }
          value={measure === "amount" ? millions(total) : count(projects.length)}
          aside={measure === "amount" ? `${count(projects.length)} progetti` : millions(total)}
          note="Sono importi di progetto, non pagamenti."
        >
          <Bars
            wide
            label={measure === "amount" ? "Importi per missione PNRR" : "Progetti per missione PNRR"}
            rows={missions.map((row) => ({
              label: row.mission, value: row[measure],
              text: measure === "amount" ? millions(row.amount) : count(row.projects),
              detail: percent((100 * row[measure]) / (measure === "amount" ? total || 1 : projects.length || 1)),
            }))}
          />
        </Night>
        <Figures items={[
          { label: "Progetti", value: count(projects.length), detail: `${count(cups)} codici CUP diversi` },
          { label: "Missioni", value: count(missions.length) },
          { label: "Progetto più grande", value: biggest[0]?.amount ? millions(biggest[0].amount) : "n.d.", detail: biggest[0]?.title },
        ]} />
      </div>
      {link}

      <Values
        title={`Tutti i progetti (${projects.length})`}
        caption="Progetti PNRR per importo indicato"
        head={["Progetto", "Importo", "CUP"]}
        rows={biggest.map((project) => [
          project.title, project.amount === null ? "—" : euro.format(project.amount), project.cup,
        ])}
      />
      <Origin copied={copied} />
    </>
  );
}

function Origin({ copied }: { copied?: string | null }) {
  const date = formatPublicTimeField(copied);
  return (
    <Source id="lamezia-pnrr-projects"
      from={[{ label: "Comune di Lamezia Terme, attuazione misure PNRR", url: SOURCE }]}
      also={[{ label: "OpenCUP", url: "https://www.opencup.gov.it/portale/web/opencup/home" }]}
    >
      {copied && date !== "—" && <p>Copia del {date}.</p>}
    </Source>
  );
}
