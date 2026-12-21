import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  FileText,
  Search,
  X,
} from "lucide-react";
import {
  cerca,
  dimensioni,
  generali,
  sezioni,
  specifiche,
  voci,
  type Sezione,
  type Voce,
} from "../lib/piao/registro";
import {
  consultazione,
  edizioni,
  fonti,
  linkFonte,
  type Documento,
  type Rimando,
} from "../lib/piao/fonti";
import "./piao.css";

const inEvidenza = specifiche.find((v) => v.id === "MS10")!;
const gruppi = { AML: dimensioni, MS: specifiche, MG: generali };
const descrizione = {
  AML: "Sette domande per distinguere i compiti descritti dalle verifiche ancora aperte.",
  MS: "Le dodici misure dell’allegato 9, nello stesso ordine della tabella comunale.",
  MG: "Le famiglie dell’allegato 8 e il programma di trasparenza, con una selezione di indicatori.",
};
const legenda = [
  ["Descritto", "descritti"],
  ["Programmato", "programmato"],
  ["Da verificare", "da verificare"],
] as const;
function fonte(r: Rimando) {
  const f = fonti[r.documento];
  return {
    testo: f.titolo + " · " + r.punto + (f.pagine ? "" : " (XLSX)"),
    url: linkFonte(r.documento, r.pagina),
  };
}
function scarica() {
  const dati = {
    ente: "Comune di Lamezia Terme",
    periodo: "2026–2028",
    consultazione,
    nota: "Analisi civica. Domande AML e misure si sovrappongono. Gli obiettivi non attestano l’attuazione. I numeri di pagina si riferiscono ai file PDF.",
    edizioni,
    fonti,
    voci: voci.map((v) => ({
      ...v,
      rimandi: v.rimandi.map((r) => ({ ...r, ...fonte(r) })),
    })),
  };
  const href = URL.createObjectURL(
    new Blob([JSON.stringify(dati, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = href;
  a.download = "piao-lamezia-2026-2028.json";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(href), 1000);
}
function Riferimento({ r }: { r: Rimando }) {
  const { testo, url } = fonte(r);
  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {testo}
      <ArrowUpRight size={15} aria-hidden />
    </a>
  );
}

function Scheda({ voce: v }: { voce: Voce }) {
  return (
    <div className="pi-body" id={"testo-" + v.id}>
      <div>
        <p>{v.lettura}</p>
        {v.storico && (
          <p className="pi-storia">
            <strong>Nei piani precedenti</strong> {v.storico}
          </p>
        )}
        {(v.chi || v.tempi || v.indicatore) && (
          <dl>
            {v.chi && (
              <>
                <dt>Responsabilità</dt>
                <dd>{v.chi}</dd>
              </>
            )}
            {v.tempi && (
              <>
                <dt>Quando</dt>
                <dd>{v.tempi}</dd>
              </>
            )}
            {v.indicatore && (
              <>
                <dt>Indicatore</dt>
                <dd>{v.indicatore}</dd>
              </>
            )}
          </dl>
        )}
        <div className="pi-check">
          <h3>Cosa verificare</h3>
          <p>{v.verifica}</p>
        </div>
      </div>
      <div className="pi-links">
        <h3>Nel piano</h3>
        {v.rimandi.map((r) => (
          <Riferimento r={r} key={r.documento + r.punto} />
        ))}
        {v.presidi.length > 0 && (
          <>
            <h3>Presìdi comunali</h3>
            <div className="pi-related">
              {v.presidi.map((c) => (
                <Link
                  key={c}
                  href={"/presidi?scheda=" + c}
                  aria-label={"Apri il presidio " + c}
                >
                  {c} <ArrowRight size={14} aria-hidden />
                </Link>
              ))}
            </div>
          </>
        )}
        {v.presidi.some((c) => c.startsWith("APP-")) && (
          <Link href="/contratti">
            Esplora i contratti <ArrowRight size={14} aria-hidden />
          </Link>
        )}
      </div>
    </div>
  );
}

function Metodo() {
  return (
    <details className="pi-method" id="piao-fonti">
      <summary>
        <FileText size={19} aria-hidden /> Fonti e metodo{" "}
        <ChevronDown size={18} aria-hidden />
      </summary>
      <div className="pi-prose">
        <h2>Quale versione stai leggendo?</h2>
        <p>
          La Giunta ha approvato il Piano integrato di attività e organizzazione
          con delibera n. 241 del 30 settembre 2026. La delibera n. 301 del 4
          dicembre modifica la sottosezione 3.3 sul fabbisogno di personale. Per
          la prevenzione usiamo il testo aggiornato e gli allegati della prima
          pubblicazione. Le pagine indicano la posizione nel PDF, che può
          differire dalla numerazione stampata.
        </p>
        <p>
          <Riferimento
            r={{ documento: "approvazione", pagina: 5, punto: "p. 5" }}
          />{" "}
          ·{" "}
          <Riferimento
            r={{ documento: "variazione", pagina: 5, punto: "p. 5" }}
          />
        </p>
        <h2>Da un obiettivo a un riscontro</h2>
        <p>
          Il piano prevede che gli uffici documentino l’attuazione. Il
          responsabile della prevenzione della corruzione e della trasparenza
          (RPCT) o un organo indipendente verifica le evidenze. Il riesame
          riguarda anche l’idoneità della misura.{" "}
          <Riferimento
            r={{ documento: "piano", pagina: 66, punto: "pp. 66–69" }}
          />
        </p>
        <p>
          Le sette domande antiriciclaggio sono una griglia di lettura civica.
          Un compito descritto, un’attività programmata e una verifica aperta
          hanno significati diversi. La presenza nella pianificazione si legge
          nelle fonti delle schede. Le stesse misure possono rispondere a più
          domande, quindi i gruppi non si sommano.
        </p>
        <p>
          La voce «Da verificare» segnala che le fonti esaminate non bastano per
          rispondere. Il Comune può disporre di altri atti. Il registro esclude
          dati personali, informazioni sugli accessi e sulle singole
          comunicazioni. Le domande di verifica sono redazionali. I codici MS
          seguono l’allegato 9, quelli MG sono editoriali.
        </p>
      </div>
      <h2>Documenti consultati</h2>
      <p>
        Selezione dal Portale PIAO · Comune di Lamezia Terme · IPA c_m208 ·
        verifica del 21 dicembre 2026. Le tre edizioni precedenti servono per la
        ricostruzione storica. I fogli di calcolo si scaricano in formato XLSX.
      </p>
      <ul>
        {(Object.keys(fonti) as Documento[]).map((id) => {
          const f = fonti[id];
          return (
            <li key={id}>
              <a target="_blank" rel="noopener noreferrer" href={linkFonte(id)}>
                {f.titolo} <ArrowUpRight size={14} aria-hidden />
              </a>
              <span>
                {edizioni[f.edizione]} · {f.pagine ? "PDF" : "XLSX"}
              </span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

export function Piao() {
  const params = new URLSearchParams(useSearch());
  const [, navigate] = useLocation();
  const id = params.get("scheda");
  const aperta = voci.find((v) => v.id === id);
  const sezione =
    aperta?.sezione ??
    (params.get("gruppo") === "MS"
      ? "MS"
      : params.get("gruppo") === "MG"
        ? "MG"
        : "AML");
  const testo = params.get("q") ?? "";
  const risultati = testo.trim() ? cerca(testo) : gruppi[sezione];
  const [salta, setSalta] = useState(Boolean(aperta));
  const registro = useRef<HTMLDivElement>(null);

  function vai(gruppo: Sezione, scheda?: string, q = "", sostituisci = false) {
    const filtri = new URLSearchParams();
    if (gruppo !== "AML") filtri.set("gruppo", gruppo);
    if (scheda) filtri.set("scheda", scheda);
    if (q) filtri.set("q", q);
    navigate("/piao" + (filtri.size ? "?" + filtri : ""), {
      replace: sostituisci,
    });
  }
  function evidenzia(v: Voce) {
    setSalta(true);
    vai(v.sezione, v.id);
  }
  useEffect(() => {
    if (!salta) return;
    const destinazione =
      document.getElementById("voce-" + id) ?? registro.current;
    destinazione?.focus({ preventScroll: true });
    destinazione?.scrollIntoView?.({ block: "start" });
    setSalta(false);
  }, [id, salta]);
  function apriFonti() {
    const target = document.querySelector<HTMLDetailsElement>("#piao-fonti");
    if (target) {
      target.open = true;
      target.querySelector("summary")?.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
    }
  }
  return (
    <div className="civic-wrap pi-page">
      <header>
        <div className="pi-top">
          <Link href="/presidi">Presìdi comunali</Link>
          <div>
            <button onClick={apriFonti}>
              <FileText size={16} aria-hidden />
              Fonti e metodo
            </button>
            <button onClick={scarica}>
              <ArrowDownToLine size={16} aria-hidden />
              Scarica dati
            </button>
          </div>
        </div>
        <h1 className="civic-title">PIAO 2026–2028</h1>
        <p className="civic-intro-text">
          Quali controlli prevede il Comune di Lamezia Terme e come verificarli?
        </p>
      </header>
      <div className="pi-feature">
        <div className="pi-lead">
          <span className="pi-eyebrow">Antiriciclaggio · Misura 10</span>
          <h2>Almeno un controllo entro l’anno</h2>
          <p>
            Il piano fissa un obiettivo del 100% per il 2026–2027. Quali
            controlli entrano nel calcolo? Quali risultano svolti?
          </p>
          <button onClick={() => evidenzia(inEvidenza)}>
            Leggi la misura <ArrowRight size={18} aria-hidden />
          </button>
        </div>
        <section
          aria-label="Sette dimensioni antiriciclaggio"
          className="pi-matrix"
        >
          <h2>I presìdi antiriciclaggio</h2>
          <p>Seleziona una voce per leggere il riscontro.</p>
          <div className="pi-track">
            {dimensioni.map((v) => (
              <button
                key={v.id}
                data-stato={v.stato}
                aria-label={v.id + " · " + v.titolo + " · " + v.stato}
                title={v.titolo}
                onClick={() => evidenzia(v)}
              >
                {v.id}
              </button>
            ))}
          </div>
          <ul className="pi-key">
            {legenda.map(([stato, label]) => (
              <li key={stato}>
                <i data-stato={stato} />
                {dimensioni.filter((v) => v.stato === stato).length} {label}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="pi-reg" id="registro-piao" tabIndex={-1} ref={registro}>
        <div className="pi-controls">
          <div className="pi-switch" role="group" aria-label="Ambito del piano">
            {(Object.keys(sezioni) as Sezione[]).map((k) => (
              <button
                key={k}
                aria-pressed={!testo.trim() && sezione === k}
                onClick={() => vai(k)}
              >
                {sezioni[k]} <span>{gruppi[k].length}</span>
              </button>
            ))}
          </div>
          <label className="pi-query">
            <Search size={18} aria-hidden />
            <input
              type="search"
              aria-label="Cerca in tutto il PIAO analizzato"
              placeholder="Cerca in tutte le schede"
              value={testo}
              onChange={(e) => vai(sezione, undefined, e.target.value, true)}
            />
          </label>
        </div>
        <p className="pi-note" role="status">
          {testo.trim()
            ? risultati.length + " risultati in tutti i gruppi"
            : descrizione[sezione]}
        </p>
        {id && (!aperta || !risultati.includes(aperta)) && (
          <p role="alert">Scheda non trovata. Scegli una voce dall’elenco.</p>
        )}
        {!risultati.length && (
          <button className="pi-reset" onClick={() => vai(sezione)}>
            <X size={17} aria-hidden /> Cancella la ricerca
          </button>
        )}
        {risultati.map((v) => {
          const open = aperta === v;
          return (
            <article className="pi-item" key={v.id}>
              <h2>
                <button
                  className="pi-row"
                  id={"voce-" + v.id}
                  aria-expanded={open}
                  aria-controls={open ? "testo-" + v.id : undefined}
                  onClick={() => {
                    if (!open && aperta) setSalta(true);
                    vai(v.sezione, open ? undefined : v.id, testo);
                  }}
                >
                  <span className="pi-code">{v.id}</span>
                  <span>{v.titolo}</span>
                  <span className="pi-state">
                    {v.sezione === "AML" ? (
                      <>
                        <i data-stato={v.stato} />
                        {v.stato}
                      </>
                    ) : v.sezione === "MS" ? (
                      v.tempi?.match(/\d{4}(?:–\d{4})?/g)?.join(" · ")
                    ) : (
                      v.rimandi[0].punto
                    )}
                  </span>
                  <ChevronDown aria-hidden size={20} />
                </button>
              </h2>
              {open && <Scheda voce={v} />}
            </article>
          );
        })}
      </div>
      <p className="pi-foot">
        Le misure previste non dimostrano l’attuazione. Una verifica aperta non
        significa che il presidio sia assente.
      </p>
      <Metodo />
      <nav className="pi-out" aria-label="Percorsi collegati">
        <Link href="/monitoraggio">
          Monitor civico <ArrowRight size={16} aria-hidden />
        </Link>
        <Link href="/performance">
          Performance <ArrowRight size={16} aria-hidden />
        </Link>
        <Link href="/accesso-civico">
          Accesso civico <ArrowRight size={16} aria-hidden />
        </Link>
      </nav>
    </div>
  );
}
