import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { IdiseAreaSection } from "@/components/opendata/IdiseAreaSection";
import data from "@/data/generated/lameziaIstatIdise2023.json";

const path="M0 0 L1 0 L1 1 Z";
const members=data.areas.flatMap(a=>a.sections);
const map={width:480,height:240,sections:[...members,...Array.from({length:302},(_,i)=>`not-classified-${i}`)].map(id=>({id,path}))};

describe("ISTAT IDISE official area projection",()=>{
  it("displays official area indices without assigning values to individuals or sections",()=>{
    const {container}=render(<IdiseAreaSection map={map}/>);
    const region=screen.getByRole("region",{name:/Disagio socio-economico/});
    expect(within(region).getByText(/2 aree urbane nelle 15 sezioni.*6\.281 residenti/)).toBeVisible();
    expect(within(region).getByText(/media comunale 100.*non è una percentuale/i)).toBeVisible();
    expect(within(region).getByText(/altre sezioni non sono classificate.*non significa assenza/)).toBeVisible();
    expect(within(region).getByText("107,29")).toBeVisible();expect(within(region).getByText("107,88")).toBeVisible();
    expect(container.querySelectorAll("path[data-idise-area]")).toHaveLength(15);
    expect(container.querySelectorAll('path[data-idise-area="079160A23001"]')).toHaveLength(9);
    expect(container.querySelectorAll('path[data-idise-area="079160A23002"]')).toHaveLength(6);
    expect(container.querySelectorAll("path[data-idise-value]")).toHaveLength(0);
    fireEvent.click(within(region).getByText("Le 9 sezioni dell’area 1"));
    expect(within(region).getByRole("link",{name:"Sezione 1",exact:true})).toHaveAttribute("href","/temi?luogo=sez%3A0791600000001");
    fireEvent.click(within(region).getByText("I nove indicatori delle due aree"));
    const table=within(region).getByRole("table",{name:/Indicatori ufficiali IDISE per area/});expect(within(table).getAllByRole("row")).toHaveLength(10);
    expect(within(table).getByText("48,78%")).toBeVisible();expect(within(table).getByText("48,18%")).toBeVisible();
    expect(within(region).getByRole("link",{name:"Fonte ISTAT e metodologia"})).toHaveAttribute("href",data.source.url);
    expect(within(region).getByRole("link",{name:"Dati delle aree (JSON)"})).toHaveAttribute("download","lamezia-idise-2023.json");
  });
  it("keeps official summaries without displaying a false map if geometry is absent or mismatched",()=>{
    const {rerender}=render(<IdiseAreaSection/>);
    expect(screen.getByText(/Mappa non disponibile/)).toBeVisible();expect(screen.getByText("107,29")).toBeVisible();
    rerender(<IdiseAreaSection map={{...map,sections:map.sections.slice(1)}}/>);
    expect(screen.queryByRole("img",{name:/Mappa delle due aree/})).toBeNull();
  });
});
