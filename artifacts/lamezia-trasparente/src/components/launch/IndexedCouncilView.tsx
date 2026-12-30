import { useRef, useState } from "react";
import { PageMeta } from "@/components/seo/PageMeta";
import { councilDay, type IndexedCouncil } from "@/data/indexedCouncils";
import { Playback, sourceLink, useEmbeddedVideo } from "@/lib/sessionPlayback";
import { useSessionText } from "@/lib/sessionText";
import { clock } from "@/lib/sessionWords";
import { SessionText } from "./SessionText";

export function IndexedCouncilView({ sitting }: { sitting: IndexedCouncil }) {
  const { id, day, video, points } = sitting;
  const title = "Consiglio comunale · " + councilDay(day);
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
    <article className="mx-auto max-w-4xl pb-12">
      <PageMeta title={title} path={"/convocazioni/" + id}
        description="Registrazione del Consiglio con indice per argomento e rimandi ai voti." />
      <h1 className="title-section my-4">{title}</h1>
      <nav aria-label="Sezioni della seduta" className="flex flex-wrap gap-x-6 text-sm font-semibold text-primary">
        <a className="py-3" href="#ordine-del-giorno">Ordine del giorno</a>
        <a className="py-3" href="#rivedi">Rivedi</a>
        {(original || revision) && <a className="py-3" href="#resoconto">Resoconto</a>}
      </nav>
      <section id="ordine-del-giorno" className="scroll-mt-36">
        <h2 className="title-section my-4">Ordine del giorno</h2>
        <p className="text-sm text-muted-foreground">Indice ricostruito dalla registrazione. Gli orari indicano il tempo trascorso nel video.</p>
        {jump(sitting.opening ?? 0, "Appello")}
        {points.map(({ title, note, at, number, results, decision: d }, i) => (
          <details className="border-t border-border" key={at}>
            <summary className="cursor-pointer py-4 font-semibold">{number ?? i + 1}. {title}</summary>
            {note && <p>{note}</p>}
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
      </section>
      <div id="rivedi" className="scroll-mt-36 my-6" ref={watch}>
        <h2 className="title-section mb-3">Rivedi la seduta</h2>
        {player.from === null ?
          <button type="button" onClick={() => seek(0)} className="w-full rounded-lg bg-primary p-6 font-semibold text-primary-foreground">Guarda la registrazione</button> :
          <iframe key={video + player.from} ref={player.frame} onLoad={player.listen}
            className="aspect-video w-full" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin" title={title}
            src={player.host + "/embed/" + video + "?autoplay=1&cc_load_policy=1&cc_lang_pref=it&playsinline=1&enablejsapi=1&start=" + player.from + "&origin=" + encodeURIComponent(window.location.origin)} />}
        <p className="mt-2 text-sm text-muted-foreground">Ripresa di {sitting.publisher}. YouTube si carica al clic.{" "}
          <a className="underline" href={sourceLink(video, at)} target="_blank" rel="noopener noreferrer">Apri su YouTube</a></p>
      </div>
      {(original || revision) && <Playback.Provider value={player.clock}>
        <section id="resoconto" className="scroll-mt-36">
          <h2 className="title-section">Resoconto della seduta</h2>
          {both && <div role="group" aria-label="Versione del testo" className="my-3 flex flex-wrap gap-x-5">
            {["Originale", "Revisione", "Confronto"].map(v =>
              <button type="button" className="min-h-11 aria-pressed:font-bold aria-pressed:underline" key={v}
                aria-pressed={mode === v} onClick={() => setMode(v)}>{v}</button>)}
          </div>}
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
    </article>
  );
}
