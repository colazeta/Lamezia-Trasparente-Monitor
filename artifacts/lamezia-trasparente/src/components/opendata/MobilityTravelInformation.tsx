import { ExternalLink } from "lucide-react";
import { TemporaryRoadNotices } from "@/components/opendata/TemporaryRoadNotices";

export function MobilityTravelInformation() {
  return (
    <section
      aria-labelledby="opendata-travel-information"
      className="mb-6 rounded-xl border border-card-border bg-card p-4 sm:p-5"
    >
      <h2
        id="opendata-travel-information"
        className="font-display text-lg font-bold text-foreground"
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
      <p className="mt-2 max-w-prose rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
        <strong className="text-foreground">Navetta 90 nei festivi:</strong>{" "}
        a Natale, Capodanno, Pasqua e il 1° maggio il gestore indica servizio
        ridotto, dalle 07:15 alle 20:15. Controlla l’orario della corsa nella direzione che ti serve.
      </p>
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
      <div className="mt-3 border-t border-card-border pt-3">
        <h3 className="text-sm font-bold text-foreground">
          Treni e bus sostitutivi
        </h3>
        <p className="mt-1 max-w-prose text-sm text-muted-foreground">
          Per le variazioni programmate dei treni e gli eventuali bus
          sostitutivi, consulta gli avvisi ufficiali prima di partire.
        </p>
        <a
          className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          href="https://www.trenitalia.com/it/informazioni/lavori-programmati.html?region-lp=calabria"
        >
          Avvisi Trenitalia per la Calabria
          <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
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
    </section>
  );
}
