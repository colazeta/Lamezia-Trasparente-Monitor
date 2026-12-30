import { useRef, useState } from "react";
import { excerpts } from "@/data/councilReadings";
import { type IndexedCouncil } from "@/data/indexedCouncils";
import { Playback, sourceLink, useEmbeddedVideo } from "@/lib/sessionPlayback";
import { useSessionText } from "@/lib/sessionText";
import { clock } from "@/lib/sessionWords";
import { SessionText } from "./SessionText";

export function IndexedCouncilView({ sitting, sharedAgenda = false }: { sitting: IndexedCouncil; sharedAgenda?: boolean }) {
  const { id, day, video, points } = sitting;
  const rows = excerpts[video] ?? [];
  const [filter, setFilter] = useState("");
  const player = useEmbeddedVideo();
  const watch = useRef<HTMLDivElement>(null);
  const raw = useSessionText(id);
  const edited = useSessionText(id + "-revisione");
  const original = raw?.days.some(d => d.day === day && d.video === video) ? raw : null;
  const revision = edited?.days.some(d => d.day === day && d.video === video) ? edited : null;
  const [mode, setMode] = useState("Revisione");
  const [at, setAt] = useState(0);
  function seek(ms: number) {
    player.seek(ms);
    setAt(ms);
    watch.current?.scrollIntoView?.({ block: "center" });
  }
  const both = original && revision;
  const jump = (seconds: number, label: string) => (
    <button className="min-h-11 text-sm font-semibold text-primary hover:underline"
      type="button" onClick={() => seek(seconds * 1000)}>{label} · {clock(seconds * 1000)}</button>
  );
  return (
    <div className="min-w-0">
      {!sharedAgenda && <section aria-label="Ordine del giorno" id="ordine-del-giorno" className="scroll-mt-36">
        <h2 className="title-section my-4">Ordine del giorno</h2>
        <p className="text-sm text-muted-foreground">Indice ricostruito dalla registrazione. Gli orari indicano il tempo trascorso nel video.</p>
        {jump(sitting.opening ?? 0, "Appello")}
        {points.map(({ title, note, at, number, results, decision: d }, i) => (
          <details className="border-t border-border" key={at}>
            <summary className="cursor-pointer py-4 font-semibold">{number ?? i + 1}. {title}</summary>
            {note && <p>{note}</p>}
            {rows.some(([n])=>n===(number ?? String(i+1))) && !original && !revision &&
              <a className="inline-block py-3 underline" href="#resoconto" onClick={()=>setFilter(number ?? String(i+1))}>Leggi la trascrizione</a>}
            {d && <>
              <p className="mt-2">Relazione di {d.speaker}, come riportato nella delibera.</p>
              <p>Approvata · {d.votes[0]} favorevoli · {d.votes[1]} contrari · {d.votes[2]} astenuti</p>
              <a className="mr-6 inline-block py-3 text-primary underline" target="_blank" rel="noopener noreferrer"
                href={"https://www.delibo.it/api/documento/" + d.document}>Delibera {d.number} (PDF)</a>
            </>}
            <div className="flex flex-wrap gap-x-6">
              {jump(at, (number?.includes("–") ? "Ascolta i punti " : "Ascolta il punto ") + (number ?? i + 1))}
              {results?.map((t, j) => <span key={t}>
                {jump(t, results.length > 1 ? "Esito del voto " + (j + 1) : "Esito del voto")}
              </span>)}
            </div>
          </details>
        ))}
        {jump(sitting.end, "Chiusura")}
      </section>}
      <div role="region" aria-label="Rivedi la seduta" id="rivedi" className="scroll-mt-36 my-6" ref={watch}>
        <h2 className="title-section mb-3">Rivedi la seduta</h2>
        {sharedAgenda && <label className="block mb-4 font-semibold">Vai al minuto
          <select className="block w-full min-h-11 rounded border border-border bg-background px-2 text-foreground"
            defaultValue="" onChange={e => { if (e.target.value) seek(Number(e.target.value)*1000); }}>
            <option value="">Scegli un punto o una votazione</option>
            <option value={sitting.opening ?? 0}>Appello</option>
            {points.map(({at,title,number,results},i) =>
              <optgroup key={at} label={(number ?? i+1) + ". " + title}>
                <option value={at}>{number ?? i+1}. {title}</option>
                {results?.map((t,j)=><option key={t} value={t}>{number ?? i+1}. Esito del voto {results.length > 1 ? j+1 : ""} · {clock(t*1000)}</option>)}
              </optgroup>)}
            <option value={sitting.end}>Chiusura</option>
          </select>
        </label>}
        {player.from === null ?
          <button type="button" onClick={() => seek(0)} className="w-full rounded-lg bg-primary p-6 font-semibold text-primary-foreground">Guarda la registrazione</button> :
          <iframe key={video + player.from} ref={player.frame} onLoad={player.listen}
            className="aspect-video w-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin" title={"Consiglio comunale · " + day}
            src={player.host + "/embed/" + video + "?autoplay=1&cc_load_policy=1&cc_lang_pref=it&playsinline=1&enablejsapi=1&start=" + player.from + "&origin=" + encodeURIComponent(window.location.origin)} />}
        <p className="mt-2 text-sm text-muted-foreground">Ripresa di {sitting.publisher}. YouTube si carica al clic.{" "}
          <a className="underline" href={sourceLink(video, at)} target="_blank" rel="noopener noreferrer">Apri su YouTube</a></p>
      </div>
      {(original || revision || rows.length > 0) && <Playback.Provider value={player.clock}>
        <section id="resoconto" className="scroll-mt-36">
          <h2 className="title-section">Trascrizione</h2>
          {!original && !revision && <p className="my-2 text-sm text-muted-foreground">Trascrizione parziale non ufficiale · {rows.length} estratti. L’originale riporta i sottotitoli automatici {video === "R51NsBJswlo" ? "di Facebook, allineati al video City One" : "di YouTube"}. La revisione editoriale conserva il senso e corregge errori di riconoscimento.</p>}
          {(both || (!original && !revision)) && <div role="group" aria-label="Versione del testo" className="my-3 flex flex-wrap gap-x-5">
            {["Originale", "Revisione", "Confronto"].map(v =>
              <button type="button" className="min-h-11 aria-pressed:font-bold aria-pressed:underline" key={v}
                aria-pressed={mode === v} onClick={() => setMode(v)}>{v}</button>)}
          </div>}
          {!original && !revision && <>
            <label className="block font-semibold">Punto all’ordine del giorno
              <select className="mt-1 block w-full min-h-11 rounded border border-border bg-background px-2 text-foreground" value={filter} onChange={e=>setFilter(e.target.value)}>
                <option value="">Tutti gli estratti</option>
                {points.map((p,i) => {
                  const n = p.number ?? String(i+1);
                  return rows.some(([key])=>key===n) && <option key={n} value={n}>Punto {n} · {p.title}</option>;
                })}
              </select>
            </label>
            {rows.filter(([n])=>!filter || filter===n).map(([n,seconds,rawText,editedText])=>(
              <div key={seconds} className="border-b border-border py-4" data-passage={seconds}>
                <h3 className="font-semibold">Punto {n} · {points.find((p,i)=>(p.number ?? String(i+1))===n)?.title}</h3>
                {jump(seconds,"Ascolta")}
                <div className={mode==="Confronto" ? "grid gap-4 md:grid-cols-2" : ""}>
                  {mode!=="Revisione" && <div><h4 className="text-sm font-bold">Originale</h4><p className="leading-7">{rawText}</p></div>}
                  {mode!=="Originale" && <div><h4 className="text-sm font-bold">Revisione</h4><p className="leading-7">{editedText}</p></div>}
                </div>
              </div>
            ))}
          </>}
          <div className={both && mode === "Confronto" ? "grid gap-6 md:grid-cols-2" : ""}>
            {original && (!both || mode !== "Revisione") && <div className="min-w-0">
              <h3 className="font-bold">Originale</h3>
              <SessionText text={original} day={day} seek={seek} />
            </div>}
            {revision && (!both || mode !== "Originale") && <div className="min-w-0">
              <h3 className="font-bold">Revisione editoriale</h3>
              <SessionText text={revision} day={day} seek={seek} editorial />
            </div>}
          </div>
        </section>
      </Playback.Provider>}
    </div>
  );
}
