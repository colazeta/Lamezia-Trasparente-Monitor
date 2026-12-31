import { ChevronRight, Download } from "lucide-react";
import { Link } from "wouter";
import { ListSkeleton, MapSkeleton } from "@/components/layout/LoadingSkeleton";
import { SectionCover } from "@/components/layout/SectionCover";
import { numero } from "@/lib/atlante/statistiche";
import { withPublicBasePath } from "@/lib/publicBasePath";
import type { Comune, Zone as Dati } from "@/lib/atlante/zone";
import { MappaZone } from "./MappaZone";
import { apertura } from "./aperture";
import { usaZone } from "./usaZone";
import "./zone.css";

export const METODO = "https://github.com/colazeta/Lamezia-Trasparente-Monitor/blob/main/docs/geo/zone-di-analisi.md";

function Elenco({ dati, comune }: { dati: Dati; comune: Comune }) {
  const zone = dati.zone.filter((z) => z.comune === comune);
  const residenti = zone.reduce((n, z) => n + z.dati.residenti, 0);
  return (
    <section aria-labelledby={"zo-" + comune}>
      <h2 id={"zo-" + comune}>{dati.comuni[comune]}</h2>
      <p>{zone.length} zone, {numero(residenti, 0)} residenti</p>
      <ul className="zo-righe">
        {zone.map((z) => (
          <li key={z.id}>
            <Link href={`/zone/${z.id}`}>
              <span>{z.nome}<small>{z.dove}</small></span>
              <b>{numero(z.dati.residenti, 0)}<span className="sr-only"> residenti</span></b>
              <ChevronRight aria-hidden size={18} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Zone() {
  const { zone, errore, riprova } = usaZone();
  return (
    <div className="zo-page">
      <SectionCover section="mappe" title="Le zone" art={apertura()}>
        <p>Quartieri e frazioni, per leggere tutta la città con lo stesso metro. I confini sono nostri, non del Comune.</p>
      </SectionCover>
      {errore ? (
        <div className="au-tela au-guasto" role="alert">
          <p>Le zone non si sono caricate.</p>
          <button type="button" onClick={riprova}>Riprova</button>
        </div>
      ) : zone ? (
        <>
          <MappaZone dati={zone} />
          {(["A", "B", "C"] as const).map((c) => <Elenco key={c} dati={zone} comune={c} />)}
        </>
      ) : (
        <>
          <MapSkeleton className="au-tela" />
          <ListSkeleton label="Zone in caricamento" rows={8} />
        </>
      )}
      <section aria-labelledby="zo-dati">
        <h2 id="zo-dati">Scarica le zone</h2>
        <p className="zo-azioni">
          <a href={withPublicBasePath("/data/atlante/zone-di-analisi.geojson")} download><Download aria-hidden size={17} /> Confini, GeoJSON</a>
          <a href={withPublicBasePath("/data/atlante/zone-sezioni.csv")} download><Download aria-hidden size={17} /> Sezioni ISTAT, CSV</a>
        </p>
        <details>
          <summary>Fonti e metodo</summary>
          <p>Ogni zona unisce sezioni di censimento ISTAT intere. Così residenti, case e auto si sommano senza stime.</p>
          <p>I nomi vengono da atti del Comune, ISTAT, scuole, autobus e stampa. Ogni scheda dice da dove. Se una fonte manca, il nome è solo un riferimento.</p>
          <p>Nicastro, Sambiase e Sant’Eufemia sono i tre comuni uniti nel 1968. I loro confini vengono dal Catasto.</p>
          <p>Non abbiamo trovato una suddivisione ufficiale in quartieri con i confini. Se il Comune la pubblica, la useremo come riferimento.</p>
          <p>ISTAT, basi territoriali 2021 e censimento permanente 2023. Edizione {zone?.edizione ?? "1.0"} del catalogo.</p>
          <p><a href={METODO}>Metodo completo</a></p>
        </details>
      </section>
    </div>
  );
}
