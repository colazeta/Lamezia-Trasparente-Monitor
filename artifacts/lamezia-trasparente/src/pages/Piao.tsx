import { SectionCover } from "@/components/layout/SectionCover";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import {
  ArrowDownToLine,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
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
import { GraficoPiao } from "./GraficoPiao";
import { ConfrontoPiao } from "./ConfrontoPiao";
import {
  confronto,
  confrontoDUP,
  scadenze,
  schemaDUP,
} from "../lib/piao/confronto";
import "./piao.css";
import { LetturaPiao } from "./LetturaPiao";
import { rilievi, revisione, categorie } from "../lib/piao/rilievi";

const inEvidenza = specifiche.find((v) => v.id === "MS10")!;
const gruppi = { AML: dimensioni, MS: specifiche, MG: generali };
const descrizione = {
  AML: "«Da verificare» indica che servono altri documenti per accertare il presidio.",
  MS: "Le dodici misure dell’allegato 9, nello stesso ordine della tabella comunale.",
  MG: "Le famiglie dell’allegato 8 e il programma di trasparenza, con una selezione di indicatori.",
};
const legenda = [
  ["Da verificare", "da verificare", "verifica"],
  ["Descritto", "descritti", "descritti"],
  ["Programmato", "programmato", "programmati"],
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
    letturaCritica: {
      revisione,
      categorie,
      nota: "Selezione redazionale. Le proposte non sono obblighi e i rilievi non attestano irregolarità.",
      rilievi: rilievi.map((r) => ({
        ...r,
        fonti: r.fonti.map((f) => ({ ...f, ...fonte(f) })),
      })),
    },
    confronto,
    schemaDUP,
    scadenzeAllegato9: scadenze,
    fonti,
    voci: voci.map((v) => ({
      ...v,
      schemaDUP: confrontoDUP(v.id),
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
  const dup = confrontoDUP(v.id);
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
        {dup && (
          <p className="pi-storia">
            <strong>Nello schema DUP</strong> {dup.testo}
          </p>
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
        {dup && (
          <>
            <h3>Programmazione comunale</h3>
            <a href={dup.url} target="_blank" rel="noopener noreferrer">
              Schema DUP · {dup.punto} · p. {dup.pagina}
              <ArrowUpRight size={15} aria-hidden />
            </a>
          </>
        )}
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
        <h2>Come leggiamo i rilievi</h2>
        <p>
          Il 26 dicembre 2026 abbiamo confrontato il piano aggiornato, gli
          allegati e le delibere. Distinguiamo le incongruenze interne dai
          limiti degli indicatori e dai dubbi che richiedono altre fonti. Le
          correzioni sono proposte editoriali. La selezione non è esaustiva e
          non attribuisce un voto al Comune.
        </p>
        <p>
          Per le 135 fasi dell’allegato 1 abbiamo confrontato ogni data presunta
          di fine con il 30 settembre. Le 21 fasi precedenti sono alle pagine
          PDF 24, 31, 33, 44, 56, 70, 79–81, 104, 105 e 108. Ogni fase conta una
          volta, indipendentemente dal peso assegnato all’obiettivo.
        </p>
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
        <p>
          Il 26 dicembre 2026 abbiamo confrontato gli allegati 6 e 7 e
          ricontrollato le scadenze dell’allegato 9. Il confronto esterno usa lo{" "}
          <a href={schemaDUP.avviso} target="_blank" rel="noopener noreferrer">
            schema del Documento unico di programmazione
          </a>{" "}
          approvato dalla Giunta il 27 febbraio. Eventuali modifiche consiliari
          richiedono un controllo separato.
        </p>
        <h2>Da un obiettivo a un riscontro</h2>
        <p>
          Il piano prevede che gli uffici documentino l’attuazione. Il
          responsabile della prevenzione della corruzione e della trasparenza
          (RPCT) o un organo indipendente verifica le evidenze. Il riesame
          riguarda anche l’idoneità della misura. Se la verifica di secondo
          livello avviene a campione, occorre cercare le ragioni e il metodo
          della selezione.{" "}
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
  const presidi =
    params.get("vista") === "presidi" ||
    ["scheda", "gruppo", "stato", "q"].some((k) => params.has(k));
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
  const stato =
    sezione === "AML" && !testo.trim()
      ? legenda.find(
          ([s, , slug]) =>
            slug === params.get("stato") && (!aperta || s === aperta.stato),
        )
      : undefined;
  const risultati = testo.trim()
    ? cerca(testo)
    : stato
      ? dimensioni.filter((v) => v.stato === stato[0])
      : gruppi[sezione];
  const [salta, setSalta] = useState(Boolean(aperta));
  const registro = useRef<HTMLDivElement>(null);
  const vistaPrecedente = useRef(presidi);

  function vai(
    gruppo: Sezione,
    scheda?: string,
    q = "",
    sostituisci = false,
    filtro?: string,
  ) {
    const filtri = new URLSearchParams();
    if (gruppo !== "AML") filtri.set("gruppo", gruppo);
    if (scheda) filtri.set("scheda", scheda);
    if (q) filtri.set("q", q);
    if (filtro) filtri.set("stato", filtro);
    navigate("/piao" + (filtri.size ? "?" + filtri : "?vista=presidi"), {
      replace: sostituisci,
    });
  }
  function evidenzia(v: Voce) {
    setSalta(true);
    vai(v.sezione, v.id);
  }
  useEffect(() => {
    const entraDaRilievo = presidi && !vistaPrecedente.current && id;
    vistaPrecedente.current = presidi;
    if (!salta && !entraDaRilievo) return;
    const destinazione =
      document.getElementById("voce-" + id) ?? registro.current;
    destinazione?.focus({ preventScroll: true });
    destinazione?.scrollIntoView?.({ block: "start" });
    setSalta(false);
  }, [id, salta, presidi]);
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
      <SectionCover
        section="legalita"
        title={presidi ? "I presìdi del PIAO" : "Il PIAO alla prova dei numeri"}
      >
        <p>
          {presidi
            ? "Quali controlli prevede il Comune nel 2026–2028 e che cosa possiamo verificare."
            : "Piano 2026–2028: dove i conti non tornano, cosa misurano gli indicatori e quali atti servono per chiarire i dubbi."}
        </p>
      </SectionCover>
      <header>
        <div className="pi-top">
          <Link href="/presidi" aria-label="Presìdi comunali">
            <ChevronLeft size={17} aria-hidden />
            <span>
              Presìdi<span className="pi-wide"> comunali</span>
            </span>
          </Link>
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
        <nav className="pi-views civic-views" aria-label="Viste del PIAO">
          <Link href="/piao" aria-current={!presidi ? "page" : undefined}>
            Lettura critica
          </Link>
          <Link
            href="/piao?vista=presidi"
            aria-current={presidi ? "page" : undefined}
          >
            Presìdi e misure
          </Link>
        </nav>
      </header>
      {!presidi ? (
        <LetturaPiao />
      ) : (
        <>
          <div className="pi-feature">
            <GraficoPiao
              apri={evidenzia}
              filtro={stato?.[0]}
              attiva={id ?? undefined}
            />
            <div
              className="pi-key"
              role="group"
              aria-label="Filtra gli ambiti antiriciclaggio"
            >
              <h2>Antiriciclaggio</h2>
              <div>
                {legenda.map(([valore, label, slug]) => {
                  const numero = dimensioni.filter(
                    (v) => v.stato === valore,
                  ).length;
                  return (
                    <button
                      key={slug}
                      data-stato={valore}
                      aria-pressed={stato?.[0] === valore}
                      onClick={() => {
                        setSalta(true);
                        vai(
                          "AML",
                          undefined,
                          "",
                          false,
                          stato?.[0] === valore ? undefined : slug,
                        );
                      }}
                    >
                      <strong>
                        <i />
                        {numero}
                      </strong>
                      <span>
                        {label}
                        <ChevronDown size={14} aria-hidden />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <section className="pi-lead" aria-label="In evidenza">
            <span className="pi-eyebrow">Misura 10</span>
            <div>
              <h2>Almeno un controllo entro l’anno</h2>
              <p>
                Il piano fissa un obiettivo del 100% per il 2026–2027. Su quale
                base si calcola?
              </p>
            </div>
            <button onClick={() => evidenzia(inEvidenza)}>
              Leggi la misura <ArrowRight size={17} aria-hidden />
            </button>
          </section>
          <ConfrontoPiao apri={evidenzia} />
          <div
            className="pi-reg"
            id="registro-piao"
            tabIndex={-1}
            ref={registro}
          >
            <div className="pi-controls">
              <div
                className="pi-switch civic-views"
                role="group"
                aria-label="Ambito del piano"
              >
                {(Object.keys(sezioni) as Sezione[]).map((k) => (
                  <button
                    key={k}
                    aria-label={sezioni[k] + " " + gruppi[k].length}
                    aria-pressed={!testo.trim() && sezione === k}
                    onClick={() => vai(k)}
                  >
                    {k === "AML" ? (
                      sezioni[k]
                    ) : (
                      <>
                        <b className="pi-wide" aria-hidden="true">
                          {sezioni[k]}
                        </b>
                        <b className="pi-compact" aria-hidden="true">
                          {k === "MS" ? "Specifiche" : "Generali"}
                        </b>
                      </>
                    )}{" "}
                    <span>{gruppi[k].length}</span>
                  </button>
                ))}
              </div>
              <label className="civic-search">
                <Search size={18} aria-hidden />
                <input
                  type="search"
                  aria-label="Cerca in tutto il PIAO analizzato"
                  placeholder={`Cerca nelle ${voci.length} schede`}
                  value={testo}
                  onChange={(e) =>
                    vai(sezione, undefined, e.target.value, true)
                  }
                />
              </label>
            </div>
            {stato && (
              <button
                className="pi-filter"
                onClick={() => vai("AML")}
                aria-label="Rimuovi filtro e mostra tutti gli ambiti"
              >
                {risultati.length} {stato[1]} <X size={15} aria-hidden />
              </button>
            )}
            <p className="pi-note" role="status">
              {testo.trim()
                ? (risultati.length === 1
                    ? "1 risultato"
                    : risultati.length + " risultati") + " in tutti i gruppi"
                : stato
                  ? "Mostrati " +
                    risultati.length +
                    " di " +
                    dimensioni.length +
                    " ambiti antiriciclaggio."
                  : descrizione[sezione]}
            </p>
            {id && (!aperta || !risultati.includes(aperta)) && (
              <p role="alert">
                Scheda non trovata. Scegli una voce dall’elenco.
              </p>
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
                        vai(
                          v.sezione,
                          open ? undefined : v.id,
                          testo,
                          false,
                          stato?.[2],
                        );
                      }}
                    >
                      <span className="pi-code">{v.id}</span>
                      <span>{v.titolo}</span>
                      <span
                        className="pi-state"
                        data-stato={v.sezione === "AML" ? v.stato : undefined}
                      >
                        {v.sezione === "AML" ? (
                          <>
                            <i />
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
            Le misure previste non dimostrano l’attuazione. Una verifica aperta
            non significa che il presidio sia assente.
          </p>
        </>
      )}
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
