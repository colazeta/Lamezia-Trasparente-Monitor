import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { IdiseContext } from "@/components/opendata/IdiseContext";
import data from "@/data/generated/lameziaIstatIdiseContext2023.json";
const labels=Object.fromEntries(Array.from({length:9},(_,i)=>[`DIS${i+1}`,`Indicatore ${i+1}`]));

describe("Official IDISE elementary rate comparison",()=>{
  it("keeps the coverage visible, defaults to Italy and never displays a comparable composite index",()=>{
    const {container}=render(<IdiseContext labels={labels}/>);
    const summary=within(container.querySelector("[data-idise-context-summary]") as HTMLElement);
    expect(screen.getByText(/57\.098 dei 66\.564 residenti in famiglia/)).toBeVisible();
    expect(screen.getByText(/non l’indice composito IDISE/)).toBeVisible();
    expect(summary.getByText("35,73%")).toBeVisible();expect(summary.getByText("21,26%")).toBeVisible();
    expect(summary.getByText("59,79%")).toBeVisible();expect(summary.getByText("70,28%")).toBeVisible();
    expect(screen.getByRole("combobox",{name:"Confronta Lamezia con"})).toHaveValue("national");
    expect(screen.getByRole("link",{name:"Workbook originale ISTAT (XLSX)"})).toHaveAttribute("href",data.source.workbookUrl);
    expect(screen.getByRole("link",{name:"Dati del confronto (JSON)"})).toHaveAttribute("download","lamezia-idise-confronti-2023.json");
  });
  it("switches benchmark and keeps all exact nine elementary indicators and labels aligned",()=>{
    const {container}=render(<IdiseContext labels={labels}/>);
    const summary=within(container.querySelector("[data-idise-context-summary]") as HTMLElement);
    const selector=screen.getByRole("combobox");
    fireEvent.change(selector,{target:{value:"province"}});expect(summary.getByText("35,01%")).toBeVisible();expect(summary.getByText("59,40%")).toBeVisible();
    fireEvent.change(selector,{target:{value:"region"}});expect(summary.getByText("37,27%")).toBeVisible();expect(summary.getByText("58,06%")).toBeVisible();
    fireEvent.click(screen.getByText("Tutti i nove indicatori a confronto"));
    const table=screen.getByRole("table");expect(within(table).getAllByRole("row")).toHaveLength(10);
    expect(within(table).getByRole("columnheader",{name:"Calabria"})).toBeVisible();
    expect(within(table).getByText("37,27%")).toBeVisible();
    expect(screen.getByText(/1\.598\.915 dei 1\.831\.360/)).toBeVisible();
  });
});
