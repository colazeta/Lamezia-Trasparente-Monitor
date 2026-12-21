import { useState } from "react";
import manual from "@/data/manuale.json";

const { chapters, sources } = manual;
const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f’']/g, "").toLowerCase();
const number = (i: number) => String(i + 1).padStart(2, "0");

export function Manuale() {
  const [query, setQuery] = useState("");
  const q = normalize(query.trim());
  const results = chapters.map((chapter, i) => ({
    ...chapter, i,
    sections: chapter.sections.map((s, j) => ({ ...s, j })).filter(s =>
      normalize([chapter.title, chapter.lead, s.title, s.text,
        ...s.examples.flatMap(e => [e.form, e.it, e.note, sources[e.ref as keyof typeof sources].area])
      ].join(" ")).includes(q)
    )
  })).filter(c => c.sections.length);

  return (
    <div className="gm-layout">
      <nav aria-label="Indice del manuale" id="indice">
        <h2 className="gl-label">Indice del manuale</h2>
        <input type="search" aria-label="Cerca nel manuale" placeholder="Cerca una forma o una regola" value={query} onChange={e => setQuery(e.target.value)} />
        {query && <button onClick={() => setQuery("")}>Mostra tutto</button>}
        <ol>
          {results.map(c => <li key={c.id}><a href={"#cap-" + c.id}><span>{number(c.i)}</span>{c.title}</a></li>)}
        </ol>
        <button onClick={() => window.print()}>{q ? "Stampa la selezione" : "Stampa il manuale"}</button>
      </nav>
      <div>
        <p className="gm-intro">Le forme di Nicastro e Sambiase sono presentate con la grafia delle fonti. Le tabelle raccolgono gli usi documentati. Per Sant’Eufemia mancano ancora esempi verificati in questa edizione.</p>
        {q && <p role="status">{results.length ? "Capitoli trovati · " + results.length : "Nessuna corrispondenza. Prova una parola più breve."}</p>}
        {results.map(c => (
          <article key={c.id} id={"cap-" + c.id} tabIndex={-1}>
            <span className="gl-label">Capitolo {number(c.i)}</span>
            <h2>{c.title}</h2>
            <p className="gm-lead">{c.lead}</p>
            {c.sections.map(s => (
              <section key={s.title}>
                <h3><span>{c.i + 1}.{s.j + 1}</span> {s.title}</h3>
                <p>{s.text}</p>
                <table aria-label={s.title}>
                  <thead><tr><th scope="col">Forma</th><th scope="col">Italiano</th><th scope="col">Analisi e fonte</th></tr></thead>
                  <tbody>{s.examples.map(e => {
                    const source = sources[e.ref as keyof typeof sources];
                    return <tr key={e.form}>
                      <th scope="row"><i>{e.form}</i></th><td>{e.it}</td>
                      <td>{e.note}<br /><a href={"#fonte-" + e.ref} title={source.credit}>{source.area} · {e.ref}</a></td>
                    </tr>;
                  })}</tbody>
                </table>
              </section>
            ))}
            <footer><a href="#indice">↑ Indice</a><a href={"/grammatica/?lezione=" + c.id}>Esercizio sul capitolo →</a></footer>
          </article>
        ))}
        <section className="gm-biblio">
          <h2>Fonti e riferimenti</h2>
          <p>Le traduzioni e le analisi sono redazionali. Le sigle F e G rinviano rispettivamente alle pagine 14 e 15 della raccolta di Luisa De Fazio, trascritte nel Vocabolario. Il numero indica la posizione del detto nella pagina.</p>
          {Object.entries(sources).map(([id, s]) => <p key={id} id={"fonte-" + id}><b>{id}</b> · <a href={s.url}>{s.credit}</a></p>)}
          <a href="#indice">↑ Indice</a>
        </section>
      </div>
    </div>
  );
}
