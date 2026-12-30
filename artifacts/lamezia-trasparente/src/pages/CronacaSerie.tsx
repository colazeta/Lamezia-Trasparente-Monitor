import { useState } from "react";
import { serieStorica, testate, type Episodio } from "@/lib/cronaca";
import indice from "@/data/cronacaSpoglio.json";

const breve = new Intl.DateTimeFormat("it-IT", { month: "short", timeZone: "UTC" });
const formato = new Intl.NumberFormat("it-IT", { useGrouping: "always" });
const numero = (n: number) => formato.format(n);
const mese = (iso: string) => breve.format(new Date(iso + "-01"));
const temi = [
  { nome: "Furti", codici: ["T01", "T02", "T03", "T04", "T05", "T06"] },
  { nome: "Rapine", codici: ["R01", "R02"] },
  { nome: "Aggressioni e risse", codici: ["V01", "V03"] },
  { nome: "Incendi", codici: ["I02"] },
  { nome: "Danneggiamenti", codici: ["I01"] },
  { nome: "Spari e ordigni", codici: ["W01", "W03"] },
  { nome: "Stupefacenti", codici: ["D01", "D02", "D03"] },
];
type Serie = { nome: string; valori: (number | null)[] };

function Grafico({ asse, serie, titolo, nota }: {
  asse: string[]; serie: Serie[]; titolo: string; nota: string;
}) {
  const [indiceScelto, seleziona] = useState<number | null>(null);
  if (!asse.length || !serie.length) return null;
  const max = Math.max(1, ...serie.flatMap(s => s.valori.map(n => n ?? 0)));
  const larghezza = Math.max(540, asse.length * 38 + 62);
  const dx = (larghezza - 62) / asse.length;
  const x = (i: number) => 50 + (i + 0.5) * dx;
  const y = (v: number) => 169 - 143 * v / max;
  const attivo = Math.min(indiceScelto ?? asse.length - 1, asse.length - 1);
  const livelli = Array.from(new Set([0, Math.round(max / 2), max]));
  return (
    <div className="cr-times">
      <h3>{titolo}</h3>
      <div className="cr-key">
        {serie.map((s, j) => <span key={s.nome}>
          <i style={{ background: "hsl(var(--chart-" + (j + 1) + "))" }} />{s.nome}
        </span>)}
      </div>
      <div className="cr-scroll" tabIndex={0} role="group" aria-label={titolo + ", scorri per periodo"}>
        <svg aria-hidden="true" viewBox={"0 0 " + larghezza + " 205"} style={{ minWidth: larghezza }}>
          {livelli.map(v => (
            <g key={v}>
              <text x="42" y={y(v) + 4} textAnchor="end">{numero(v)}</text>
              <line x1="48" x2={larghezza - 10} y1={y(v)} y2={y(v)} stroke="currentColor" opacity=".17" />
            </g>
          ))}
          {asse.map((t, i) => <g key={t}>
            {i > 0 && t.slice(-4) !== asse[i-1].slice(-4) &&
              <line x1={x(i)-dx/2} x2={x(i)-dx/2} y1="8" y2="200" stroke="currentColor" opacity=".32" />}
            <text x={x(i)} y="185" textAnchor="middle">{t.split(" ")[0]}</text>
            {(i === 0 || t.slice(-4) !== asse[i-1].slice(-4)) &&
              <text x={x(i)} y="201" textAnchor="middle">{t.slice(-4)}</text>}
          </g>)}
          {serie.map((s, j) => (
            <g key={s.nome} stroke={"hsl(var(--chart-" + (j + 1) + "))"} fill="none" strokeWidth="3">
              {s.valori.map((v, i) => {
                if (v === null) return null;
                const prev = s.valori[i-1];
                return <g key={asse[i]}>
                  {serie.length === 1 && <rect x={x(i)-dx*.32} width={dx*.64}
                    y={y(v)} height={y(0)-y(v)} rx="3" stroke="none"
                    fill="hsl(var(--chart-1))" opacity={attivo === i ? .32 : .13} />}
                  {prev != null && <line x1={x(i-1)} x2={x(i)} y1={y(prev)} y2={y(v)}
                    strokeDasharray={j === 0 ? undefined : j === 1 ? "6 3" : j === 2 ? "2 3" : "9 3 2 3"} />}
                  <circle cx={x(i)} cy={y(v)} r={i === attivo ? 5 : 3.3}
                    fill="hsl(var(--card))" />
                </g>;
              })}
            </g>
          ))}
          {asse.map((t, i) => <rect key={t} x={x(i)-dx/2} y="4" width={dx} height="198"
            fill="currentColor" opacity={attivo === i ? .07 : 0}
            onPointerEnter={() => seleziona(i)} onClick={() => seleziona(i)} />)}
        </svg>
      </div>
      <div className="cr-values">
        <select aria-label={"Periodo · " + titolo} value={attivo} onChange={e => seleziona(Number(e.target.value))}>
          {asse.map((k, i) => <option value={i} key={k}>{k}</option>)}
        </select>
        {serie.map(s => <span key={s.nome}>{s.nome} <b>{s.valori[attivo] == null ? "—" : numero(s.valori[attivo]!)}</b></span>)}
      </div>
      <details>
        <summary>Valori e metodo</summary>
        <p>{nota}</p>
        <div className="cr-scroll">
          <table aria-label={titolo}><thead><tr><th scope="col">Periodo</th>
            {serie.map(s => <th key={s.nome} scope="col">{s.nome}</th>)}</tr></thead>
            <tbody>{asse.map((k, i) => <tr key={k}><th scope="row">{k}</th>
              {serie.map(s => <td key={s.nome}>{s.valori[i] == null ? "—" : numero(s.valori[i]!)}</td>)}
            </tr>)}</tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

export function SerieEpisodi({ items, fino, filtro }: { items: Episodio[]; fino: string; filtro: string }) {
  const [passo, cadenza] = useState<1 | 3>(3);
  const [tema, cambia] = useState("Furti");
  const periodo = filtro.length === 7 ? 1 : passo;
  const { righe, esclusi } = serieStorica(items, fino, periodo, filtro);
  const asse = righe.map(r => (periodo === 1 ? mese(r.mese) :
    "T" + Math.ceil(Number(r.mese.slice(-2)) / 3)) + " " + r.mese.slice(0, 4));
  const valori = (codici?: string[]) => righe.map(r => {
    if (!r.eventi.length) return null;
    return codici ? r.eventi.filter(e => e.tipi.some(t => codici.includes(t.codice))).length : r.eventi.length;
  });
  const principali = temi.filter(t => t.nome === tema || t.nome === "Incendi" || t.nome === "Aggressioni e risse");
  return (
    <>
      <div className="cr-series-controls">
        <label>Intervallo
          <select value={periodo} disabled={filtro.length === 7} onChange={e => cadenza(e.target.value === "1" ? 1 : 3)}>
            <option value="1">Mensile</option><option value="3">Trimestrale</option>
          </select>
        </label>
        <label>Fenomeno da confrontare
          <select value={tema} onChange={e => cambia(e.target.value)}>
            {temi.filter(t => !["Incendi", "Aggressioni e risse"].includes(t.nome)).map(t => <option key={t.nome}>{t.nome}</option>)}
          </select>
        </label>
      </div>
      <Grafico key={asse.join()} titolo="Episodi nel tempo" asse={asse}
        serie={[{ nome: "Tutta la selezione", valori: valori() }]}
        nota="Per data del fatto o del riscontro. Il tratto si interrompe nei periodi senza schede selezionate. Il periodo in corso è parziale." />
      <Grafico key={"temi" + asse.join()} titolo="Confronto tra fenomeni" asse={asse}
        serie={principali.map(t => ({ nome: t.nome, valori: valori(t.codici) }))}
        nota="Lo zero indica che fra le schede disponibili in quel periodo nessuna rientra nella voce. Lo stesso fatto può comparire in più serie. Le cause degli incendi possono essere ignote." />
      <details><summary>Codici ed esclusioni ({esclusi})</summary>
        <p>Intervalli che attraversano più periodi e restano fuori dai grafici delle schede: {esclusi}.
        {" "}{principali.map(t => t.nome + " (" + t.codici.join(", ") + ")").join(" · ")}.</p>
      </details>
    </>
  );
}

export function CoperturaArchivi() {
  const dati = indice.verifiche;
  const fonti = [...new Set(dati.map(v => v.testata))];
  const mesi = [...new Set(dati.map(v => v.mese))].sort();
  const [fonte, cambiaFonte] = useState("www.corrieredilamezia.it");
  const argomenti = [
    ["furti", "Furti"], ["incendi", "Incendi"], ["stupefacenti", "Stupefacenti"],
  ] as const;
  const etichette = mesi.map(m => mese(m) + " " + m.slice(0,4));
  const totali = (campo: "lette" | "selezionate") => numero(dati.reduce((n, r) => n + r[campo], 0));
  return (
    <section className="cr-panel" aria-label="Copertura dello spoglio">
      <h2>Spoglio degli archivi</h2>
      <p><strong>{totali("lette")} pubblicazioni</strong> · {totali("selezionate")} segnalazioni automatiche.
        {" "}Articoli anche ripetuti, indipendenti dai filtri.</p>
      <div className="cr-series-controls">
        <label>Archivio da esplorare
          <select value={fonte} onChange={e => cambiaFonte(e.target.value)}>
            {fonti.map(t => <option value={t} key={t}>{testate[t]}</option>)}
          </select>
        </label>
      </div>
      <Grafico titolo="Temi nella stampa locale" asse={etichette}
        serie={argomenti.map(([campo, nome]) => ({ nome, valori: mesi.map(m => {
          const r = dati.find(v => v.testata === fonte && v.mese === m);
          return r?.stato === "riscontro" ? r.temi[campo] : null;
        }) }))}
        nota={"Articoli di " + testate[fonte] + " per mese di pubblicazione. Ogni articolo conta una volta per tema, anche se contiene più parole chiave dello stesso gruppo. I dati sono automatici e includono anche i semplici richiami."} />
      <Grafico titolo="Pubblicazioni selezionate per mese di uscita" asse={etichette}
        serie={fonti.map(testata => ({ nome: testate[testata], valori: mesi.map(m => {
          const r = dati.find(v => v.mese === m && v.testata === testata);
          return r?.stato === "riscontro" ? r.selezionate : null;
        }) }))}
        nota="Per il Corriere della Calabria la ricerca è limitata a «Lamezia». I vuoti indicano indici senza risultati o scansioni incomplete. Il volume della stampa non misura l’andamento dei reati." />
      <details>
        <summary>Copertura per testata e mese</summary>
      <p>Al {indice.al.split("-").reverse().join("/")} abbiamo esaminato titoli ed estratti di <strong>{totali("lette")} pubblicazioni</strong>.
        {" "}<strong>{totali("selezionate")}</strong> contengono riferimenti al territorio e parole del catalogo.
        La selezione automatica può includere repliche, fatti accaduti altrove e falsi positivi.
        Questo quadro confronta quattro archivi, indipendentemente dai filtri delle schede. Il Lametino è una fonte integrativa. Il suo indice riporta la data di modifica, perciò lo teniamo fuori dalle serie. Il mese in corso è parziale.</p>
        <p>Pubblicazioni lette su quelle dichiarate dall’archivio. Un trattino indica un totale ignoto. Anche con tutte le pagine lette, la testata può avere un archivio incompleto.</p>
        <div className="cr-scroll"><table><thead><tr><th scope="col">Mese</th>
          {fonti.map(t => <th scope="col" key={t}>{testate[t]}</th>)}</tr></thead>
          <tbody>{mesi.map((m,i) => <tr key={m}>
            <th scope="row">{etichette[i]}</th>{fonti.map(t => {
              const r = dati.find(v => v.testata === t && v.mese === m);
              return <td key={t}>{r ? r.lette + " / " + (r.attese ?? "—") : "—"}
                {r?.stato === "parziale" && " · parziale"}{r?.stato === "vuoto" && " · vuoto"}</td>;
            })}</tr>)}</tbody></table></div>
      </details>
    </section>
  );
}
