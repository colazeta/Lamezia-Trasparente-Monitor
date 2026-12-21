import { useState } from "react";
import manual from "@/data/manuale.json";

const { chapters, sources } = manual;
const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f’']/g, "").toLowerCase();
const number = (i: number) => String(i + 1).padStart(2, "0");

const forms = new Map<string, Set<string>>();
chapters.forEach((c, i) => c.sections.forEach((s, j) => {
  for (const example of s.examples) {
    for (const word of example.form.toLowerCase().split(/\s+/)) {
      if (!forms.has(word)) forms.set(word, new Set());
      forms.get(word)?.add((i + 1) + "." + (j + 1));
    }
  }
}));
const entries = [...forms.entries()].sort(([a], [b]) => normalize(a).localeCompare(normalize(b), "it"));
const anchor = (key: string) => "par-" + key.replace(".", "-");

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
          {results.map(c => <li key={c.id}>{chapters[c.i - 1]?.part !== c.part && <strong>{c.part}</strong>}<a href={"#cap-" + c.id}><span>{number(c.i)}</span>{c.title}</a></li>)}
        </ol>
        {!q && <><a href="#forme">Indice analitico delle forme</a><a href="#glossario">Glossario grammaticale</a></>}
        <a href="#bibliografia">Fonti e riferimenti</a>
        <button onClick={() => window.print()}>{q ? "Stampa la selezione" : "Stampa il manuale"}</button>
      </nav>
      <div>
        {!q && <div className="gm-preface">
          <h2>Come consultare il manuale</h2>
          <p>Per cercare una parola parti dall’<a href="#forme">indice delle forme</a>. Per capire una costruzione segui i rimandi ai paragrafi. Ad esempio, <i>si</i> può valere «sei», introdurre una condizione o accompagnare un verbo. Confronta i tre usi al <a href="#par-4-3">§ 4.3</a>.</p>
        </div>}
        <p className="gm-intro">Le forme di Nicastro e Sambiase sono presentate con la grafia delle fonti. Le tabelle raccolgono gli usi documentati. Per Sant’Eufemia mancano ancora esempi verificati in questa edizione.</p>
        {q && <p role="status">{results.length ? "Capitoli trovati · " + results.length : "Nessuna corrispondenza. Prova una parola più breve."}</p>}
        {results.map(c => (
          <article key={c.id} id={"cap-" + c.id} tabIndex={-1}>
            <span className="gl-label">Parte {c.part} · Cap. {number(c.i)}</span>
            <h2>{c.title}</h2>
            <p className="gm-outline">{c.summary}</p>
            <p className="gm-lead">{c.lead}</p>
            {c.sections.map(s => (
              <section key={s.title} id={anchor((c.i + 1) + "." + (s.j + 1))}>
                <h3><span><a href={"#" + anchor((c.i + 1) + "." + (s.j + 1))}>§ {c.i + 1}.{s.j + 1}</a></span> {s.title}</h3>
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
        {!q && <>
          <section className="gm-biblio" id="forme">
            <h2>Indice analitico delle forme</h2>
            <p>Le parole sono ordinate secondo la grafia delle tabelle. I numeri rimandano ai paragrafi. Le forme con apostrofo conservano il segno originale.</p>
            <ul className="gm-terms">{entries.map(([form, refs]) =>
              <li key={form}><i>{form}</i> {[...refs].map(ref => <a key={ref} href={"#" + anchor(ref)}>§ {ref} </a>)}</li>
            )}</ul>
            <a href="#indice">↑ Indice</a>
          </section>
          <section className="gm-biblio" id="glossario">
            <h2>Glossario grammaticale</h2>
            {manual.glossary.map(([word, definition, ref]) =>
              <p key={word}><b>{word}</b> · {definition} <a href={"#" + anchor(ref)}>§ {ref}</a></p>
            )}
          </section>
        </>}
        <section className="gm-biblio" id="bibliografia">
          <h2>Fonti e riferimenti</h2>
          <p>Le traduzioni e le analisi sono redazionali. Le sigle F e G rinviano rispettivamente alle pagine 14 e 15 della raccolta di Luisa De Fazio, trascritte nel Vocabolario. Il numero indica la posizione del detto nella pagina.</p>
          {Object.entries(sources).map(([id, s]) => <p key={id} id={"fonte-" + id}><b>{id}</b> · <a href={s.url}>{s.credit}</a></p>)}
          <a href="#indice">↑ Indice</a>
        </section>
      </div>
    </div>
  );
}
