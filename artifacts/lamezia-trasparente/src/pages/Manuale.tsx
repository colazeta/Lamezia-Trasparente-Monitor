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

const topics = chapters.flatMap((c, i) => c.sections.map((s, j) => ({
  ...s, ref: (i + 1) + "." + (j + 1),
})));
const examples = topics.flatMap(t => t.examples);
const terms = manual.glossary.map(([word, definition, ref]) => ({ word, definition, ref }));
const termsFor = (id: string) => terms.filter(term => term.ref === id);
const workshopText = (unit: typeof chapters[number]["workshop"]) =>
  unit ? normalize([unit.title, unit.analysis, unit.question, unit.answer, ...unit.forms].join(" ")) : "";
function Reference({ id }: { id: string }) {
  return <a href={"#" + anchor(id)}>§ {id} · {topics.find(t => t.ref === id)?.title}</a>;
}

function Workshop({ unit, filtered }: { filtered: boolean; unit: typeof chapters[number]["workshop"] }) {
  if (!unit) return null;
  return <section className="gm-work">
    <span className="gl-label">Analisi svolta</span>
    <h3>{unit.title}</h3>
    <dl>{unit.forms.map(form => {
      const e = examples.find(item => item.form === form);
      return e && <div key={form}>
        <dt>{e.form}</dt>
        <dd>{e.it} <a href={"#fonte-" + e.ref}>{sources[e.ref as keyof typeof sources].area} · {e.ref}</a></dd>
      </div>;
    })}</dl>
    <p>{unit.analysis}</p>
    <div className="gm-try">
      <h4>Prova tu</h4>
      <p>{unit.question}</p>
      <details>
        <summary>Soluzione commentata</summary>
        <p>{unit.answer}</p>
      </details>
      <div className="gm-print-key">{unit.answer}</div>
      {!filtered && <><div>Ripassa il <Reference id={unit.review} /></div>
      <div>Vedi anche il <Reference id={unit.related} /></div></>}
    </div>
  </section>;
}

export function Manuale() {
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const q = normalize(query.trim());
  const results = chapters.map((chapter, i) => ({
    ...chapter, i, showWorkshop: !q || workshopText(chapter.workshop).includes(q),
    sections: chapter.sections.map((s, j) => ({ ...s, j })).filter(s =>
      normalize([chapter.title, chapter.lead, chapter.summary, s.title, s.text,
        ...termsFor((i + 1) + "." + (s.j + 1)).flatMap(t => [t.word, t.definition]),
        ...s.examples.flatMap(e => [e.form, e.it, e.note, sources[e.ref as keyof typeof sources].area])
      ].join(" ")).includes(q)
    )
  })).filter(c => c.sections.length || c.showWorkshop);

  return (
    <div className="gm-layout">
      <nav aria-label="Indice del manuale" id="indice">
        <h2 className="gl-label">Indice del manuale</h2>
        <input type="search" aria-label="Cerca nel manuale" placeholder="Cerca una forma o una regola" value={query} onChange={e => setQuery(e.target.value)} />
        {query && <button onClick={() => setQuery("")}>Mostra tutto</button>}
        <button className="gm-toggle" hidden={!!q} aria-expanded={expanded} aria-controls="gm-chapters" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Chiudi indice" : "Sfoglia i capitoli"}
        </button>
        <div id="gm-chapters" className={expanded || q ? "" : "gm-folded"}>
        <ol>
          {results.map((c, index) => <li key={c.id}>{results[index - 1]?.part !== c.part && <strong>{c.part}</strong>}<a href={"#cap-" + c.id}><span>{number(c.i)}</span>{c.title}</a>
            {c.sections.length > 0 && <details><summary>Paragrafi del capitolo {c.i + 1}</summary>
              {c.sections.map(s => <Reference key={s.j} id={(c.i + 1) + "." + (s.j + 1)} />)}
            </details>}</li>)}
        </ol>
        {!q && <><a href="#dubbi">Dubbi frequenti</a><a href="#forme">Indice analitico delle forme</a><a href="#glossario">Glossario grammaticale</a></>}
        <a href="#bibliografia">Fonti e riferimenti</a>
        <button onClick={() => window.print()}>{q ? "Stampa la selezione" : "Stampa il manuale"}</button>
        </div>
      </nav>
      <div>
        {!q && <div className="gm-preface">
          <h2 id="dubbi">Dubbi frequenti</h2>
          <ol className="gm-questions">{chapters.map((c, i) =>
            c.workshop && <li key={c.id}><a href={"#analisi-" + c.id}>{c.workshop.title}</a> <span>Cap. {number(i)}</span></li>
          )}</ol>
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
                <table role="table" aria-label={s.title}>
                  <thead role="rowgroup"><tr role="row">
                    <th role="columnheader" scope="col">Forma</th>
                    <th role="columnheader" scope="col">Italiano</th>
                    <th role="columnheader" scope="col">Analisi e fonte</th>
                  </tr></thead>
                  <tbody role="rowgroup">{s.examples.map(e => {
                    const source = sources[e.ref as keyof typeof sources];
                    return <tr role="row" key={e.form}>
                      <th role="rowheader" scope="row"><i>{e.form}</i></th><td role="cell">{e.it}</td>
                      <td role="cell" className="gm-note">{e.note}<br /><a href={"#fonte-" + e.ref} title={source.credit}>{source.area} · {e.ref}</a></td>
                    </tr>;
                  })}</tbody>
                </table>
                {termsFor((c.i + 1) + "." + (s.j + 1)).map(t =>
                  <details key={t.word} className="gm-definition" open={!!q && normalize(t.word + " " + t.definition).includes(q)}>
                    <summary>{t.word}</summary><p>{t.definition}</p>
                  </details>
                )}
              </section>
            ))}
            {c.showWorkshop &&
              <div id={"analisi-" + c.id}><Workshop unit={c.workshop} filtered={!!q} /></div>}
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
