import { SectionCover } from "@/components/layout/SectionCover";
import { Link } from "wouter";
import { ArrowRight, ExternalLink } from "lucide-react";
import "./civicWorkforce.css";
import {
  MACCHINA_COMUNALE_SECONDARY_SOURCE_APPLICATION,
} from "@/content/secondarySourcesPolicy";

import { publicAdministrativeSignals } from "@/data/macchinaComunale";
import dotazioneComunale from "@/data/macchinaComunaleDotazione.json";
import { SourceLink } from "@/components/civic/SourceLink";
import { daysAfter, isCurrent, UNCONFIRMED_SIGNAL_DAYS } from "@/lib/scadenze";

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Europe/Rome",
  }).format(date);
}

function OrganicoComunale() {
  const { observationDate, filledPositions, revisedEstablishment, source } =
    dotazioneComunale;
  const vacantPositions = revisedEstablishment - filledPositions;
  const vacancyRate = new Intl.NumberFormat("it-IT", {
    style: "percent",
    maximumFractionDigits: 2,
  }).format(vacantPositions / revisedEstablishment);
  const localDate = new Intl.DateTimeFormat("it-IT", {
    dateStyle: "long",
    timeZone: "Europe/Rome",
  });
  const formatLocalDate = (iso: string) => {
    const date = localDate.format(new Date(iso));
    return date.startsWith("1 ") ? date.replace("1 ", "1° ") : date;
  };

  return (
    <section
      aria-labelledby="dotazione-comunale-heading"
      id="dotazione-comunale"
    >
      <p className="work-flag">
        Dato comunale ·{" "}
        <time dateTime={observationDate}>
          {formatLocalDate(observationDate)}
        </time>
      </p>
      <h2 id="dotazione-comunale-heading">
        Posti coperti e vacanti nel Comune
      </h2>
      <dl className="work-staff">
        {[
          ["Posti coperti", filledPositions],
          ["Dotazione aggiornata", revisedEstablishment],
          ["Posti vacanti", vacantPositions],
        ].map(([label, total]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{total}</dd>
          </div>
        ))}
      </dl>
      <div className="work-bar" aria-hidden="true">
        <span
          style={{
            width: (100 * filledPositions) / revisedEstablishment + "%",
          }}
        />
      </div>
      <p>
        <strong>
          {vacantPositions} posti vacanti ({vacancyRate})
        </strong>
        : {filledPositions} coperti al {formatLocalDate(observationDate)} sui{" "}
        {revisedEstablishment} della dotazione del{" "}
        {formatLocalDate(source.actDate)}.
      </p>
      <p>
        Totale del Comune. Non indica il personale oggi in servizio o i posti nei
        singoli uffici.
      </p>
      <SourceLink href={source.url}>
        Delibera n. 301, allegato {source.annex}
        <ExternalLink aria-hidden="true" size={16} />
      </SourceLink>
    </section>
  );
}

function HiringPlan() {
  return (
    <section aria-labelledby="piano-assunzioni-heading" id="piano-assunzioni">
      <p className="work-flag">
        Atto ufficiale · <time dateTime="2026-12-04">4 dicembre 2026</time>
      </p>
      <h2 id="piano-assunzioni-heading">Assunzioni previste dal Comune</h2>
      <p>
        <strong>28 posti a tempo indeterminato nel 2027</strong> e{" "}
        <strong>9 nel 2028</strong> (PIAO 2026–2028, sezione 3.3, allegati D e F).
      </p>
      <p>
        Per la <strong>vigilanza</strong>, nei totali sono inclusi{" "}
        <strong>4 posti da agente nel 2027</strong> e{" "}
        <strong>4 nel 2028</strong>. Nel 2027 sono previsti anche un ispettore e
        un funzionario di vigilanza esperto informatico.
      </p>
      <p>
        Sono posti programmati, non bandi aperti o assunzioni concluse.
      </p>
      <div className="work-links">
        <SourceLink href={dotazioneComunale.source.url}>
          Delibera n. 301 e allegati{" "}
          <ExternalLink aria-hidden="true" size={16} />
        </SourceLink>
        <a href="https://www.delibo.it/lamezia-terme-079160/delibere/variazione-al-piao-2026-2028-approvazione-modifica-alla-sottosezione-3-z30tekfSVs3q3Eqb">
          Testo archiviato della delibera{" "}
          <ExternalLink aria-hidden="true" size={16} />
        </a>
      </div>
    </section>
  );
}

function AdministrativeSources() {
  const signals = publicAdministrativeSignals.filter(({ source }) =>
    isCurrent({ until: daysAfter(source.publishedAt, UNCONFIRMED_SIGNAL_DAYS) }),
  );
  if (!signals.length) return null;
  return (
    <section aria-labelledby="segnali-pubblici" className="work-block">
      <h2 id="segnali-pubblici">Segnali pubblici da verificare</h2>
      <p>
        Notizie da verificare. Non entrano nei conteggi finché non le conferma una
        fonte ufficiale.
      </p>
      {signals.map((signal) => (
        <article className="work-story" key={signal.id}>
          <div className="work-byline">
            <time dateTime={signal.source.publishedAt}>
              {formatDate(signal.source.publishedAt)}
            </time>
            <span>Da verificare con fonte primaria</span>
          </div>
          <div>
            <h3>{signal.title}</h3>
            <p>{signal.documentedFact}</p>
            <a href={signal.source.url} target="_blank" rel="noreferrer">
              Fonte giornalistica
              <ExternalLink aria-hidden="true" size={16} />
            </a>
            <details className="work-fold">
              <summary>Elementi riportati e verifiche</summary>
              <div className="work-split">
                <div>
                  <h4>Elementi riportati</h4>
                  <ul>
                    {signal.reportedElements.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4>Verifiche proporzionate</h4>
                  <ul>
                    {signal.verificationNeeds.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <h4>Uso civico prudente</h4>
              <p>{signal.civicUse}</p>
              <p>
                {signal.source.label}. Stato della fonte ·{" "}
                {signal.source.sourceType}, pubblicazione del{" "}
                {formatDate(signal.source.publishedAt)}.
              </p>
            </details>
          </div>
        </article>
      ))}
    </section>
  );
}

export function MacchinaComunale() {
  return (
    <div className="civic-wrap civic-workforce">
      <SectionCover section="chi-governa" title="Personale e assunzioni">
        <p>
          Quanti posti sono coperti e quali assunzioni ha programmato il
          Comune?
        </p>
        <Link href="/incarichimetro">
          Fornitori e incarichi <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </SectionCover>
      <div className="work-split work-official">
        <OrganicoComunale />
        <HiringPlan />
      </div>
      <AdministrativeSources />
      <section
        aria-labelledby="metodologia-macchina-comunale"
        className="work-block"
      >
        <details className="work-fold">
          <summary id="metodologia-macchina-comunale">
            Nota metodologica e limiti
          </summary>
          <div className="max-w-prose">
            <p>
              La pagina descrive organico e assunzioni a livello di tutto il
              Comune. Un dato mancante, non rintracciato o da
              verificare indica una esigenza di documentazione e non costituisce
              prova di negligenza, illecito, inefficienza individuale o
              responsabilità personale.
            </p>
            <p>
              La percentuale di posti vacanti è la differenza fra dotazione e
              posti coperti, divisa per la dotazione. Le due cifre hanno date
              diverse, indicate accanto.
            </p>
            <p>
              I dati vengono da PIAO, dotazione organica, piano dei fabbisogni e
              atti ufficiali pubblicati. Fonti giornalistiche o segnalazioni pubbliche possono
              orientare verifiche e richieste di accesso, ma restano escluse dai
              conteggi finché non sono riscontrate con documenti primari e vanno
              riesaminate, ritirate o declassate in caso di rettifiche, nuove
              fonti ufficiali o riscontro insufficiente.
            </p>

            <h3>Applicazione a questa pagina</h3>
            <ul>
              {MACCHINA_COMUNALE_SECONDARY_SOURCE_APPLICATION.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </details>
      </section>
      <nav
        className="work-links"
        aria-label="Strumenti per verificare le fonti"
      >
        <Link href="/accesso-civico">
          Chiedi un documento <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link href="/monitoraggio">
          Monitor civico <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link href="/fonti-dati">
          Fonti dati <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </nav>
    </div>
  );
}
