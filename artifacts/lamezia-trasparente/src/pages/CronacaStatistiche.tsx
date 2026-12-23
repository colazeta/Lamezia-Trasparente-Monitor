import { SerieEpisodi, CoperturaArchivi } from "./CronacaSerie";
import { annoDelFatto, distribuzione, numeroArticoli, type Episodio } from "@/lib/cronaca";

function Barre({ titolo, righe, totale }: {
  titolo: string;
  righe: [string, number][];
  totale: number;
}) {
  return (
    <div>
      <h3>{titolo}</h3>
      <ul className="cr-bars">
        {righe.map(([nome, n]) => (
          <li key={nome}>
            <span>{nome}</span><b>{n}</b>
            <div aria-hidden="true"><i style={{ width: (100 * n) / totale + "%" }} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Statistiche({ items, fino, filtro }: { items: Episodio[]; fino: string; filtro: string }) {
  const fonti = new Set(items.flatMap(e => e.sources.map(s => s.testata)));
  const locali = items.filter(e => e.luogo.livello !== "Comune").length;
  const anni = distribuzione(items, e => [annoDelFatto(e)]).sort(([a], [b]) => a.localeCompare(b));
  return (
    <section className="cr-panel" aria-label="Statistiche della selezione">
      <h2>Statistiche della selezione</h2>
      <dl className="cr-totals">
        <div><dt>Episodi</dt><dd>{items.length}</dd></div>
        <div><dt>Articoli distinti</dt><dd>{numeroArticoli(items)}</dd></div>
        <div><dt>Testate citate</dt><dd>{fonti.size}</dd></div>
        <div><dt>Zona o strada nota</dt><dd>{locali} / {items.length}</dd></div>
      </dl>
      {items.length > 0 && (
        <>
          <p>Data del fatto o del riscontro · periodo in corso parziale.
            {" "}Le lacune indicano periodi senza schede.</p>
          <SerieEpisodi items={items} fino={fino} filtro={filtro} />
          <details>
            <summary>Distribuzione per anno, luogo e tipologia</summary>
          <div className="cr-charts">
            <div>
              <Barre titolo="Anno del fatto" righe={anni} totale={items.length} />
              <Barre titolo="Precisione del luogo" righe={distribuzione(items, e => [e.luogo.livello])} totale={items.length} />
              <Barre titolo="Sviluppi riferiti dalla stampa" righe={distribuzione(items, e => [e.fase?.nome ?? "Nessuno raccolto"])} totale={items.length} />
            </div>
            <Barre titolo="Famiglie" righe={distribuzione(items, e => e.tipi.map(t => t.famiglia))} totale={items.length} />
            <Barre titolo="Tipologie" righe={distribuzione(items, e => e.tipi.map(t => t.tipologia))} totale={items.length} />
          </div>
          <p>Ogni barra mostra la quota sul totale selezionato. Un episodio può avere più tipologie o famiglie.
            Nella stessa voce conta una sola volta. Le testate possono riprendere lo stesso comunicato.</p>
          </details>
        </>
      )}
      <CoperturaArchivi />
    </section>
  );
}
