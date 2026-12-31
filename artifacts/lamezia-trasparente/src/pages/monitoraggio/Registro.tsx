import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { ArrowLeft, Bookmark, ChevronRight, RefreshCw, Search } from "lucide-react";
import { ListSkeleton } from "../../components/layout/LoadingSkeleton";
import { withPublicBasePath } from "../../lib/publicBasePath";
import type { ProvaFattuale } from "../../lib/presidi/fatto";
import { configuredApiBaseUrl } from "../../lib/apiBaseUrl";
import type { Signals } from "../contracts/contractEvidence";
import {
  aperte,
  baseRegola,
  chiave,
  controlli,
  corrisponde,
  esiti,
  firma,
  giorno,
  leggiSeguiti,
  nome,
  raggruppa,
  segnali,
  type Fascicolo,
  type Seguiti,
  type Verifica,
} from "./fascicoli";
import { Dettaglio } from "./Fascicolo";
import { Incroci } from "./Incroci";
import { cronologie } from "./cronologie";
import "./monitor.css";

type Parte = { data: string; voci: ReturnType<typeof controlli>; regole?: Signals["rules"] };
async function carica(tipo: "presidi" | "contratti", signal: AbortSignal): Promise<Parte> {
  const path = tipo === "presidi" ? "/data/presidi.json" : "/data/processed/contracts/segnali.json";
  const res = await fetch(withPublicBasePath(path), { signal, cache: "no-cache" });
  if (!res.ok) throw Error();
  if (tipo === "presidi") {
    const d: { versione: string; prove: ProvaFattuale[]; generata: string } = await res.json();
    if (
      d?.versione !== "0.4" ||
      !d.prove?.length ||
      !d.generata ||
      d.prove.some(
        (p) =>
          !p.casi.length || p.casi.some((c) => !c.atti.length || !Object.hasOwn(esiti, c.stato)),
      )
    )
      throw Error();
    return { data: giorno(d.generata), voci: controlli(d.prove) };
  }
  const d: Signals = await res.json();
  if (
    d?.version !== 1 ||
    !d.generatedAt ||
    !d.rules?.length ||
    d.rules.some((r) => !Array.isArray(r.hits) || r.hits.length > r.count)
  )
    throw Error();
  return { data: giorno(d.generatedAt), voci: segnali(d), regole: d.rules };
}
const ambiti = [
  ...new Set([
    "Contratti",
    "PNRR",
    "Beni confiscati",
    "Delibere",
    "Seguiti del Comune",
    ...cronologie.map((c) => c.verifica.ambito),
  ]),
];
const iniziale = () => {
  try {
    return leggiSeguiti();
  } catch {
    return {};
  }
};

export function Registro() {
  const [numero, riprova] = useState(0);
  const [edizione, setEdizione] = useState<{ p?: Parte; s?: Parte }>();
  useEffect(() => {
    const abort = new AbortController();
    const timeout = window.setTimeout(() => abort.abort(), 20000);
    let aperto = true;
    const prendi = (tipo: "presidi" | "contratti") =>
      carica(tipo, abort.signal).catch(() => undefined);
    void Promise.all([
      prendi("presidi"),
      configuredApiBaseUrl ? undefined : prendi("contratti"),
    ]).then(([p, s]) => {
      window.clearTimeout(timeout);
      if (aperto) setEdizione({ p, s });
    });
    return () => {
      aperto = false;
      window.clearTimeout(timeout);
      abort.abort();
    };
  }, [numero]);
  const archivio = useMemo(
    () => raggruppa([...(edizione?.p?.voci ?? []), ...(edizione?.s?.voci ?? []), ...cronologie]),
    [edizione],
  );
  if (!edizione)
    return (
      <>
        <ListSkeleton label="Caricamento delle verifiche…" />
        <Incroci />
      </>
    );
  const { p, s } = edizione;
  const date =
    p && s && p.data === s.data
      ? "Presìdi e indice contratti · " + p.data
      : [p && "Presìdi del " + p.data, s && "Indice contratti del " + s.data]
          .filter(Boolean)
          .join(" · ");
  const parziale = !p || (!configuredApiBaseUrl && !s);
  return (
    <>
      <section className="mc" aria-label="Fascicoli di verifica">
        {parziale && (
          <div role="status" className="mc-alert">
            {!p && "Verifiche dei Presìdi non disponibili. "}
            {!s && !configuredApiBaseUrl && "Segnali sui contratti non disponibili. "}
            {archivio.length > 0 && "Conteggi parziali. "}
            <button
              type="button"
              onClick={() => {
                setEdizione(undefined);
                riprova(numero + 1);
              }}
            >
              <RefreshCw size={15} aria-hidden /> Riprova
            </button>
          </div>
        )}
        {configuredApiBaseUrl && (
          <p>I segnali dell’indice statico dei contratti sono esclusi con l’API esterna.</p>
        )}
        {!!archivio.length && (
          <Elenco
            archivio={archivio}
            data={date}
            presidi={!!p}
            regole={s?.regole}
            completo={!!p && !!s}
          />
        )}
      </section>
      <Incroci archivio={archivio} />
    </>
  );
}

function Elenco({
  archivio,
  data,
  presidi,
  regole,
  completo,
}: {
  presidi: boolean;
  archivio: Fascicolo[];
  data: string;
  regole?: Signals["rules"];
  completo: boolean;
}) {
  const search = useSearch();
  const [, navigate] = useLocation();
  const params = new URLSearchParams(search);
  const filtro = params.get("verifica") ?? "";
  const selezione = params.get("fascicolo");
  const [q, cerca] = useState("");
  const [salvati, setSalvati] = useState<Seguiti>(iniziale);
  const [errore, setErrore] = useState(false);
  const [quanti, mostra] = useState(6);
  const lista = useRef<HTMLDivElement>(null);
  const pannello = useRef<HTMLDivElement>(null);
  const ultima = useRef<string | null>(null);
  const novita = (f: Fascicolo) => completo && !!salvati[f.id] && salvati[f.id].firma !== firma(f);
  const aggiornati = archivio.filter(novita).length;
  const seguiti = archivio.filter((f) => salvati[f.id]);
  const assenti = Object.keys(salvati).filter((id) => !archivio.some((f) => f.id === id));

  function salva(id: string, fase?: string) {
    try {
      const next = leggiSeguiti();
      const f = archivio.find((v) => v.id === id);
      if (fase && f) next[id] = { fase, firma: completo ? firma(f) : (next[id]?.firma ?? "") };
      else delete next[id];
      localStorage.setItem(chiave, JSON.stringify(next));
      setSalvati(next);
      setErrore(false);
      if (selezione === id && (filtro === "novita" || (!fase && filtro === "seguiti")))
        navigate(percorso("", id), { replace: true });
    } catch {
      setErrore(true);
    }
  }
  useEffect(() => {
    function aggiorna(e: StorageEvent) {
      if (e.key === chiave || e.key === null) setSalvati(iniziale());
    }
    window.addEventListener("storage", aggiorna);
    return () => window.removeEventListener("storage", aggiorna);
  }, []);
  const percorso = (valore: string, id?: string) => {
    const u = new URLSearchParams();
    if (valore) u.set("verifica", valore);
    if (id) u.set("fascicolo", id);
    return "/monitoraggio" + (u.size ? "?" + u : "");
  };
  function filtra(valore: string) {
    mostra(6);
    navigate(percorso(valore), { replace: true });
  }
  const match = (v: Verifica) => v.codice === filtro || v.esito === filtro || v.ambito === filtro;
  const filtraPer = (f: Fascicolo) => {
    if (!filtro) return true;
    if (filtro === "seguiti") return !!salvati[f.id];
    if (filtro === "novita") return novita(f);
    if (filtro === "multipli") return aperte(f) > 1;
    return f.verifiche.some(match);
  };
  const risultati = archivio.filter((f) => filtraPer(f) && (!q || corrisponde(f, q)));
  const attivo = selezione ? risultati.find((f) => f.id === selezione) : risultati[0];
  const regola = regole?.find((r) => r.code === filtro);
  const totali = Object.entries(esiti)
    .filter(([id]) =>
      id === "segnale" ? !!regole : presidi || cronologie.some((c) => c.verifica.esito === id),
    )
    .map(([id, label]) => ({
      id,
      label,
      n: archivio.filter((f) => f.verifiche.some((v) => v.esito === id)).length,
    }));
  const multipli = archivio.filter((f) => aperte(f) > 1).length;
  const opzioni = [
    ["", "Tutti i fascicoli"],
    ["multipli", "Più verifiche aperte"],
    ["cronologie", "Cronologie sul territorio"],
    ["seguiti", "Seguiti da me"],
    ["novita", "Novità tra i seguiti"],
    ...Object.entries(esiti),
    ...ambiti.map((a) => [a, a]),
    ...(regole?.map((r) => [r.code, r.label]) ?? []),
  ];
  const posizione = risultati.findIndex((f) => f.id === selezione);
  const visibili = Math.max(quanti, posizione + 1);
  function torna() {
    mostra(visibili);
    navigate(percorso(filtro), { replace: true });
    requestAnimationFrame(() => {
      const destinazione =
        Array.from(lista.current?.querySelectorAll<HTMLButtonElement>("button") ?? []).find(
          (b) => b.dataset.id === selezione,
        ) ?? lista.current;
      destinazione?.focus({ preventScroll: true });
      destinazione?.scrollIntoView?.({ block: "start" });
    });
  }
  useEffect(() => {
    if (selezione && attivo && ultima.current !== selezione) {
      pannello.current?.focus({ preventScroll: true });
      pannello.current?.scrollIntoView?.({ block: "start" });
    }
    ultima.current = selezione;
  }, [selezione, attivo]);
  return (
    <>
      <div className="mc-overview">
        <div className="mc-line">
          <h2>
            Fascicoli <span>{archivio.length}</span>
          </h2>
          <small>{data}</small>
        </div>
        <div className="mc-counts">
          {totali.map(({ id, n, label }) => (
            <button
              type="button"
              key={id}
              className={id}
              aria-pressed={filtro === id}
              onClick={() => filtra(filtro === id ? "" : id)}
            >
              <span>{label}</span>
              <b>{n}</b>
              <span className="mc-bar" aria-hidden>
                <i style={{ width: (100 * n) / archivio.length + "%" }} />
              </span>
            </button>
          ))}
        </div>
        <p>Un fascicolo può avere più esiti. I segnali non provano irregolarità.</p>
      </div>
      <div className="mc-filters">
        <label className="civic-search">
          <Search size={18} aria-hidden />
          <input
            aria-label="Cerca nei fascicoli"
            type="search"
            placeholder="CIG, CUP, atto o parola"
            value={q}
            onChange={(e) => {
              cerca(e.target.value);
              mostra(6);
              if (selezione) filtra(filtro);
            }}
          />
        </label>
        <select
          aria-label="Filtra le verifiche"
          value={filtro}
          onChange={(e) => filtra(e.target.value)}
        >
          {!opzioni.some(([id]) => id === filtro) && (
            <option value={filtro}>Filtro non disponibile</option>
          )}
          {opzioni.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="mc-quick">
        {[
          ["multipli", "Più verifiche aperte · " + multipli],
          ["cronologie", "Cronologie sul territorio · " + cronologie.length],
          ...(regole ? [["ravvicinati", "Affidamenti ravvicinati"]] : []),
          ["Seguiti del Comune", "Risposte del Comune"],
          ["seguiti", "Seguiti · " + seguiti.length],
          ...(aggiornati ? [["novita", "Novità · " + aggiornati]] : []),
        ].map(([k, t]) => (
          <button
            type="button"
            key={k}
            aria-pressed={k === filtro}
            onClick={() => filtra(k === filtro ? "" : k)}
          >
            {k === "seguiti" && <Bookmark size={14} aria-hidden />}
            {t}
          </button>
        ))}
      </div>
      {filtro === "Seguiti del Comune" && (
        <p>
          Controlla quali risposte o documenti successivi risultano reperibili. Gli atti mancanti
          nel Monitor potrebbero essere pubblicati altrove.
        </p>
      )}
      {filtro === "multipli" && (
        <p>
          Almeno due segnali o passaggi da chiarire sullo stesso fascicolo. Le verifiche possono
          essere correlate.
        </p>
      )}
      {regola && (
        <p>
          <b>{baseRegola(regola)} nell’intero indice.</b> {regola.method}
        </p>
      )}
      {filtro === "seguiti" && (
        <p>
          Gli stati sono personali e restano su questo browser. Le novità si vedono alla riapertura
          del Monitor.
        </p>
      )}
      {!completo && <p>Confronto con i fascicoli salvati sospeso finché mancano dati.</p>}
      {completo && filtro === "seguiti" && !!assenti.length && (
        <div className="mc-alert">
          Fuori dall’edizione corrente, senza esito desumibile.
          {assenti.map((id) => (
            <p key={id}>
              {id} · {salvati[id].fase}{" "}
              <button type="button" onClick={() => salva(id)}>
                Rimuovi
              </button>
            </p>
          ))}
        </div>
      )}
      <div className="mc-line mc-results">
        <b role="status">
          {risultati.length === 1 ? "1 fascicolo" : risultati.length + " fascicoli"}
        </b>
        {(!!q || !!filtro || !!selezione) && (
          <button
            type="button"
            onClick={() => {
              cerca("");
              filtra("");
            }}
          >
            Azzera filtri
          </button>
        )}
      </div>
      {selezione && !attivo && (
        <p role="status">
          Fascicolo non presente nella selezione attuale. La sua assenza non indica una verifica
          conclusa.
        </p>
      )}
      {!risultati.length && (
        <p>Nessun fascicolo corrispondente. Prova a cambiare ricerca o filtro.</p>
      )}
      <div className={selezione && attivo ? "mc-grid mc-selected" : "mc-grid"}>
        <div ref={lista} tabIndex={-1} className="mc-list">
          {risultati.slice(0, visibili).map((f) => {
            const v = f.verifiche.find(match) ?? f.verifiche[0];
            const [titolo, codice] = nome(f);
            return (
              <button
                type="button"
                key={f.id}
                data-id={f.id}
                aria-current={attivo === f ? "true" : undefined}
                onClick={() => {
                  if (selezione !== f.id) navigate(percorso(filtro, f.id));
                  else {
                    pannello.current?.focus();
                    pannello.current?.scrollIntoView?.({ block: "start" });
                  }
                }}
              >
                <span className={"mc-state " + v.esito}>
                  {v.ambito} ·{" "}
                  {f.verifiche.length === 1 ? "1 verifica" : f.verifiche.length + " verifiche"}
                </span>
                <b>{titolo}</b>
                {codice && <span className="mc-context">{codice}</span>}
                <span>{v.domanda}</span>
                {salvati[f.id] && (
                  <small>
                    {novita(f) ? "Novità · " : ""}
                    {salvati[f.id].fase}
                  </small>
                )}
                <ChevronRight size={18} aria-hidden />
              </button>
            );
          })}
          {risultati.length > visibili && (
            <button type="button" className="mc-load" onClick={() => mostra(visibili + 6)}>
              Mostra altri fascicoli ({risultati.length - visibili})
            </button>
          )}
        </div>
        <div
          className="mc-reader"
          tabIndex={-1}
          ref={pannello}
          aria-label="Dettaglio del fascicolo"
          role="region"
        >
          {attivo && (
            <>
              <button
                type="button"
                className={selezione ? "mc-back" : "mc-back mc-initial"}
                onClick={torna}
              >
                <ArrowLeft size={16} aria-hidden />
                Torna ai risultati
              </button>
              {errore && (
                <p role="alert">Salvataggio non riuscito. Controlla la memoria del browser.</p>
              )}
              <Dettaglio
                key={attivo.id + filtro}
                f={attivo}
                preferita={attivo.verifiche.find(match)}
                edizione={data}
                fase={salvati[attivo.id]?.fase}
                novita={novita(attivo)}
                salva={(fase) => salva(attivo.id, fase)}
              />
            </>
          )}
        </div>
      </div>
      <details className="mc-method">
        <summary>Come leggere i conteggi</summary>
        <p>
          Copertura parziale. Raggruppiamo le verifiche per CIG, progetto con lo stesso CUP, sito o
          delibera. I rinvii contano per pubblicazione. Le altre unità restano distinte per
          controllo. La data di consultazione può essere diversa dalla data dell’atto.
        </p>
        <p>
          In alto ogni fascicolo conta una volta per esito, prima dei filtri. L’elenco parte dai
          passaggi da chiarire, poi dai segnali contrattuali, dalle lacune e dai riscontri. A parità
          di gruppo vengono prima più verifiche aperte, poi gli eventi più recenti. È un ordine di
          lettura, senza punteggi di rischio.
        </p>
        <p>
          Un riscontro vale per il singolo passaggio. Dati insufficienti non indicano che l’atto
          manchi. I cambiamenti nelle evidenze dei fascicoli seguiti diventano visibili alla visita
          successiva.
        </p>
        <p>
          Le cronologie sono letture di casi selezionati. Le date dei passaggi si riferiscono agli
          eventi o alle pubblicazioni indicate.
        </p>
        {regole?.map((r) => (
          <p key={r.code}>
            <b>
              {r.label} · {baseRegola(r)}
            </b>{" "}
            {r.method}
          </p>
        ))}
        <p>Fonti richiamate in ogni verifica. ANAC · elaborazione su dati CC BY-SA 4.0.</p>
      </details>
    </>
  );
}
