import { useState } from "react";
import {
  ArrowDownToLine,
  ChevronRight,
  ExternalLink,
  Search,
} from "lucide-react";
import { andamento, type Edizione } from "@/lib/presidi/tipi";
import { normalizza } from "@/lib/presidi/quadro";
import { lettura } from "@/lib/presidi/osservatorio";
import { data, Fonte } from "./Fonte";
import type { Salva } from "./Lettura";
import { withPublicBasePath } from "@/lib/publicBasePath";

export function Metodo({ d }: { d: Edizione }) {
  const giudizi = d.attuali.filter(
    (v) => v.conformita === "conforme" || v.conformita === "non conforme",
  );
  return (
    <section className="po-method">
      <h2>Come leggere i risultati</h2>
      <p>
        Le {d.schede.length} schede adattano il repertorio v{d.versione} del
        manuale{" "}
        <i>
          La responsabilità degli enti locali nel contrasto alla criminalità
          organizzata
        </i>
        , §§ 9–10. La norma va verificata alla data di ogni fatto.
      </p>
      <h3>Quale amministrazione</h3>
      <p>
        Conta la data del passaggio osservato. Per un appalto separiamo avvio,
        modifiche, certificazione e liquidazione. Gli antecedenti restano
        collegati. La collocazione nel tempo non attribuisce responsabilità
        personali.
      </p>
      <p>
        I giorni di passaggio, le somme cumulative senza data delle operazioni e
        le attività prive di data certa restano fuori dai due conteggi. Le date
        di consultazione e registrazione del CUP non provano l’esecuzione. Le
        rubriche fotografano il portale nel suo insieme.
      </p>
      <details>
        <summary>Mandati e fonti</summary>
        {d.mandati.periodi.map((p) => (
          <p key={p.dal}>
            {data(p.dal)} · {p.nome} ·{" "}
            <Fonte url={d.mandati.fonti[p.fonte].url}>
              {d.mandati.fonti[p.fonte].titolo}
            </Fonte>
          </p>
        ))}
      </details>
      <h3>Che cosa provano gli atti</h3>
      <p>
        <b>Riscontrato</b> · Le fonti documentano il passaggio indicato nella
        domanda. Una liquidazione, per esempio, non prova un pagamento.
      </p>
      <p>
        <b>Da chiarire</b> · Date, codici o passaggi da riconciliare. Sono
        possibili spiegazioni amministrative.
      </p>
      <p>
        <b>Dati insufficienti</b> · Le fonti esaminate non permettono di
        rispondere. Il fatto può essere avvenuto.
      </p>
      <p>
        Il quadro conta ogni scheda una volta. «Casi esaminati» richiede almeno
        un passaggio riscontrato o da chiarire. «Fonti senza esempi» comprende
        regole, dichiarazioni, atti e indicatori senza quel riscontro. Seguono
        lacune pubbliche e verifiche interne.
      </p>
      <p>
        La vista Casi conta gli abbinamenti tra controllo e unità. Ogni domanda
        ha un proprio campione. Uno stesso CIG può essere osservato in più fasi.
        I controlli si ricalcolano sugli archivi disponibili. La lettura dei
        singoli documenti richiede verifica redazionale.
      </p>
      <h3>Inadempimenti accertati</h3>
      <p>
        {giudizi.length
          ? riepilogoGiudizi(giudizi)
          : "Dato non disponibile. Nessun requisito è ancora classificato come conforme o non conforme con doppia lettura."}{" "}
        Un rilievo di un’autorità riguarda i soli atti esaminati. Il giudizio su
        un singolo obbligo presuppone competenza, eccezioni, regola applicabile,
        termine maturato e riscontro documentale. Per un esito negativo occorre
        un accertamento esplicito.
      </p>
      <p>
        La maturità organizzativa va da 0 (assenza accertata) a 4 (riesame),
        passando per disegno, attuazione e calibrazione. I livelli restano
        distinti. Nessun indicatore dimostra da solo infiltrazioni o
        responsabilità individuali.
      </p>
      <h3>Come si aggiorna</h3>
      <p>
        I conteggi delle rubriche sono rilevati periodicamente. Le elaborazioni
        usano la versione disponibile dei singoli archivi. I documenti sono
        esaminati separatamente. La data di edizione non aggiorna quella degli
        atti. Il salvataggio delle schede resta nel browser.
      </p>
      <p>
        Edizione del {data(d.generata)}. Dati ANAC rielaborati su licenza{" "}
        <Fonte url="https://creativecommons.org/licenses/by-sa/4.0/">
          CC BY-SA 4.0
        </Fonte>
        . <Fonte url="/metodologia">Metodo del progetto</Fonte>
      </p>
      <a
        className="po-action"
        href={withPublicBasePath("/data/presidi.json")}
        download="lamezia-presidi.json"
      >
        <ArrowDownToLine />
        Dati e fonti in JSON
      </a>
    </section>
  );
}
function riepilogoGiudizi(v: Edizione["attuali"]) {
  return (
    "Esiti negativi nel campione valutato con doppia lettura · " +
    v.filter((s) => s.conformita === "non conforme").length +
    " su " +
    v.length +
    " requisiti per unità e periodo."
  );
}

export function Fonti({ d, apri }: { d: Edizione; apri: Salva }) {
  const [giorno, cambia] = useState("");
  const [filtro, imposta] = useState("");
  const [cerca, scrivi] = useState("");
  const { periodi } = d.cronologia;
  const attuale = periodi.find((p) => p.data === giorno) ?? periodi[0];
  const l = lettura(d);
  const rubriche = d.serie.fonti.map((f) => ({
    ...f,
    ...andamento(d.serie, f.id),
  }));
  const titolo = (id: string) => d.schede.find((s) => s.id === id)?.titolo;
  const testi = [...d.documenti]
    .sort((a, b) => b.data.localeCompare(a.data))
    .filter((f) =>
      normalizza([f.scheda, f.titolo, f.fatto, f.data].join(" ")).includes(
        normalizza(cerca),
      ),
    );
  const dettaglio = (id: string) => (
    <button type="button" className="po-ref" key={id} onClick={() => apri(id)}>
      {id}
      <ChevronRight size={14} />
    </button>
  );
  const selezione = rubriche.filter((f) => {
    const totale = f.tentativo?.data === l.data ? f.tentativo.totale : null;
    if (filtro === "nonlette") return totale == null;
    if (filtro === "vuote") return totale === 0;
    if (filtro === "piene") return totale != null && totale > 0;
    if (filtro === "variate")
      return totale != null && f.delta !== null && f.delta !== 0;
    return true;
  });
  return (
    <div className="po-sources">
      <div className="po-heading">
        <h2>Come cambiano i riscontri</h2>
        {periodi.length > 1 && (
          <select
            className="po-select"
            aria-label="Edizione da confrontare"
            value={attuale.data}
            onChange={(e) => cambia(e.target.value)}
          >
            {periodi.map((g) => (
              <option key={g.data} value={g.data}>
                {data(g.data)}
              </option>
            ))}
          </select>
        )}
      </div>
      {attuale && (
        <section className="po-edition">
          <div className="po-stats">
            {[
              [attuale.conRiscontri, "Schede con atti o misure"],
              [attuale.documenti, "Fonti distinte per scheda"],
              [attuale.misure, "Letture quantitative"],
            ].map(([n, t]) => (
              <div key={t}>
                <strong>{n}</strong>
                {t}
              </div>
            ))}
          </div>
          <p>Più pagine dello stesso documento contano una volta per scheda.</p>
          {attuale.precedente ? (
            <>
              <h3>
                Dal {data(attuale.precedente)} al {data(attuale.data)}
              </h3>
              {!attuale.variazioni.length && (
                <p>
                  Le fonti e le misure confrontabili sono rimaste invariate.
                </p>
              )}
              {attuale.variazioni.map((v) => (
                <div key={v.scheda} className="po-change">
                  {dettaglio(v.scheda)}
                  <b>{titolo(v.scheda)}</b>
                  <p>
                    {[
                      v.casiEntrati && "Nuovi casi " + v.casiEntrati,
                      v.casiUsciti && "Usciti dal campione " + v.casiUsciti,
                      v.casiAggiornati && "Casi aggiornati " + v.casiAggiornati,
                      v.casiConNuovoRiscontro &&
                        "Di cui con nuovo riscontro " + v.casiConNuovoRiscontro,
                      v.documentiAggiunti &&
                        "Riferimenti aggiunti " + v.documentiAggiunti,
                      v.documentiRimossi &&
                        "Riferimenti rimossi " + v.documentiRimossi,
                      v.misureAggiunte && "Nuove letture " + v.misureAggiunte,
                      v.misureRimosse && "Letture uscite " + v.misureRimosse,
                      v.misureVariate && "Valori cambiati " + v.misureVariate,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              ))}
              <p>
                Una variazione di periodo, perimetro o denominatore apre una
                nuova lettura. I casi già presenti sono confrontati a parità di
                regola e perimetro.
              </p>
            </>
          ) : (
            <p>
              <b>Prima osservazione · {data(attuale.data)}.</b> Il confronto
              sarà disponibile dalla seconda rilevazione. Una stessa fonte può
              riguardare più schede.
            </p>
          )}
        </section>
      )}
      <div className="po-heading">
        <div>
          <h2>Amministrazione trasparente</h2>
          <p>
            {l.data && data(l.data)} · {l.valide} rubriche lette su{" "}
            {rubriche.length}
          </p>
        </div>
        <select
          className="po-select"
          value={filtro}
          onChange={(e) => imposta(e.target.value)}
          aria-label="Filtra le rubriche"
        >
          <option value="">Tutte le rubriche</option>
          <option value="variate">Con variazioni</option>
          <option value="piene">Con voci ({l.conVoci})</option>
          <option value="vuote">Griglia vuota ({l.vuote})</option>
          <option value="nonlette">Lettura mancante ({l.assenti})</option>
        </select>
      </div>
      <p className="po-note">
        Tutti i mandati · una griglia vuota può contenere rinvii o allegati.
      </p>
      <div className="po-table">
        <div className="po-gridline po-label" aria-hidden>
          <span>Rubrica</span>
          <span>Ultima lettura</span>
          <span>Variazione</span>
          <span>Schede collegate</span>
        </div>
        {selezione.map((f) => {
          const letta =
            f.tentativo?.data === l.data && f.tentativo?.totale != null;
          return (
            <div className="po-gridline" key={f.id}>
              <div>
                <a href={f.url} target="_blank" rel="noopener noreferrer">
                  {f.titolo} <ExternalLink size={13} />
                </a>
                {f.letture.length > 1 && (
                  <details>
                    <summary>Serie storica</summary>
                    {f.letture.map((m) => (
                      <div key={m.data}>
                        {data(m.data)} · {m.totale ?? "Lettura mancante"}
                      </div>
                    ))}
                  </details>
                )}
              </div>
              <span>
                {letta ? f.tentativo.totale + " in elenco" : "Lettura mancante"}
              </span>
              <span>
                {letta && f.delta !== null
                  ? (f.delta > 0 ? "+" : "") +
                    f.delta +
                    " dal " +
                    data(f.precedente.data)
                  : letta
                    ? "Prima lettura"
                    : "Nessun confronto"}
              </span>
              <div>{f.schede.map(dettaglio)}</div>
            </div>
          );
        })}
        {!selezione.length && (
          <p role="status">
            Nessuna rubrica corrisponde al filtro selezionato.
          </p>
        )}
      </div>
      <div className="po-heading">
        <div>
          <h2>Atti e documenti</h2>
          <p>
            Riferimenti del periodo · {testi.length} su {d.documenti.length}
          </p>
        </div>
        <label className="po-find">
          <Search />
          <input
            aria-label="Cerca negli atti"
            value={cerca}
            placeholder="Cerca per atto, data o scheda"
            onChange={(e) => scrivi(e.target.value)}
          />
        </label>
      </div>
      {testi.map((f) => (
        <div className="po-doc" key={f.scheda + f.url + f.titolo}>
          <span>{f.data ? data(f.data) : "Senza data"}</span>
          <div>
            <Fonte url={f.copia ?? f.url}>{f.titolo}</Fonte>
            <small className="pm-then">
              {f.gestione}
              {f.dataFatto !== f.data ? " · atto del " + data(f.dataFatto) : ""}
            </small>
            <details>
              <summary>Riscontro e limiti</summary>
              <p>{f.fatto}</p>
              <p>{f.limite}</p>
            </details>
          </div>
          {dettaglio(f.scheda)}
        </div>
      ))}
      {!testi.length && <p role="status">Nessun riferimento trovato.</p>}
    </div>
  );
}
