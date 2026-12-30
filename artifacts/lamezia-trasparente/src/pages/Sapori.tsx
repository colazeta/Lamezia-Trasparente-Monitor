import { SectionCover } from "@/components/layout/SectionCover";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { feasts, products, type Product } from "@/data/sapori";
import "./sapori.css";

const drawings: Record<Product["id"], React.ReactNode> = {
  olio: (
    <>
      <path className="sp-line" d="M10 14C28 8 46 10 62 20M34 11C35 17 35 20 34 25" />
      <path className="sp-olive" d="M44 12C50 2 60 2 66 6C63 15 54 18 44 12Z" />
      <ellipse className="sp-olive" cx="34" cy="44" rx="14" ry="19" />
    </>
  ),
  vino: (
    <>
      <path className="sp-line" d="M36 20C36 13 38 9 43 6" />
      {[
        [22, 26],
        [36, 26],
        [50, 26],
        [29, 38],
        [43, 38],
        [36, 50],
      ].map(([x, y]) => (
        <circle className="sp-grape" key={x + "-" + y} cx={x} cy={y} r="7" />
      ))}
    </>
  ),
  clementine: (
    <>
      <circle className="sp-citrus" cx="35" cy="42" r="21" />
      <path className="sp-olive" d="M35 21C38 10 50 6 61 10C56 20 46 24 35 21Z" />
    </>
  ),
};

export function Sapori() {
  return (
    <div className="sp-page">
      <SectionCover section="tradizioni" title="Sapori" accent="del Lametino" />

      <section aria-labelledby="sp-prodotti">
        <h2 id="sp-prodotti">Prodotti</h2>
        <ul>
          {products.map((p) => (
            <li key={p.id} id={"prodotto-" + p.id}>
              <a href={p.url} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 70 70" aria-hidden="true">
                  {drawings[p.id]}
                </svg>
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.text}</p>
                  <small>
                    {p.source} <ArrowUpRight size={15} aria-hidden="true" />
                  </small>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {feasts.map((feast, i) => (
        <section key={feast.id} id={"festa-" + feast.id} aria-labelledby={"sp-festa-" + i}>
          <h2 id={"sp-festa-" + i}>{feast.title}</h2>
          <ul>
            {feast.dishes.map((d) => (
              <li key={d.voce}>
                <a href={"/vocabolario/?voce=" + encodeURIComponent(d.voce)}>
                  <div>
                    <h3>{d.name}</h3>
                    <p>{d.text}</p>
                  </div>
                  <ChevronRight size={20} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="sapori-nota">Raccolta parziale, senza fini commerciali.</p>
    </div>
  );
}
