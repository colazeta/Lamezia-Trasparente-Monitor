import { useState } from "react";
import { ArrowDownToLine, ArrowLeft, ArrowUpRight } from "lucide-react";
import {
  base,
  canMap,
  count,
  percent,
  section,
  zonesOf,
  type indicator,
  type Result,
  type Round,
} from "@/data/electoralAtlas";

const panel =
  "min-w-0 scroll-mt-0 space-y-4 rounded-xl border border-border bg-card p-3 sm:p-5";
const note = "text-sm leading-6 text-muted-foreground";
const link =
  "font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary";

type TableProps = {
  rows: Result[];
  id: number;
  turn: Round;
  theme: string;
  title: string;
  view: ReturnType<typeof indicator>;
  quality: (id: number) => string;
  select: (id: number) => void;
  back: () => void;
};

function BackToMap({ back }: { back: () => void }) {
  return (
    <button
      type="button"
      className="atlas-back min-h-11 hover:bg-muted"
      onClick={back}
    >
      <ArrowLeft size={16} aria-hidden />
      Torna alla mappa
    </button>
  );
}

export function ElectoralTable({
  rows,
  id,
  turn,
  theme,
  title,
  view,
  quality,
  select,
  back,
}: TableProps) {
  const [sort, setSort] = useState("id");
  const list = /^l\d{2}$/.test(theme);
  const voteCount = Object.hasOwn(rows[0].votes, theme);
  const rank = theme === "first" ? "Quota del primo" : "Valore";
  const period =
    turn === 1
      ? "Primo turno · 25–26 maggio 2025"
      : "Ballottaggio · 8–9 giugno 2025";
  const ordered = rows.slice(1);
  if (sort !== "id") {
    ordered.sort((a, b) => {
      const x = view.score(a, quality(a.id));
      const y = view.score(b, quality(b.id));
      if (x === null || y === null) {
        return x === y ? a.id - b.id : x === null ? 1 : -1;
      }
      return (sort === "asc" ? x - y : y - x) || a.id - b.id;
    });
  }
  return (
    <section
      id="confronto"
      tabIndex={-1}
      aria-labelledby="titolo-confronto"
      className={panel}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <BackToMap back={back} />
        <a
          href="#fonti"
          className="inline-flex min-h-11 items-center gap-1 px-2 text-[13px] font-semibold text-primary hover:underline"
        >
          Fonti e dati <ArrowDownToLine size={15} aria-hidden />
        </a>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="titolo-confronto"
            className="title-block"
          >
            Confronta le 78 sezioni
          </h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {period} · Scrutinio ufficioso
          </p>
        </div>
        <label className="flex w-full min-w-0 flex-wrap items-center gap-2 text-[13px] font-semibold sm:w-auto">
          Ordina per
          <select
            aria-label="Ordina per"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="min-h-11 w-full rounded-[11px] border border-border bg-card px-3 text-base font-medium text-foreground sm:w-auto sm:text-sm"
          >
            <option value="id">Numero di sezione</option>
            <option value="desc">{rank} decrescente</option>
            <option value="asc">{rank} crescente</option>
          </select>
        </label>
      </div>
      <p className={note}>
        {theme === "first"
          ? "Quota sui voti validi per il sindaco."
          : view.note}
      </p>
      <div
        key={turn + "-" + theme + "-" + sort}
        className="isolate max-h-[min(60svh,520px)] scroll-pt-20 overflow-auto rounded-[11px] border border-border focus-visible:outline-2 focus-visible:outline-primary"
        tabIndex={0}
        role="region"
        aria-label="Dati delle sezioni"
      >
        <table className="w-full border-separate border-spacing-0 whitespace-nowrap text-right text-[13px] tabular-nums sm:text-sm">
          <caption className="sr-only">
            {period} · {title}
          </caption>
          <thead className="sticky top-0 z-10 bg-muted text-xs">
            <tr>
              <th
                scope="col"
                aria-sort={sort === "id" ? "ascending" : undefined}
                className="sticky left-0 bg-muted px-3 py-3 text-left"
              >
                Sezione
              </th>
              <th scope="col" className="px-3 py-3 text-left">
                Zona
              </th>
              <th
                scope="col"
                aria-sort={
                  sort === "id"
                    ? undefined
                    : sort === "asc"
                      ? "ascending"
                      : "descending"
                }
                className="max-w-40 whitespace-normal px-3 py-3 sm:max-w-60"
              >
                {title}
              </th>
              {[
                ...(voteCount
                  ? [list ? "Voti di lista" : "Voti al candidato"]
                  : []),
                ...(list ? ["Validi di lista"] : []),
                "Votanti",
                ...(theme === "turnout" ? [] : ["Affluenza"]),
                "Validi sindaco",
                ...(theme === "support" ? [] : ["Supporto geografico"]),
              ].map((text) => (
                <th scope="col" key={text} className="px-3 py-3">
                  {text}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ordered.map((r) => {
              const support = quality(r.id);
              const score = view.score(r, support);
              return (
                <tr
                  key={r.id}
                  className={
                    "[&>*]:border-t [&>*]:border-border/70 " +
                    (id === r.id ? "bg-accent" : "bg-card hover:bg-muted")
                  }
                >
                  <th
                    scope="row"
                    className="sticky left-0 bg-inherit text-left font-semibold"
                  >
                    <button
                      type="button"
                      onClick={() => select(r.id)}
                      aria-label={section(r.id)}
                      aria-current={id === r.id ? "true" : undefined}
                      className="block min-h-11 w-full px-3 text-left text-primary hover:underline aria-current:font-bold focus-visible:-outline-offset-2"
                    >
                      <span className="hidden sm:inline">Sezione </span>
                      {r.id}
                      {r.id === 78 && (
                        <span className="block text-xs font-medium text-muted-foreground">
                          Ospedale
                        </span>
                      )}
                    </button>
                  </th>
                  <td className="min-w-36 max-w-56 px-3 text-left">
                    {zonesOf(r.id) || "—"}
                  </td>
                  <td className="px-3 font-semibold">
                    <span className="inline-flex items-center gap-2">
                      {score !== null && (
                        <span
                          aria-hidden
                          className="size-2.5 shrink-0 rounded-sm ring-1 ring-foreground/10"
                          style={{ backgroundColor: view.color(r, support) }}
                        />
                      )}
                      {view.value(r, support)}
                      {theme === "first" && (
                        <span className="font-normal">{percent(score)}</span>
                      )}
                    </span>
                  </td>
                  {voteCount && (
                    <td className="px-3">{count(r.votes[theme])}</td>
                  )}
                  {list && <td className="px-3">{count(r.listValid)}</td>}
                  <td className="px-3">{count(r.voters)}</td>
                  {theme !== "turnout" && (
                    <td className="px-3">{percent(r.turnout)}</td>
                  )}
                  <td className="px-3">{count(r.valid)}</td>
                  {theme !== "support" && (
                    <td className="px-3">{support || "—"}</td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-[13px] leading-5 text-muted-foreground">
        La sezione ospedaliera 78 conta nei totali. Non ha territorio né iscritti
        propri: per questo l’affluenza è «n.d.».
      </p>
    </section>
  );
}

const downloads = [
  ["Risultati per sezione · CSV", "risultati_2025.csv"],
  ["Totali comunali · CSV", "totali_2025.csv"],
  ["Legenda liste · CSV", "liste_2025.csv"],
  ["Fonti di scrutinio · CSV", "fonti.csv"],
  ["Confini stimati · GeoJSON", "sezioni_2025.geojson"],
  ["Confini stimati · Shapefile ZIP", "sezioni_2025.zip"],
  ["Controlli geometrici · JSON", "controlli_geometrie.json"],
  ["Metodo · Markdown", "metodo.md"],
  ["Versione e impronte · JSON", "manifesto.json"],
];

export function ElectoralSources({ back }: { back: () => void }) {
  return (
    <section
      id="fonti"
      tabIndex={-1}
      aria-labelledby="titolo-fonti-elettorali"
      className={panel}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h2
          id="titolo-fonti-elettorali"
          className="title-block"
        >
          Fonti, metodo e dati
        </h2>
        <BackToMap back={back} />
      </div>
      <div className="grid gap-5 md:grid-cols-2 md:gap-8">
        <div className="space-y-2">
          <h3 className="text-sm font-bold">Scrutinio ufficioso</h3>
          <p className={note}>
            <a
              className={link}
              href="https://www.comune.lamezia-terme.cz.it/it/page/elezioni-comunali-del-25-e-26-maggio-2025"
            >
              Comune di Lamezia Terme
              <ArrowUpRight className="inline" size={14} aria-hidden />
            </a>{" "}
            · 78 sezioni · primo turno 25–26 maggio 2025, ballottaggio 8–9 giugno
            2025
          </p>
          <details className="method">
            <summary>Come si calcolano le percentuali</summary>
            <p className={note}>
              Le percentuali dei candidati si calcolano sui voti validi per il
              sindaco. Quelle delle 14 liste si calcolano sui voti validi di lista
              al primo turno. Il voto disgiunto e il voto al solo sindaco
              impediscono di ricavare i voti al sindaco dalla somma dei voti alle
              liste.
            </p>
          </details>
          <p className={note}>
            Valgono per intere sezioni: non dicono come ha votato una strada, né come
            si è spostato il voto fra i due turni.
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-bold">Perimetri sperimentali</h3>
          <p className={note}>
            Nessuno dei 77 perimetri ha conferma comunale.
          </p>
          <details className="method">
            <summary>Come sono stimati i confini</summary>
            <p className={note}>
              Abbiamo associato le vie dello{" "}
              <a
                className={link}
                href="https://lamezia-terme-api.municipiumapp.it/system/attachments/attachment/attachment/1/8/6/7/8/1/Stradario_elettorale.pdf"
              >
                stradario di ottobre 2020
              </a>{" "}
              a 21.617 civici{" "}
              <a
                className={link}
                href="https://cruscotto-italia.dati.gov.it/comune.html?istat=079160"
              >
                ANNCSU del 1° dicembre 2026
              </a>
              , corrispondenti a 21.516 posizioni distinte. Entro il confine
              comunale ISTAT del 1° gennaio 2025, ogni area è attribuita alla
              sezione del civico più vicino. Le sedi dei seggi non determinano i
              perimetri.
            </p>
            <p className={note}>
              Il 25,99% del territorio dista al massimo 150 m dai punti usati. Le
              stime sono particolarmente deboli per le sezioni 45, 52 e 56.
            </p>
          </details>
          <p className={note}>
            La ricerca per via si riferisce al 2020. Per sapere dove votare
            consulta il Comune.
          </p>
        </div>
      </div>
      <details className="method">
        <summary>Base cartografica</summary>
        <p className={note}>
          Il fondo cartografico è un’elaborazione di Lumera dalle{" "}
          <a
            className={link}
            href="https://www.istat.it/storage/cartografia/basi_territoriali/2021/R18_21.zip"
          >
            basi territoriali ISTAT 2021 della Calabria
          </a>{" "}
          (
          <a className={link} href="https://creativecommons.org/licenses/by/4.0/">
            CC BY 4.0
          </a>
          ). Le sezioni elettorali e quelle censuarie individuano aree diverse.
        </p>
      </details>
      <div
        id="download-elettorali"
        tabIndex={-1}
        className="scroll-mt-0 space-y-3 border-t border-border pt-4"
      >
        <h3 className="text-sm font-bold">Scarica i dati</h3>
        <div className="atlas-downloads">
          {downloads
            .filter(([, file]) => canMap || !file.startsWith("sezioni_"))
            .map(([label, file]) => (
              <a
                className="min-h-11 gap-2"
                download
                key={file}
                href={base + file}
              >
                <ArrowDownToLine size={15} aria-hidden />
                {label}
              </a>
            ))}
        </div>
      </div>
      <p className="text-[13px] leading-5 text-muted-foreground">
        Edizione LT079160-2025-v01 · 11 dicembre 2026. Resta da accertare se i
        confini valgano alle date del voto e per altre elezioni.
      </p>
    </section>
  );
}
