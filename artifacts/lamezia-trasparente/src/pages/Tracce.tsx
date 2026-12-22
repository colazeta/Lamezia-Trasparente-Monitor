import { ArrowUpRight, MapPin } from "lucide-react";
import castle from "@/assets/tracce/castello.webp";
import angioini from "@/assets/tracce/angioini.svg";
import arabi from "@/assets/tracce/arabi.svg";
import bizantini from "@/assets/tracce/bizantini.svg";
import borbone from "@/assets/tracce/borbone.svg";
import brettii from "@/assets/tracce/brettii.svg";
import francesi from "@/assets/tracce/francesi.svg";
import greci from "@/assets/tracce/greci.svg";
import normanni from "@/assets/tracce/normanni.svg";
import origini from "@/assets/tracce/origini.svg";
import romani from "@/assets/tracce/romani.svg";
import spagnoli from "@/assets/tracce/spagnoli.svg";
import svevi from "@/assets/tracce/svevi.svg";
import { periods, type Source } from "@/data/tracce";
import "./tracce.css";

const textures: Record<string, string> = {
  borbone,
  francesi,
  spagnoli,
  angioini,
  svevi,
  normanni,
  arabi,
  bizantini,
  romani,
  brettii,
  greci,
  origini,
};
const atlasHref = (id: string) =>
  "/atlante-territoriale/?luogo=" + encodeURIComponent(id);

function SourceLink({ source }: { source: Source }) {
  return (
    <a href={source.url} target="_blank" rel="noopener noreferrer">
      <span className="sr-only">Fonte: </span>
      {source.label} <ArrowUpRight size={15} aria-hidden="true" />
    </a>
  );
}

export function Tracce() {
  return (
    <div className="tr-page">
      <header>
        <img src={castle} width={562} height={216} alt="" />
        <div>
          <h1>
            Tracce <em>del Lametino</em>
          </h1>
          <p>Più scendi, più torni indietro nel tempo.</p>
          <ul className="tr-key" aria-label="Legenda">
            <li>da vedere</li>
            <li className="tr-heard">da ascoltare</li>
          </ul>
          <nav aria-label="Periodi">
            <ul className="tr-index">
              {periods.map((p) => (
                <li key={p.id}>
                  <a href={"#" + p.id}>{p.name}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      {periods.map((p) => (
        <section key={p.id} id={p.id} aria-labelledby={"tr-" + p.id}>
          <div
            className="tr-core"
            aria-hidden="true"
            style={
              { "--tile": `url("${textures[p.id]}")` } as React.CSSProperties
            }
          >
            <svg viewBox="0 0 240 16" preserveAspectRatio="none">
              <path d="M0 7C22 2 38 12 63 8S104 3 126 8S170 13 192 7S226 4 240 9" />
            </svg>
          </div>
          <div className="tr-layer">
            <h2 id={"tr-" + p.id}>{p.name}</h2>
            <p className="tr-years">{p.years}</p>
            {p.sights.map((s) => (
              <article
                className={s.heard ? "tr-find tr-heard" : "tr-find"}
                key={s.title}
              >
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <p className="tr-links">
                  {s.atlas && (
                    <a href={atlasHref(s.atlas)}>
                      <MapPin size={15} aria-hidden="true" /> Mappa
                      <span className="sr-only">: {s.title}</span>
                    </a>
                  )}
                  {s.sources.map((source) => (
                    <SourceLink key={source.url} source={source} />
                  ))}
                </p>
              </article>
            ))}
            {p.note && <p className="tr-note">{p.note}</p>}
            {p.names && (
              <div className="tr-find tr-heard">
                <h3>Nomi di contrade</h3>
                <ul className="tr-words">
                  {p.names.items.map((n) => (
                    <li key={n.name}>
                      <a href={atlasHref(n.atlas)}>{n.name}</a>
                      <span>{n.meaning}</span>
                    </li>
                  ))}
                </ul>
                <p className="tr-links">
                  <SourceLink source={p.names.source} />
                </p>
              </div>
            )}
            {p.words.length > 0 && (
              <div className="tr-find tr-heard">
                <h3>Parole</h3>
                <ul className="tr-words">
                  {p.words.map((w) => (
                    <li key={w.voce}>
                      <a
                        href={"/vocabolario/?voce=" + encodeURIComponent(w.voce)}
                      >
                        {w.lemma.replace("'", "’")}
                      </a>
                      <span>{w.italian}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      ))}

      <p className="tr-end">
        Raccolta parziale. Le origini di parole e contrade sono proposte di
        repertori locali, da verificare.
      </p>
    </div>
  );
}
