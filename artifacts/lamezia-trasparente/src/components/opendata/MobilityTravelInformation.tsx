import { ExternalLink } from "lucide-react";
import { useEffect, useRef } from "react";
import { TemporaryRoadNotices } from "@/components/opendata/TemporaryRoadNotices";

const romeDay = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit",
});

// A dated excerpt for these holidays only. To renew it, read the operator’s
// current PDF and reconcile any notices before changing the dates or hours.
const verifiedDay = "2026-12-08";
const lastHoliday = "2027-01-01";

const holidayIntercity = {
  announcedOn: "2026-11-24",
  starts: "2026-12-18",
  ends: "2027-01-10",
  source: "https://www.trenitalia.com/it/intercity/collegamenti/intercity-roma-calabria.html",
  operator: "https://www.trenitalia.com/it.html",
} as const;

function HolidayIntercityNotice({ today }: { today: string }) {
  // Periodic services: use the operator’s calendar and hide after the final day.
  if (today < holidayIntercity.announcedOn || today > holidayIntercity.ends) return null;
  return (
    <section
      aria-labelledby="opendata-intercity-holidays"
      className="mt-2 max-w-prose rounded-lg border border-card-border bg-muted/50 p-3"
    >
      <h4 id="opendata-intercity-holidays" className="text-sm font-bold text-foreground">
        Intercity delle feste: fermata a Lamezia Centrale
      </h4>
      <p className="mt-1 text-sm text-muted-foreground">
        Fermata a Lamezia Terme Centrale in entrambe le direzioni dal{" "}
        <time dateTime={holidayIntercity.starts}>18 dicembre 2026</time> al{" "}
        <time dateTime={holidayIntercity.ends}>10 gennaio 2027</time>, in giorni alterni:
      </p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
        <li><strong className="text-foreground">IC 539 verso Reggio Calabria:</strong>{" "}
          giorni pari dal 18 al 30 dicembre, dispari dal 1° al 9 gennaio.</li>
        <li><strong className="text-foreground">IC 538 verso Roma Termini:</strong>{" "}
          giorni dispari dal 19 al 31 dicembre, pari dal 2 al 10 gennaio.</li>
      </ul>
      <p className="mt-2 text-sm text-muted-foreground">
        Orari e fermate possono variare: verifica la singola corsa prima di partire.
      </p>
      <ul className="mt-1 flex flex-col gap-x-4 sm:flex-row sm:flex-wrap">
        {[
          [holidayIntercity.source, "Calendario Intercity su Trenitalia"],
          [holidayIntercity.operator, "Cerca la tua corsa"],
        ].map(([href, label]) => (
          <li key={href}>
            <a
              className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              href={href}
            >
              {label}
              <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

const paolaWorks = {
  checked: "2026-12-10",
  starts: "2026-12-13",
  ends: "2027-01-27",
  source: "https://www.rfi.it/it/news-e-media/infomobilita/avvisi/2026/12/13/linea-paola---cosenza-.html",
  operator: "https://www.trenitalia.com/it.html",
} as const;

function PaolaRailWorksNotice({ today }: { today: string }) {
  // Show as advance information from verification through the last day in Rome.
  if (today < paolaWorks.checked || today > paolaWorks.ends) return null;
  return (
    <section
      aria-labelledby="opendata-paola-rail-works"
      className="mt-2 max-w-prose rounded-lg border border-card-border bg-muted/50 p-3"
    >
      <h4 id="opendata-paola-rail-works" className="text-sm font-bold text-foreground">
        Paola–Cosenza: bus al posto dei treni
      </h4>
      <p className="mt-1 text-sm text-muted-foreground">
        Dal <time dateTime={paolaWorks.starts}>13 dicembre 2026</time> al{" "}
        <time dateTime={paolaWorks.ends}>27 gennaio 2027</time> la tratta ferroviaria
        Paola–Cosenza è sospesa per lavori. Se da Lamezia prosegui verso Cosenza via Paola,
        verifica la corsa per il giorno del viaggio.
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        <strong className="text-foreground">A Paola si sale in via Nuova del Porto</strong>,
        davanti alla Capitaneria di Porto, a circa 200 m dalla stazione. I tempi del bus
        possono variare con il traffico.
      </p>
      <ul className="mt-1 flex flex-col gap-x-4 sm:flex-row sm:flex-wrap">
        {[
          [paolaWorks.source, "Fermate e orari dei bus (RFI)"],
          [paolaWorks.operator, "Controlla la corsa su Trenitalia"],
        ].map(([href, label]) => (
          <li key={href}>
            <a
              className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              href={href}
            >
              {label}
              <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-1 border-t border-card-border pt-2 text-sm text-muted-foreground">
        <strong className="text-foreground">Parti dall’aeroporto di Lamezia?</strong>{" "}
        Alcune corse Ferrovie della Calabria raggiungono Cosenza senza cambio a Paola.
        Controlla il giorno e la fermata di arrivo.
      </p>
      <a
        className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        href="https://web.ferroviedellacalabria.it/file/orari/sacal-cosenza.pdf"
      >
        Orari aeroporto–Cosenza (FdC, PDF)
        <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </section>
  );
}

// Albo 2026/4074, R.G. 2012, CUP C88H26000050004 / CIG BCB6301EA9.
const acquafreddaWorks = {
  published: "2026-12-11",
  publicationEnds: "2026-12-26",
  source: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/292392?p_p_state=pop_up",
} as const;

function AcquafreddaRoadWorks({ today }: { today: string }) {
  // Keep the link only while the original is in its official publication window.
  if (today < acquafreddaWorks.published || today > acquafreddaWorks.publicationEnds) return null;
  return (
    <details id="opendata-acquafredda-road-works" className="mt-3 rounded-lg border border-card-border px-3">
      <summary className="min-h-11 cursor-pointer content-center rounded-md text-sm font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
        Acquafredda: concluso l’intervento in via Borboni di Napoli
      </summary>
      <p className="max-w-prose text-sm text-muted-foreground">
        L’<time dateTime={acquafreddaWorks.published}>11 dicembre 2026</time> il Comune ha approvato
        lo stato finale dei lavori urgenti di messa in sicurezza dopo il maltempo del 7 febbraio,
        con i certificati di ultimazione e regolare esecuzione. Ha disposto la liquidazione
        di 97.977,29 euro IVA inclusa.
      </p>
      <p className="mt-1 text-sm text-muted-foreground">
        Non è un avviso sulla circolazione attuale.
      </p>
      <a
        className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        href={acquafreddaWorks.source}
      >
        Leggi la determina comunale n. 2012/2026
        <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </details>
  );
}

export function MobilityTravelInformation({ now = new Date() }: { now?: Date } = {}) {
  const travelHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // A shared fragment can arrive before this lazy route has rendered.
    const frame = window.requestAnimationFrame(() => {
      const heading = travelHeading.current;
      if (heading && window.location.hash === `#${heading.id}`) {
        heading.scrollIntoView({ block: "start" });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);
  const today = romeDay.format(now);
  const showHolidayExcerpt = verifiedDay <= today && today <= lastHoliday;
  return (
    <section
      aria-labelledby="opendata-travel-information"
      className="mb-6 rounded-xl border border-card-border bg-card p-4 sm:p-5"
    >
      <h2
        id="opendata-travel-information"
        className="scroll-mt-24 font-display text-lg font-bold text-foreground"
        ref={travelHeading}
        tabIndex={-1}
      >
        Orari e avvisi di viaggio
      </h2>
      <h3 className="mt-3 text-sm font-bold text-foreground">
        Autobus urbani e navetta aeroportuale
      </h3>
      <p className="mt-1 max-w-prose text-sm text-muted-foreground">
        Per la navetta aeroporto–stazione e le coincidenze con gli autobus
        urbani, verifica gli orari e gli avvisi di Lamezia Multiservizi,
        soprattutto nei festivi. I dati regionali consultati non coprono
        tutte le linee urbane e non bastano per calcolare le coincidenze.
      </p>
      {showHolidayExcerpt && (
        <p className="mt-2 max-w-prose rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
          <strong className="text-foreground">Navetta 90 a Natale e Capodanno:</strong>{" "}
          per il 25 dicembre 2026 e il 1° gennaio 2027, l’orario del gestore
          consultato l’<time dateTime={verifiedDay}>8 dicembre 2026</time> indica
          servizio ridotto dalle 07:15 alle 20:15. Prima di partire verifica
          gli avvisi del gestore e la singola corsa nel PDF.
        </p>
      )}
      <ul className="mt-1 flex flex-col gap-x-4 sm:flex-row sm:flex-wrap">
        {[
          ["https://www.lameziamultiservizi.it/wp-content/uploads/LINEA90.pdf", "Orari navetta 90 (PDF)"],
          ["https://www.lameziamultiservizi.it/trasporti/orari-e-linee/", "Consulta gli orari del gestore"],
        ].map(([href, label]) => (
          <li key={href}>
            <a
              className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              href={href}
            >
              {label}
              <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
            </a>
          </li>
        ))}
      </ul>
      <ul aria-label="Biglietti della navetta 90" className="mt-2 grid max-w-prose gap-2 text-sm text-muted-foreground">
        <li>
          <strong className="text-foreground">Solo navetta:</strong> biglietto urbano di Lamezia
          Multiservizi. In aeroporto lo trovi all’edicola/tabacchi. Se lo compri
          su MooneyGo, attivalo prima di salire.{" "}
          <a
            className="inline-flex min-h-11 items-center rounded-md font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            href="https://www.lameziamultiservizi.it/trasporti/biglietti-ed-abbonamenti/"
          >
            Guida del gestore
          </a>
        </li>
        <li>
          <strong className="text-foreground">Treno + navetta:</strong> cerca “Lamezia Terme
          Aeroporto” come partenza o destinazione. Trenitalia non vende il biglietto
          della sola navetta.{" "}
          <a
            className="inline-flex min-h-11 items-center rounded-md font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            href="https://www.trenitalia.com/it/regionale/collegamenti-regionale/lamezia-airlink.html"
          >
            Lamezia Airlink su Trenitalia
          </a>
        </li>
      </ul>
      <div className="mt-3 border-t border-card-border pt-3">
        <h3 className="text-sm font-bold text-foreground">
          Treni e bus sostitutivi
        </h3>
        <ul aria-label="Orari ferroviari e avvisi ufficiali" className="mt-1 flex flex-col gap-x-4 sm:flex-row sm:flex-wrap">
          {[
            ["https://www.trenitalia.com/it.html", "Cerca un treno per data"],
            ["https://iechub.rfi.it/ArriviPartenze/ArrivalsDepartures/Monitor?Arrivals=False&PlaceId=75&Search=", "Partenze in tempo reale da Lamezia Centrale"],
            ["https://www.trenitalia.com/it/informazioni/lavori-programmati.html?region-lp=calabria", "Avvisi Trenitalia per la Calabria"],
          ].map(([href, label]) => (
            <li key={href}>
              <a
                className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                href={href}
              >
                {label}
                <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
              </a>
            </li>
          ))}
        </ul>
        <PaolaRailWorksNotice today={today} />
        <HolidayIntercityNotice today={today} />
      </div>
      <section aria-labelledby="opendata-germaneto" className="mt-3 border-t border-card-border pt-3">
        <h3 id="opendata-germaneto" className="text-sm font-bold text-foreground">
          Da Lamezia verso Campus e Cittadella
        </h3>
        <p className="mt-1 max-w-prose text-sm text-muted-foreground">
          Cerca un regionale che fermi a Catanzaro RFI (non Catanzaro Lido). La stazione
          Germaneto di Ferrovie della Calabria è adiacente: da lì la Linea C ferma a
          Cittadella e Campus. L’orario della tratta Germaneto–Catanzaro Sala è in
          vigore dal <time dateTime="2026-12-09">9 dicembre 2026</time> e indica corse
          nei giorni feriali.
        </p>
        <p className="mt-1 max-w-prose text-sm text-muted-foreground">
          Controlla entrambi gli orari per il giorno del viaggio. La vicinanza delle
          due stazioni non garantisce la coincidenza; il percorso a piedi e la sua
          accessibilità non sono stati verificati.
        </p>
        <ul className="mt-1 flex flex-col gap-x-4 sm:flex-row sm:flex-wrap">
          {[
            ["https://iechub.rfi.it/ArriviPartenze/ArrivalsDepartures/Monitor?Arrivals=False&PlaceId=75&Search=", "Partenze RFI da Lamezia Centrale"],
            ["https://web.ferroviedellacalabria.it/file/orari/czsala-germaneto09122026.pdf", "Orari Linea C da Germaneto (PDF)"],
            ["https://www.regione.calabria.it/metropolitana-di-catanzaro-inaugurata-la-linea-c-occhiuto-diventa-realta-opera-attesa-da-decenni/", "Linea C e fermate sul sito della Regione"],
          ].map(([href, label]) => (
            <li key={href}>
              <a
                className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                href={href}
              >
                {label}
                <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
              </a>
            </li>
          ))}
        </ul>
      </section>
      <div id="opendata-airport-parking" className="mt-3 border-t border-card-border pt-3">
        <h3 className="text-sm font-bold text-foreground">Sosta all’aeroporto di Lamezia</h3>
        <dl className="mt-2 grid gap-2 sm:grid-cols-2">
          <div className="min-w-0 rounded-lg bg-muted/50 p-3">
            <dt className="text-sm font-semibold text-foreground">Accompagni o prendi un passeggero?</dt>
            <dd className="mt-1 text-sm text-muted-foreground">
              Per una fermata breve usa gli stalli blu Kiss &amp; Fly. Ai varchi:
              fino a 20 minuti gratuiti, per non più di tre accessi al giorno per veicolo.
              Se prevedi di superare il limite negli stalli blu, paga in anticipo secondo la segnaletica.
            </dd>
          </div>
          <div className="min-w-0 rounded-lg bg-muted/50 p-3">
            <dt className="text-sm font-semibold text-foreground">Devi aspettare o entrare in aerostazione?</dt>
            <dd className="mt-1 text-sm text-muted-foreground">
              Usa i parcheggi a pagamento P1 o P2. Consulta APCOA per tariffe e assistenza,
              anche per gli stalli riservati alle persone con disabilità o a mobilità ridotta.
            </dd>
          </div>
        </dl>
        <p className="mt-2 max-w-prose text-sm text-muted-foreground">
          Dal quarto transito, verifica subito sul sito APCOA se devi pagare.
        </p>
        <ul className="mt-1 flex flex-col gap-x-4 sm:flex-row sm:flex-wrap">
          {[
            ["https://sacal.it/it/services/parcheggio-lamezia-terme/", "Indicazioni SACAL sulla sosta"],
            ["https://www.apcoa.it/sosta-breve/sedi/lamezia-terme-airport", "Tariffe e assistenza P1/P2"],
            ["https://pagatransiti.lamezia.apcoa.it/it/", "Verifica il transito su APCOA"],
          ].map(([href, label]) => (
            <li key={href}>
              <a
                className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                href={href}
              >
                {label}
                <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <TemporaryRoadNotices />
      <AcquafreddaRoadWorks today={today} />
      <details className="mt-3 rounded-lg border border-card-border px-3" id="opendata-mobility-project-status">
        <summary className="min-h-11 cursor-pointer content-center rounded-md text-sm font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          Progetti di mobilità: a che punto sono
        </summary>
        <dl className="space-y-3 pb-2 text-sm text-muted-foreground">
          <div>
            <dt className="font-semibold text-foreground">Aeroporto di Lamezia: contratto di programma firmato</dt>
            <dd>
              ENAC e SACAL hanno firmato il <time dateTime="2026-12-17">17 dicembre 2026</time> il contratto di programma
              2025–2028. ENAC indica circa 159 milioni di euro di investimenti programmati per Lamezia,
              di cui circa 100 milioni da CIS Volare Calabria e soggetti terzi. La firma non documenta
              l’avvio dei lavori o una data di apertura; il decreto interministeriale di approvazione non è stato verificato.
            </dd>
            <dd><a className="inline-flex min-h-11 items-center text-primary underline" href="https://comunicati.enac.gov.it/it/announcement/show/enac-e-sacal-firmano-i-contratti-di-programma-2025-2028-per-gli-aeroporti-di-lamezia-terme-e-reggio-calabria-investimenti-per-adeguamenti-infrastrutturali-e-generale-miglioramento-operativo">Comunicato ENAC n. 65/2026</a></dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Percorsi pedonali attrezzati: progetto finanziato</dt>
            <dd>
              La Regione ha finanziato 4 milioni di euro e ha disposto la liquidazione di 400.000 euro di anticipo
              (CUP C85I26000050006). Il decreto non attesta l’incasso o l’avvio dei lavori.
            </dd>
            <dd><a className="inline-flex min-h-11 items-center text-primary underline" href="https://www.regione.calabria.it/wp-content/uploads/2026/09/Atto_Numero_14928_del_04-09-2026.pdf#page=9">Decreto regionale n. 14928</a></dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Aeroporto–Centrale e Nicastro–Terminal Colombo: proposta in valutazione</dt>
            <dd>
              La Regione indica un contributo massimo concedibile di 5,4 milioni di euro, non un finanziamento già assegnato.
              È un progetto distinto dai percorsi pedonali finanziati.
            </dd>
            <dd><a className="inline-flex min-h-11 items-center text-primary underline" href="https://calabriaeuropa.regione.calabria.it/programmazione-2021-2027/operazioni-di-importanza-strategica/nodi-intermodali-del-trasporto-pubblico-locale/comune-di-lamezia-terme/">Scheda del progetto su Calabria Europa</a></dd>
          </div>
        </dl>
      </details>
    </section>
  );
}
