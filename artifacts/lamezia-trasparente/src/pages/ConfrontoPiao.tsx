import { ChevronDown, CalendarDays, Rows3, ArrowRight } from "lucide-react";
import { confronto, aree, totali, scadenze } from "../lib/piao/confronto";
import { specifiche, type Voce } from "../lib/piao/registro";
import { linkFonte } from "../lib/piao/fonti";

export function ConfrontoPiao({ apri }: { apri: (v: Voce) => void }) {
  return (
    <div className="pi-insights">
      <details className="pi-method">
        <summary>
          <CalendarDays size={18} aria-hidden />
          Scadenze delle misure specifiche
          <ChevronDown size={18} aria-hidden />
        </summary>
        <p>
          Solo termini espliciti dell’allegato 9. I documenti da cercare sono
          suggerimenti di verifica.
        </p>
        {Array.from(new Set(scadenze.map((s) => s.data))).map((data) => (
          <section key={data}>
            <h3>
              <time dateTime={data}>31 dicembre {data.slice(0, 4)}</time>
            </h3>
            {scadenze
              .filter((s) => s.data === data)
              .map((s) => (
                <button
                  type="button"
                  className="pi-step"
                  key={s.id}
                  onClick={() => apri(specifiche.find((v) => v.id === s.id)!)}
                >
                  <span>{s.id}</span>
                  <span>
                    {s.fase}
                    <small>Da cercare · {s.prova}</small>
                  </span>
                  <ArrowRight size={16} aria-hidden />
                </button>
              ))}
          </section>
        ))}
        <a href={linkFonte("a9")} target="_blank" rel="noopener noreferrer">
          Allegato 9 · Misure specifiche (XLSX)
        </a>
      </details>
      <details className="pi-method">
        <summary>
          <Rows3 size={18} aria-hidden />
          Processi e rischi per area
          <ChevronDown size={18} aria-hidden />
        </summary>
        <h2>{totali.comuni} corrispondenze tra i due allegati</h2>
        <p>
          Confronto tra {totali.mappa} schede della mappa e {totali.registro}{" "}
          righe del registro. Uno stesso processo può comparire più volte.
        </p>
        <p>
          Il rischio di corruzione è quello stimato dal Comune per il processo.
          Non misura illeciti o rischio di riciclaggio.
        </p>
        <div className="pi-grid">
          <table>
            <caption>Allegato 6 · Mappa e livelli di rischio</caption>
            <thead>
              <tr>
                <th scope="col">Area</th>
                <th scope="col">Schede</th>
                <th scope="col">Alto</th>
                <th scope="col">Medio</th>
                <th scope="col">Basso</th>
              </tr>
            </thead>
            <tbody>
              {aree.map((r) => (
                <tr key={r.area}>
                  <th scope="row">
                    {r.area} · {r.nome}
                  </th>
                  <td>{r.mappa}</td>
                  <td>{r.alto}</td>
                  <td>{r.medio}</td>
                  <td>{r.basso}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Totale</th>
                <td>{totali.mappa}</td>
                <td>{totali.alto}</td>
                <td>{totali.medio}</td>
                <td>{totali.basso}</td>
              </tr>
            </tfoot>
          </table>
          <div>
            <h3>Come si confrontano le righe?</h3>
            <p>
              Abbiniamo una sola volta le righe con ufficio, area e processo
              uguali, uniformando solo gli spazi.
            </p>
            <p>
              Gli allegati riprendono la mappatura 2025–2027. L’ufficio
              anticorruzione sperimenta il nuovo modello nell’allegato 5.
            </p>
            <table>
              <caption>Aree con righe da verificare</caption>
              <thead>
                <tr>
                  <th scope="col">Area</th>
                  <th scope="col">All. 6</th>
                  <th scope="col">All. 7</th>
                  <th scope="col">Abbinate</th>
                </tr>
              </thead>
              <tbody>
                {aree
                  .filter(
                    (r) => r.mappa !== r.comuni || r.registro !== r.comuni,
                  )
                  .map((r) => (
                    <tr key={r.area}>
                      <th scope="row">
                        {r.area} · {r.nome}
                      </th>
                      <td>{r.mappa}</td>
                      <td>{r.registro}</td>
                      <td>{r.comuni}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <p>
              Restano {totali.mappa - totali.comuni} schede e{" "}
              {totali.registro - totali.comuni} righe da chiarire. Le differenze
              possono dipendere anche dall’estrazione.
            </p>
            {confronto.residui.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <div className="pi-links">
              <a
                href={confronto.mappa}
                target="_blank"
                rel="noopener noreferrer"
              >
                Allegato 6 · Mappa dei processi (XLSX)
              </a>
              <a
                href={confronto.registro}
                target="_blank"
                rel="noopener noreferrer"
              >
                Allegato 7 · Registro dei rischi (XLSX)
              </a>
              <button
                onClick={() => apri(specifiche.find((v) => v.id === "MS3")!)}
              >
                MS3 · La nuova mappatura <ArrowRight size={16} aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </details>
    </div>
  );
}
