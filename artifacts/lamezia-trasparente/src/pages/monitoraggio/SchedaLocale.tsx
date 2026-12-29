import { useState } from "react";
import { ArrowDownToLine, ArrowLeft, FilePenLine } from "lucide-react";
import { Link, useSearch } from "wouter";
import { SectionCover } from "../../components/layout/SectionCover";
import { PageMeta } from "../../components/seo/PageMeta";
import { configuredApiBaseUrl } from "../../lib/apiBaseUrl";
import { withPublicBasePath } from "../../lib/publicBasePath";
import { cronologie } from "./cronologie";
import { esiti, giorno, revisioni } from "./fascicoli";

export function soloSchedeLocali(origin: string, api: string | null) {
  // The Pages worker explicitly returns source-unavailable for monitoring-reports.
  // Local and same-origin servers elsewhere must retain the connected workflow.
  return origin === "https://lamezia-trasparente.pages.dev" && !api;
}

export function usaSchedeLocali() {
  return (
    typeof window !== "undefined" && soloSchedeLocali(window.location.origin, configuredApiBaseUrl)
  );
}

export function ReportLocali() {
  return (
    <section
      aria-labelledby="monitor-civico-report"
      className="mt-10 border-t pt-6"
      data-tour="monitoring-phases"
    >
      <h2
        id="monitor-civico-report"
        tabIndex={-1}
        className="title-section scroll-mt-24"
      >
        Report civici
      </h2>
      <p className="mt-2 text-muted-foreground">
        Qui puoi preparare una scheda da conservare. La consultazione e l’invio dei report dei
        cittadini sono disattivati.
      </p>
      <Link
        href="/monitoraggio/nuovo"
        data-tour="monitoring-new"
        className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline"
      >
        <FilePenLine size={17} aria-hidden />
        Prepara una scheda
      </Link>
    </section>
  );
}

export function DettaglioLocale() {
  return (
    <div className="civic-wrap pb-12">
      <PageMeta
        title="Report civico"
        description="Il singolo report non è consultabile in questa edizione del sito."
        path="/monitoraggio"
        noIndex
      />
      <SectionCover
        section="partecipa"
        title="Report civico"
        back={
          <Link href="/monitoraggio">
            <ArrowLeft aria-hidden /> Monitor civico
          </Link>
        }
      >
        <p>
          Questa edizione non consente di consultare il singolo report. Puoi verificare le fonti
          nelle cronologie del Monitor.
        </p>
      </SectionCover>
      <Link
        href="/monitoraggio?verifica=cronologie"
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline"
      >
        Apri le cronologie
      </Link>
    </div>
  );
}

const tappe = (id: string) => cronologie.find((c) => c.id === id);
const contesto = (search: string) => {
  const params = new URLSearchParams(search);
  const items = [
    ["contractId", "Appalto"],
    ["pnrrProjectId", "Progetto PNRR"],
  ].flatMap(([param, label]) => {
    const ids = params.getAll(param);
    return ids.length === 1 && /^[1-9]\d{0,14}$/.test(ids[0])
      ? [label + " · ID interno " + ids[0]]
      : [];
  });
  return items.length === 1 ? items[0] : "";
};

function linkFonte(url: string) {
  return url.startsWith("/")
    ? new URL(withPublicBasePath(url as `/${string}`), window.location.origin).href
    : url;
}

export function testoLocale(
  id: string,
  riferimento: string,
  osservato: string,
  fonte: string,
  daVerificare: string,
) {
  const r = tappe(id);
  const v = r?.verifica;
  return [
    "a Lumera · Scheda personale di verifica",
    "Bozza privata. Nessun invio o pubblicazione.",
    ...(r && v
      ? [
          "",
          r.titolo,
          ...(v.contesto ? [v.contesto] : []),
          "Revisione del " + giorno(revisioni(id, v).at(-1)?.data) + " · " + esiti[v.esito],
          v.domanda,
          v.fatto,
          "Metodo di verifica",
          v.metodo,
          "Limiti",
          v.limite,
          "Prossima verifica",
          v.prossimo,
          "Fonti della cronologia",
          linkFonte("/monitoraggio?verifica=cronologie&fascicolo=" + encodeURIComponent(id)),
          ...v.riferimenti.map((a) => [a.data, a.titolo, linkFonte(a.url)].join(" · ")),
          "ANAC · elaborazione su dati CC BY-SA 4.0",
        ]
      : []),
    "",
    "Appunti personali da verificare",
    riferimento.trim(),
    "",
    "Cosa ho osservato e quando",
    osservato.trim(),
    "",
    "Fonte e pagina",
    fonte.trim(),
    "",
    "Spiegazioni possibili e prossima verifica",
    daVerificare.trim(),
    "",
    "Un segnale da solo non prova un’irregolarità.",
  ].join("\n");
}

const field =
  "mt-1 block w-full rounded-lg border bg-background px-3 py-2 text-base font-normal text-foreground";
export function SchedaLocale() {
  const query = useSearch();
  const [id, scegli] = useState(
    () => tappe(new URLSearchParams(query).get("fascicolo") ?? "")?.id ?? "",
  );
  const [rif, modificaRif] = useState(() => contesto(query));
  const [fatto, modificaFatto] = useState("");
  const [fonte, modificaFonte] = useState("");
  const [prossimo, modificaProssimo] = useState("");
  const r = tappe(id);
  function scarica() {
    const a = document.createElement("a");
    const contenuto = testoLocale(id, rif, fatto, fonte, prossimo);
    a.href = URL.createObjectURL(new Blob([contenuto], { type: "text/plain;charset=utf-8" }));
    a.download = "Lumera-verifica" + (r ? "-" + r.id.replace(/[^a-z0-9-]/gi, "-") : "") + ".txt";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  return (
    <div className="civic-wrap pb-12">
      <SectionCover
        section="partecipa"
        title="Scheda personale di verifica"
        back={
          <Link href="/monitoraggio">
            <ArrowLeft aria-hidden /> Monitor civico
          </Link>
        }
      >
        <p>
          Nessun invio o salvataggio automatico. Scarica la scheda prima di uscire. Evita dati
          personali.
        </p>
      </SectionCover>
      <div className="grid max-w-3xl gap-5 font-medium">
        <label className="min-w-0">
          Cronologia di partenza
          <select className={field} value={id} onChange={(e) => scegli(e.target.value)}>
            <option value="">Nuova osservazione</option>
            {cronologie.map((c) => (
              <option key={c.id} value={c.id}>
                {c.titolo}
              </option>
            ))}
          </select>
        </label>
        {r && (
          <div aria-live="polite" className="border-y py-3">
            <strong>{r.verifica.domanda}</strong>
            <p className="mt-1 font-normal">{r.verifica.prossimo}</p>
            <small>Il file includerà esito, metodo, limiti e fonti della verifica.</small>
          </div>
        )}
        <label>
          Luogo, servizio, atto o codice
          <input
            autoComplete="off"
            className={field}
            value={rif}
            maxLength={200}
            onChange={(e) => modificaRif(e.target.value)}
          />
        </label>
        <label>
          Cosa hai osservato e quando
          <textarea
            autoComplete="off"
            className={field}
            rows={4}
            value={fatto}
            maxLength={4000}
            onChange={(e) => modificaFatto(e.target.value)}
          />
        </label>
        <label>
          Fonte e pagina
          <textarea
            autoComplete="off"
            className={field}
            rows={2}
            value={fonte}
            maxLength={2000}
            onChange={(e) => modificaFonte(e.target.value)}
          />
        </label>
        <label>
          Spiegazioni possibili e prossima verifica
          <textarea
            autoComplete="off"
            className={field}
            rows={3}
            value={prossimo}
            maxLength={2000}
            onChange={(e) => modificaProssimo(e.target.value)}
          />
        </label>
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center gap-2 justify-self-start rounded-lg bg-primary px-4 font-semibold text-primary-foreground"
          onClick={scarica}
        >
          <ArrowDownToLine size={17} aria-hidden />
          Scarica scheda (.txt)
        </button>
      </div>
    </div>
  );
}
