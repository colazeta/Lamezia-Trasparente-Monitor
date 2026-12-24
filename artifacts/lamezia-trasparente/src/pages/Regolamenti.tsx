import { Link } from "wouter";

import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { dataEstesa, elencoNorme, nomeAtto } from "@/data/norme";
import "./regolamenti.css";

export function Regolamenti() {
  return (
    <CivicDirectory
      section="Regolamenti"
      title="Regolamenti"
      description="Com’erano le regole del Comune, come sono cambiate e con quale atto."
      related={{ href: "/delibere", label: "Delibere" }}
    >
      <ul className="norma-elenco">
        {elencoNorme().map(({ id, titolo, testi, primo, ultimo }) => (
          <li key={id} className="row-target">
            <Link className="row-open" href={`/regolamenti/${id}`}>
              {titolo}
            </Link>
            <p>
              {testi} testi dal {primo.data.slice(0, 4)}. Ultima modifica:{" "}
              {nomeAtto(ultimo)}, {dataEstesa(ultimo.data)}.
            </p>
          </li>
        ))}
      </ul>
    </CivicDirectory>
  );
}
