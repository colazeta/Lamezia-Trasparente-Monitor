import { ArrowUpRight, History } from "lucide-react";
import {
  ambiti,
  etichette,
  inizioMandato,
  periodi,
  type VistaMandato,
} from "@/lib/presidi/periodi";
import type { ProvaFattuale } from "@/lib/presidi/fatto";
import { data } from "./Fonte";

const brevi = {
  attuale: "Attuale",
  precedenti: "Precedenti",
  incerti: "Non attribuibili",
  tutti: "Tutti",
};
export function Mandato({
  valore,
  prove,
  scegli,
  continuita,
  ereditati,
}: {
  valore: VistaMandato;
  prove: ProvaFattuale[];
  scegli: (v: VistaMandato) => void;
  continuita?: () => void;
  ereditati?: boolean;
}) {
  const casi = prove.flatMap((p) => p.casi);
  const n = casi.filter(
    (c) => c.tempo?.ambito === "attuale" && c.tempo.precedente,
  ).length;
  return (
    <section className="pm-period" aria-label="Periodo dei controlli">
      <div
        className="pm-choices civic-switch"
        role="group"
        aria-label="Verifiche per amministrazione"
      >
        {([...ambiti, "tutti"] as const).map((v) => {
          const tot =
            v === "tutti"
              ? casi.length
              : casi.filter((c) => c.tempo?.ambito === v).length;
          return (
            <button
              type="button"
              key={v}
              title={
                etichette[v] +
                " · " +
                tot +
                (tot === 1 ? " verifica" : " verifiche")
              }
              aria-pressed={valore === v}
              onClick={() => scegli(v)}
            >
              {brevi[v]} <b>{tot}</b>
            </button>
          );
        })}
      </div>
      <div className="pm-scope">
        <strong>
          {valore === "attuale"
            ? periodi[0].nome + " · dal " + data(inizioMandato)
            : valore === "precedenti"
              ? "Prima del " + data(inizioMandato)
              : valore === "incerti"
                ? "Dati cumulati o senza data certa"
                : "Archivio completo"}
        </strong>
        {valore === "attuale" && !!n && continuita && (
          <button
            type="button"
            className="po-back"
            aria-pressed={!!ereditati}
            onClick={continuita}
          >
            <History />
            {ereditati ? (
              "Mostra tutte le verifiche attuali"
            ) : (
              <span>
                {n}{" "}
                <span className="pf-wide">
                  {n === 1 ? "verifica" : "verifiche"}{" "}
                </span>
                su pratiche ereditate
              </span>
            )}
            {!ereditati && <ArrowUpRight />}
          </button>
        )}
      </div>
    </section>
  );
}
