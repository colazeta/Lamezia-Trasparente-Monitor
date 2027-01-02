import { ExternalLink } from "lucide-react";
import { useEffect } from "react";

import { SourceLink } from "@/components/civic/SourceLink";
import { ispraWasteSnapshot as waste, ispraWasteTerritorialComparison as comparison, ispraWasteComparisonAvailable } from "@/data/ispraWasteSnapshot";
import { DATED_CHECK_DAYS, daysAfter, isCurrent } from "@/lib/scadenze";

const percent = new Intl.NumberFormat("it-IT", { useGrouping: "always", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const comparisonPercent = new Intl.NumberFormat("it-IT", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const deltaPercent = new Intl.NumberFormat("it-IT", { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero" });
const tonnes = new Intl.NumberFormat("it-IT", { useGrouping: "always", minimumFractionDigits: 3, maximumFractionDigits: 3 });
const sourceDate = new Intl.DateTimeFormat("it-IT", { dateStyle: "long", timeZone: "UTC" });
const WASTE_OPERATOR_REPORT =
  "https://www.lameziamultiservizi.it/wp-content/uploads/Relazione-sulla-gestione-2025-.pdf#page=12";

const WASTE_OPERATOR_CALENDAR =
  "https://www.lameziamultiservizi.it/ambiente/raccolta-differenziata/";
const WASTE_RECYCLING_CENTRE = "https://www.lameziamultiservizi.it/ambiente/isola-ecologica/";
const MUNICIPAL_RECYCLING_CENTRE = "https://comune.lamezia-terme.cz.it/it/news/1645668";
const NICASTRO_EVENING_WASTE_ORDER =
  "https://www.lameziamultiservizi.it/wp-content/uploads/Ordinanza_Sindacale_n_35_2026.pdf#page=2";
const ARERA_WASTE_BONUS =
  "https://www.arera.it/consumatori/bonus-sociale/bonus-sociale-per-disagio-economico/bonus-sociale-rifiuti-2-1";
const INPS_ISEE =
  "https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.Portale-unico-ISEE.html";
const MUNICIPAL_COMPOST_NOTICE =
  "https://www.comune.lamezia-terme.cz.it/it/news/compostiera-domestica";
const MUNICIPAL_PROTOCOL =
  "https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/ufficio-archivio-protocollo";
const MUNICIPAL_TARI_PROPOSAL =
  "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/288053";
const MEF_TARI_2027 =
  "https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_at/risultato.htm?DOWNLOAD=Procedi&cc=M208&lista=1&pagina=sceltaregione.htm&r=2&tipo_trib=tutti&annosel=2027";
const WASTE_ZONE_CALENDARS = [
  ["Lamezia Centro", "viola"],
  ["Lamezia Sud 1", "bianca"],
  ["Lamezia Sud 2", "grigia"],
  ["Lamezia Sud 3", "arancione"],
  ["Zona Blu", "blu"],
  ["Zona Rossa", "rossa"],
  ["Zona Gialla", "gialla"],
  ["Zona Verde", "verde"],
] as const;
// Le due misure riguardano la TARI 2027.
const BENEFITS_VALIDITY = { until: "2027-12-31" };
// Dal 2027 una nuova DSU riguarda l’ISEE 2027.
const ISEE_2026_VALIDITY = { until: "2026-12-31" };
const TARI_CHECKED_ON = "2026-12-30";
const TARI_VALIDITY = { from: TARI_CHECKED_ON, until: daysAfter(TARI_CHECKED_ON, DATED_CHECK_DAYS) };
const TARI_PREVIOUS_VALIDITY = { from: "2026-12-12", until: "2026-12-29" };
const TARI_COUNCIL_REPORT =
  "https://www.lametino.it/ultime/consiglio-comunale-di-lamezia-conferma-aliquote-irpef-imu-e-tari-approvate-anche-alcune-variazioni-di-bilancio.html";
const LINK_CLASS =
  "inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export function WasteSourceReferences({ now = new Date() }: { now?: Date } = {}) {
  const tariUpdated = isCurrent(TARI_VALIDITY, now);
  useEffect(() => {
    const ids = ["opendata-waste-calendars", "waste-collection-data", "waste-territorial-comparison", "waste-recycling-centre"];
    let frame = 0;
    function reveal() {
      const id = window.location.hash.slice(1);
      if (!ids.includes(id)) return;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        if (window.location.hash === `#${id}`) {
          document.getElementById(id)?.scrollIntoView?.({ block: "start" });
        }
      });
    }
    // The lazy component may mount after fragment navigation. Wouter
    // pushState also handles the shortcut from an already-open climate view.
    // Native fragment links scroll by themselves; do not scroll twice.
    reveal();
    window.addEventListener("pushState", reveal);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pushState", reveal);
    };
  }, []);
  return (
    <section
      aria-labelledby="opendata-waste-sources"
      className="mb-8 border-t border-border py-4 sm:py-5"
    >
      <p className="text-xs font-semibold text-primary">
        Servizi e dati
      </p>
      <h2
        id="opendata-waste-sources"
        className="title-block mt-1 text-foreground"
      >
        Rifiuti e raccolta differenziata
      </h2>
      <div className="mt-3 border-t border-border pt-3">
        <h3 className="text-sm font-semibold">Bar e ristoranti serali a Nicastro</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Solo per gli esercizi aperti la sera nelle vie indicate,
          l’ordinanza comunale n. 35 del 7 luglio 2026 prevede un calendario
          diverso da quello di zona.
        </p>
        <a className={LINK_CLASS} href={NICASTRO_EVENING_WASTE_ORDER}>
          Vie e orari nell’ordinanza (PDF)
          <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
      <details className="mt-3 border-t border-border">
        <summary className="min-h-11 cursor-pointer content-center rounded-md text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          Apri il calendario per zona
        </summary>
        <ul className="grid gap-x-3 pb-2 sm:grid-cols-2">
          {WASTE_ZONE_CALENDARS.map(([label, fragment]) => (
            <li key={fragment}>
              <a className={LINK_CLASS} href={WASTE_OPERATOR_CALENDAR + "#" + fragment}>
                {label}
                <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
              </a>
            </li>
          ))}
        </ul>
      </details>
      <a className={LINK_CLASS} href={WASTE_OPERATOR_CALENDAR + "#zone-lamezia"}>
        Non conosci la zona? Apri la mappa
        <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
      <p className="mb-4 text-sm text-muted-foreground">
        Per festività o variazioni, controlla gli{" "}
        <a
          className="font-medium text-primary underline"
          href="https://www.lameziamultiservizi.it/news/"
        >
          avvisi del gestore
        </a>
        .
      </p>
      <section aria-labelledby="waste-recycling-centre" className="mb-4 border-t border-border pt-3">
        <h3 id="waste-recycling-centre" className="scroll-mt-24 text-sm font-semibold">Isola ecologica di Rotoli</h3>
        <p className="mt-1 text-sm text-muted-foreground">Centro comunale di raccolta, in contrada Rotoli. Conferimento dei rifiuti domestici gratuito, nei limiti del servizio.</p>
        <p id="waste-recycling-hours" className="mt-2 text-sm font-medium">Orari ordinari indicati dal gestore</p>
        <table className="mt-1 w-full table-fixed text-sm" aria-labelledby="waste-recycling-hours">
          <thead><tr className="border-b border-border text-left">
            <th scope="col" className="w-2/5 py-2 pr-1">Giorni</th>
            <th scope="col" className="py-2 text-center">Nov–apr</th>
            <th scope="col" className="py-2 text-center">Mag–ott</th>
          </tr></thead>
          <tbody>{[
            ["Lunedì","Chiuso","Chiuso"],
            ["Mar–ven","12:00–17:00","13:00–18:00"],
            ["Sabato","7:00–18:00","7:00–18:00"],
            ["Domenica","8:00–13:00","8:00–13:00"],
          ].map(([day,winter,summer])=><tr key={day} className="border-b border-border last:border-b-0">
            <th scope="row" className="py-2 pr-1 text-left font-medium">{day}</th>
            <td className="py-2 text-center tabular-nums">{winter}</td>
            <td className="py-2 text-center tabular-nums">{summer}</td>
          </tr>)}</tbody>
        </table>
        <p className="mt-1 text-sm text-muted-foreground">Non attestano l’apertura effettiva, soprattutto nei festivi. Verifica prima di partire.</p>
        <div className="flex flex-wrap gap-x-4">
          <a className={LINK_CLASS} href={WASTE_RECYCLING_CENTRE}>Orari e materiali (Multiservizi)<ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
          <a className={LINK_CLASS} href={MUNICIPAL_RECYCLING_CENTRE}>Scheda del Comune<ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" /></a>
        </div>
        <p className="text-xs text-muted-foreground">Copia indicizzata della pagina del gestore consultata il <time dateTime="2027-01-02">2 gennaio 2027</time>; l’accesso diretto non è riuscito.</p>
      </section>
      {isCurrent(BENEFITS_VALIDITY, now) && <details className="mb-4 border-t border-border" id="rifiuti-tari-compostiera">
        <summary className="min-h-11 cursor-pointer content-center rounded-md text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          Bonus TARI e compostiera: due misure distinte
        </summary>
        <div className="space-y-3 pb-3 text-sm">
          <div>
            <h3 className="font-semibold">Bonus nazionale rifiuti: ISEE 2026</h3>
            <p className="mt-1 text-muted-foreground">
              Riduzione del 25% sulla tariffa di riferimento, di norma riconosciuta nel 2027 per
              l’ISEE 2026. Non si presenta domanda al Comune. Occorrono
              ISEE fino a 9.796 € (20.000 € con almeno quattro figli a carico)
              e utenza domestica intestata a un componente del nucleo ISEE.
            </p>
            {isCurrent(ISEE_2026_VALIDITY, now) && <p className="mt-2 text-muted-foreground">
              Hai già l’attestazione ISEE 2026 valida? Non serve una seconda DSU per il bonus.
              ARERA avverte che una DSU presentata dopo il 20 dicembre, con attestazione
              rilasciata a gennaio, può spostare il riconoscimento di un anno. Non è una
              scadenza per fare domanda al Comune.
            </p>}
            <div className="flex flex-wrap gap-x-4">
              <a className={LINK_CLASS} href={ARERA_WASTE_BONUS}>Come funziona il bonus (ARERA)</a>
              <a className={LINK_CLASS} href={INPS_ISEE}>Consulta la tua attestazione (INPS)</a>
            </div>
          </div>
          <div className="border-t border-border pt-3">
            <h3 className="font-semibold">Compostiera domestica e riduzione comunale</h3>
            <p className="mt-1 text-muted-foreground">
              L’avviso comunale indica il 2027 per il beneficio legato alla compostiera in comodato.
              Prima di inviare documenti o allegati, verifica il recapito nella pagina dell’Ufficio
              Protocollo: la PEC nel modulo non coincide con quella dell’avviso.
              Non sono confermate la disponibilità, la scadenza o la percentuale del 2027.
            </p>
            <div className="flex flex-wrap gap-x-4">
              <a className={LINK_CLASS} href={MUNICIPAL_COMPOST_NOTICE}>Avviso comunale sulla compostiera</a>
              <a className={LINK_CLASS} href={MUNICIPAL_PROTOCOL}>Recapiti ufficiali del Protocollo</a>
            </div>
          </div>
        </div>
      </details>}
      {(tariUpdated || isCurrent(TARI_PREVIOUS_VALIDITY, now)) && <div id="rifiuti-tari-2027" className="mb-4 border-t border-border pt-3">
        <h3 className="text-sm font-semibold">TARI 2027: tariffe definitive non confermate</h3>
        {tariUpdated ? <>
          <p className="mt-1 text-sm text-muted-foreground">
            Secondo il Lametino, il 28 dicembre il Consiglio ha confermato provvisoriamente le tariffe 2026
            (14 favorevoli e 8 contrari).
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Al 30 dicembre sul portale del MEF non risultano delibere TARI 2027 di Lamezia.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Il testo definitivo non è stato verificato. Per importo e scadenza vale l’avviso
            di pagamento del Comune.
          </p>
        </> : <>
          <p className="mt-1 text-sm text-muted-foreground">
            Il 26 novembre la Giunta ha proposto al Consiglio di mantenere per ora le tariffe 2026.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Al 12 dicembre sul portale del MEF non risultano delibere TARI 2027 di Lamezia.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Per importo e scadenza vale l’avviso di pagamento del Comune.
          </p>
        </>}
        <div className="flex flex-wrap gap-x-4">
          <SourceLink className={LINK_CLASS} href={MUNICIPAL_TARI_PROPOSAL} now={now}>Proposta di Giunta n. 287</SourceLink>
          {tariUpdated && <a className={LINK_CLASS} href={TARI_COUNCIL_REPORT}>Resoconto del Consiglio (il Lametino)</a>}
          <a className={LINK_CLASS} href={MEF_TARI_2027}>Verifica le delibere 2027 (MEF)</a>
        </div>
      </div>}
      <h3 id="waste-collection-data" className="scroll-mt-24 border-t border-border pt-3 text-sm font-semibold">Dati sulla raccolta</h3>
      <p className="mt-2 text-sm text-foreground">
        <strong className="text-base">{percent.format(waste.current.percent)}% di raccolta differenziata nel {waste.current.year}</strong>
        {" "}secondo il Catasto ISPRA, contro il {percent.format(waste.previous.percent)}% nel {waste.previous.year}.
      </p>
      <p className="mt-1 max-w-prose text-sm text-muted-foreground">
        Nel {waste.current.year}: {tonnes.format(waste.current.separatedTonnes)} t differenziate su{" "}
        {tonnes.format(waste.current.urbanTonnes)} t di rifiuti urbani.
        Non usare il dato del gestore per prolungare la serie ISPRA: i criteri
        di calcolo non sono documentati come equivalenti.
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Verificato il <time dateTime={waste.retrievedOn}>{sourceDate.format(new Date(waste.retrievedOn))}</time>.
      </p>
      {ispraWasteComparisonAvailable && <div className="mt-3 rounded-lg border border-border p-3" aria-labelledby="waste-territorial-comparison">
        <h4 id="waste-territorial-comparison" className="scroll-mt-24 text-sm font-semibold">Confronto {comparison.years.join("–")}</h4>
        <p className="mt-1 text-sm text-muted-foreground">
          Quota della raccolta differenziata sul totale dei rifiuti urbani. Variazione di Lamezia: {deltaPercent.format(Math.round((waste.current.percent - waste.previous.percent) * 10) / 10)} punti percentuali.
        </p>
        <table className="mt-2 w-full table-fixed text-sm" aria-labelledby="waste-territorial-comparison">
          <thead>
            <tr className="border-b border-border text-left">
              <th scope="col" className="w-1/2 py-2 pr-1">Territorio</th>
              {comparison.years.map(year => <th scope="col" key={year} className="py-2 text-right tabular-nums">{year}</th>)}
            </tr>
          </thead>
          <tbody>
            {[{ level: "municipality", name: "Lamezia Terme", values: [waste.previous, waste.current] }, ...comparison.areas].map(area => (
              <tr key={area.level} className="border-b border-border last:border-b-0">
                <th scope="row" className="py-2 pr-1 text-left font-medium">{area.name}</th>
                {area.values.map(value => (
                  <td key={value.year} className="py-2 text-right tabular-nums">{comparisonPercent.format(value.percent)}%</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-muted-foreground">
          Quote territoriali, non medie comunali. ISPRA 442/2026 · consultato il <time dateTime={comparison.checkedOn}>{sourceDate.format(new Date(comparison.checkedOn))}</time>.
        </p>
        <a className={LINK_CLASS} href={comparison.reportUrl + "#page=" + comparison.territorialTable.pdfPage}>
          Rapporto ISPRA 2026 · tabella 2.15 <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        <details className="border-t border-border">
          <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-primary">Fonti e metodo</summary>
          <p className="text-sm text-muted-foreground">
            Valori arrotondati a un decimale per il confronto. Le quote sono rapporti tra quantità complessive.
            La provincia include Lamezia. Il Rapporto è stato presentato il 15 dicembre 2026.
          </p>
        </details>
      </div>}
      <ul className="mt-2">
        <li>
          <a
            className={LINK_CLASS}
            href={waste.sourceUrl}
          >
            Serie comunale nel Catasto ISPRA
            <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
          </a>
        </li>
        <li>
          <a
            className={LINK_CLASS}
            href={WASTE_OPERATOR_REPORT}
          >
            Relazione Multiservizi 2025 (PDF)
            <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
          </a>
        </li>
      </ul>
    </section>
  );
}
