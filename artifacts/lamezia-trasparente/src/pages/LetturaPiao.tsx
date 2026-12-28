import { useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { categorie, rilievi, type Categoria } from "../lib/piao/rilievi";
import { isCurrent } from "@/lib/scadenze";
import { fonti, linkFonte } from "../lib/piao/fonti";
import "./letturaPiao.css";

// Avviso firmato del Comune, p. 2: 5 gennaio 2027, ore 12 in Italia.
const validitaConsultazione = { until: "2027-01-05" };
const termineConsultazione = Date.parse("2027-01-05T12:00:00+01:00");
const avvisoConsultazione = "https://www.comune.lamezia-terme.cz.it/it/news/avviso-pubblico-per-la-consultazione-sul-piao-2027-2029";

function consultazioneAperta() {
  return isCurrent(validitaConsultazione) && Date.now() < termineConsultazione;
}

function ConsultazionePiao() {
  const [aperta, setAperta] = useState(consultazioneAperta);
  useEffect(() => {
    if (!aperta) return;
    let timer: ReturnType<typeof setTimeout>;
    function aggiorna() {
      const residuo = termineConsultazione - Date.now();
      if (!consultazioneAperta()) setAperta(false);
      else timer = setTimeout(aggiorna, Math.min(residuo, 6 * 60 * 60 * 1000));
    }
    aggiorna();
    return () => clearTimeout(timer);
  }, [aperta]);
  if (!aperta) return null;
  return (
    <p className="pi-consultazione">
      <strong>Consultazione comunale PIAO 2027–2029</strong> · Osservazioni via
      PEC entro il 5 gennaio 2027, ore 12:00 (ora italiana).{" "}
      <a href={avvisoConsultazione} target="_blank" rel="noopener noreferrer">
        Avviso e modulo del Comune <ArrowUpRight size={14} aria-hidden />
      </a>
    </p>
  );
}

export function LetturaPiao() {
  const params = new URLSearchParams(useSearch());
  const [, navigate] = useLocation();
  const id = params.get("rilievo");
  const corrente = rilievi.find((r) => r.id === id);
  const filtro = (Object.keys(categorie) as Categoria[]).find(
    (k) => params.get("tipo") === k && (!corrente || corrente.categoria === k),
  );
  const elenco = rilievi.filter((r) => !filtro || r.categoria === filtro);
  const aperto = id === null ? elenco[0]?.id : corrente?.id;
  function vai(tipo?: Categoria, r?: string) {
    const q = new URLSearchParams();
    if (tipo) q.set("tipo", tipo);
    if (r) q.set("rilievo", r);
    navigate("/piao" + (q.size ? "?" + q : ""));
  }
  useEffect(() => {
    if (!corrente) return;
    const t = document.getElementById("titolo-" + corrente.id);
    t?.focus({ preventScroll: true });
    t?.scrollIntoView?.({ block: "start" });
  }, [corrente]);
  return (
    <section className="pi-review" aria-label="Lettura critica del piano">
      <header>
        <span className="pi-eyebrow">Lamezia Terme · 2026–2028</span>
        <h1>Il PIAO alla prova dei numeri</h1>
        <p>
          Dove i conti non tornano, cosa misurano gli indicatori e quali atti
          servono per chiarire i dubbi.
        </p>
        <ConsultazionePiao />
      </header>
      <div
        role="group"
        aria-label="Filtra i rilievi"
        className="pi-review-filters"
      >
        <button aria-pressed={!filtro} onClick={() => vai()}>
          Tutti <b>{rilievi.length}</b>
        </button>
        {(Object.keys(categorie) as Categoria[]).map((k) => (
          <button key={k} aria-pressed={filtro === k} onClick={() => vai(k)}>
            {categorie[k]}{" "}
            <b>{rilievi.filter((r) => r.categoria === k).length}</b>
          </button>
        ))}
      </div>
      <p className="pi-review-note" role="status">
        {filtro === "coerenza"
          ? "Cifre, date o riferimenti incompatibili fra loro. La discordanza può dipendere da un refuso."
          : filtro === "indicatori"
            ? "Il dato può essere corretto e lasciare senza risposta la domanda sul risultato."
            : filtro === "verifica"
              ? "Servono altri documenti o una definizione più precisa per interpretare il dato."
              : "Selezione redazionale del 26 dicembre 2026. I rilievi non attestano irregolarità."}
      </p>
      {id && id !== "nessuno" && !corrente && (
        <p role="alert">Rilievo non trovato. Scegli una voce dall’elenco.</p>
      )}
      {elenco.map((r) => {
        const open = aperto === r.id;
        return (
          <article key={r.id}>
            <h2>
              <button
                className="pi-question"
                aria-expanded={open}
                aria-controls={open ? "lettura-" + r.id : undefined}
                id={"titolo-" + r.id}
                onClick={() => vai(filtro, open ? "nessuno" : r.id)}
              >
                <span>{r.ambito}</span>
                <strong>{r.titolo}</strong>
                <ChevronDown size={19} aria-hidden />
              </button>
            </h2>
            {open && (
              <div className="pi-evidence" id={"lettura-" + r.id}>
                <div>
                  <h3>Nel piano</h3>
                  {r.confronto && (
                    <dl className="pi-evidence-values">
                      {r.confronto.map(([valore, voce]) => (
                        <div key={voce}>
                          <dt>{voce}</dt>
                          <dd>{valore}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <p>{r.evidenza}</p>
                  <h3>Perché conta</h3>
                  <p>{r.conseguenza}</p>
                </div>
                <div>
                  <h3>
                    {r.categoria === "verifica"
                      ? "Verifica proposta"
                      : "Correzione proposta"}
                  </h3>
                  <p>{r.proposta}</p>
                  <h3>Fonti · {categorie[r.categoria]}</h3>
                  {r.fonti.map((f) => (
                    <a
                      key={f.documento + f.punto}
                      href={linkFonte(f.documento, f.pagina)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {fonti[f.documento].titolo} · {f.punto}
                      {f.pagina ? "" : " (XLSX)"}{" "}
                      <ArrowUpRight size={14} aria-hidden />
                    </a>
                  ))}
                  {r.scheda && (
                    <Link href={"/piao?scheda=" + r.scheda}>
                      Apri la scheda {r.scheda} <span aria-hidden>→</span>
                    </Link>
                  )}
                  <Link href={"/piao?rilievo=" + r.id}>Link al rilievo</Link>
                </div>
              </div>
            )}
          </article>
        );
      })}
      <Link className="pi-read-all" href="/piao?vista=presidi">
        Consulta i presìdi e le misure →
      </Link>
    </section>
  );
}
