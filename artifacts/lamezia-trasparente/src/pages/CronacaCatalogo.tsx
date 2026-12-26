import { useRef, useState } from "react";
import { BookOpen, ChevronDown, Search, X } from "lucide-react";
import { archivio, famiglie, voci, type Episodio } from "@/lib/cronaca";
import { finoAl } from "@/lib/cronacaConfronto";
import { Cifre } from "./CronacaConfronto";
import "./cronacaCatalogo.css";

const toni: Record<string, string> = {
  "Frodi, economia e informatica": "chart-3",
  "Rapine": "chart-5",
  "Furti e ricettazione": "success",
  "Violenza e minacce": "destructive",
  "Danni e incendi": "chart-2",
  "Armi, spari ed esplosioni": "chart-4",
};
const palette = ["chart-1", "chart-4", "success", "brand"];

export function coloreFamiglia(famiglia: string) {
  const tono = toni[famiglia] ?? palette[famiglie.indexOf(famiglia) % palette.length] ?? "primary";
  return `color-mix(in srgb, hsl(var(--${tono})) var(--cr-tone, 60%), hsl(var(--foreground)))`;
}

const normalizza = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[’']/g, " ");

const gruppi = famiglie.map(nome => ({
  nome,
  schede: (archivio ?? []).filter(e => e.tipi.some(t => t.famiglia === nome)),
  tipi: voci.filter(v => v.famiglia === nome).map(v => ({
    ...v,
    testo: normalizza([nome, v.codice, v.tipologia].join(" ")),
    schede: (archivio ?? []).filter(e => e.tipi.some(t => t.codice === v.codice)),
  })),
}));

export function Catalogo({ fino, scegli, scegliFamiglia, items }: {
  fino: string;
  scegli: (codice: string) => void;
  scegliFamiglia: (famiglia: string) => void;
  items?: Episodio[];
}) {
  const pannello = useRef<HTMLDetailsElement>(null);
  const finestra = useRef<HTMLDialogElement>(null);
  const [aperto, setAperto] = useState(false);
  const [query, setQuery] = useState("");
  const [confronto, setConfronto] = useState(false);
  const termini = normalizza(query).trim().split(/\s+/).filter(Boolean);
  const visibili = gruppi.map(g => ({
    ...g, tipi: g.tipi.filter(t => termini.every(parola => t.testo.includes(parola))),
  })).filter(g => g.tipi.length);
  const numeroTipi = visibili.reduce((s, g) => s + g.tipi.length, 0);
  const anno = Number(fino.slice(0, 4));
  const selezione = new Set((items ?? archivio ?? []).map(e => e.event_id));
  const conta = (schede: Episodio[]) => schede.filter(e => selezione.has(e.event_id)).length;

  function chiudi() {
    const dialog = finestra.current;
    if (dialog?.close) dialog.close();
    else if (dialog) dialog.open = false;
    if (pannello.current) pannello.current.open = false;
    setAperto(false);
    setQuery("");
    setConfronto(false);
  }

  return (
    <details className="cr-catalogue" ref={pannello}>
      <summary aria-haspopup="dialog" onClick={event => {
        event.preventDefault();
        setAperto(true);
        if (pannello.current) pannello.current.open = true;
        const dialog = finestra.current;
        if (dialog?.showModal) dialog.showModal();
        else if (dialog) dialog.open = true;
        finestra.current?.scrollTo?.(0, 0);
      }}>
        <BookOpen size={17} aria-hidden="true" />Categorie
      </summary>
      <dialog ref={finestra} aria-labelledby="cr-category-title" className="cr-categories"
        data-compare={confronto} onCancel={event => { event.preventDefault(); chiudi(); }}>
        <div className="cr-category-heading">
          <h2 id="cr-category-title">Categorie</h2>
          <button type="button" onClick={chiudi} aria-label="Chiudi categorie"><X size={21} aria-hidden="true" /></button>
        </div>
        {aperto && <div className="cr-category-body">
          <div role="status">
            {visibili.length} {visibili.length === 1 ? "famiglia" : "famiglie"} ·{" "}
            {numeroTipi} {numeroTipi === 1 ? "tipologia" : "tipologie"}
          </div>
          <label className="cr-category-search">
            <Search size={18} aria-hidden="true" />
            <input type="search" maxLength={100} value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Famiglia, tipologia o codice" aria-label="Cerca una categoria" />
          </label>
          <div className="cr-category-switch">
            <button type="button" aria-pressed={!confronto} onClick={() => setConfronto(false)}>Episodi</button>
            <button type="button" aria-pressed={confronto} onClick={() => setConfronto(true)}>Confronta anni</button>
          </div>
          {confronto && <p>Intero archivio, dal 1° gennaio al {finoAl(fino)} di ciascun anno.</p>}
          <p>Ogni episodio può avere più voci. Zero indica soltanto che la rassegna non contiene schede corrispondenti.</p>
          {!visibili.length && <p>Nessun risultato. Prova con un altro termine.</p>}
          <div className="cr-families">
            {confronto && <div className="cr-figures-head" aria-hidden="true">
              <span>{anno - 1}</span><span>{anno}</span><span>Var.</span>
            </div>}
            {visibili.map(g => (
              <details key={g.nome + query} open={termini.length > 0}>
                <summary>
                  <span className="cr-family-name" style={{ color: coloreFamiglia(g.nome) }}>{g.nome}</span>
                  <span className="cr-family-count">{conta(g.schede)}</span>
                  {confronto && <Cifre items={g.schede} fino={fino} />}
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <button type="button" data-famiglia={g.nome} onClick={() => { chiudi(); scegliFamiglia(g.nome); }}>
                  Tutta la famiglia
                </button>
                {g.tipi.map(t => (
                  <button type="button" key={t.codice} data-tipo={t.codice}
                    onClick={() => { chiudi(); scegli(t.codice); }}>
                    <b>{t.codice}</b>
                    <span>{t.tipologia}</span>
                    <span className="cr-family-count">{conta(t.schede)}</span>
                    {confronto && <Cifre items={t.schede} fino={fino} />}
                  </button>
                ))}
              </details>
            ))}
          </div>
        </div>}
      </dialog>
    </details>
  );
}
