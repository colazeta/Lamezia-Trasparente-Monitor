import { CivicReader, Chapter, ReaderScope } from "./CivicReader";
import { Link } from "wouter";
import {
  MONITORING_START_LABEL,
  MONITORING_METHODOLOGY_PARAGRAPHS,
} from "@/lib/monitoring";
import { PageMeta } from "@/components/seo/PageMeta";

import { SECONDARY_SOURCES_POLICY } from "@/content/secondarySourcesPolicy";
import {
  METHODOLOGY_CHANGE_CATEGORIES,
  METHODOLOGY_CHANGE_IMPACTS,
  METHODOLOGY_CHANGELOG_ENTRIES,
  METHODOLOGY_CHANGELOG_FORMAT_FIELDS,
} from "@/content/methodologyChangelog";

const METHOD_STEPS = [
  {
    title: "Raccolta dalle fonti pubbliche",
    text: "Il sito acquisisce atti, feed e dataset da portali pubblici del Comune o da banche dati nazionali. Quando possibile conserva il collegamento alla fonte ufficiale o al documento originale.",
  },
  {
    title: "Normalizzazione minima",
    text: "Date, importi, CIG, CUP, categorie e stati vengono uniformati per rendere i contenuti cercabili e confrontabili. La normalizzazione non modifica il significato del documento di partenza.",
  },
  {
    title: "Estrazione prudente",
    text: "Quando un campo non è strutturato, il sistema può estrarlo dal testo dell'atto con regole conservative. Questi dati sono marcati come estratti o da verificare e devono essere controllati sulla fonte.",
  },
  {
    title: "Arricchimento civico",
    text: "Collegamenti tra atti, temi, geocodifiche, cronologie e categorie servono a migliorare la consultazione. Sono arricchimenti tecnici e non sostituiscono gli atti ufficiali.",
  },
  {
    title: "Indicatori interpretativi",
    text: "Gli indicatori sintetizzano ricorrenze o possibili aree di attenzione, per esempio concentrazione, rotazione debole, documentazione mancante o ritardi amministrativi. Sono segnali da verificare, non conclusioni accusatorie.",
  },
];

const DATA_STATUSES = [
  {
    label: "Ufficiale",
    text: "dato pubblicato da un ente o da una piattaforma istituzionale, riportato con link alla fonte quando disponibile.",
  },
  {
    label: "Estratto",
    text: "dato ricavato da feed, file o testo ufficiale tramite parser e regole documentate; richiede controllo sul documento originale in caso di uso sensibile.",
  },
  {
    label: "Arricchito",
    text: "dato integrato con categorie, collegamenti, coordinate o normalizzazioni per rendere più chiara la consultazione pubblica.",
  },
  {
    label: "Interpretativo",
    text: "indicatore o sintesi civica che aiuta a leggere fenomeni amministrativi, senza attribuire responsabilità o provare irregolarità.",
  },
];

export function Metodologia() {
  return (
    <>
      <PageMeta
        title="Metodologia di monitoraggio civico"
        description="Criteri, cautele e stato dei dati usati per leggere gli indicatori civici senza considerarli prove di irregolarità o illeciti."
        path="/metodologia"
      />
      <CivicReader
        title="Metodo del monitoraggio civico"
        intro="Come raccogliamo i dati, quali periodi coprono e cosa si può dedurre dagli indicatori."
      >
        <Chapter
          id="avvio-monitoraggio"
          title="Inizio e frequenza del monitoraggio"
          label="Avvio e frequenza"
        >
          <p>
            Il monitoraggio continuativo parte dal{" "}
            <strong>{MONITORING_START_LABEL}</strong>. Da questa data il sistema
            controlla periodicamente le fonti pubbliche disponibili. La
            frequenza effettiva dipende sia dai controlli automatici del sito
            sia dalla pubblicazione dei dati da parte degli enti titolari.
          </p>
          <ReaderScope
            findItems={[
              "Processo di raccolta, normalizzazione, estrazione e arricchimento civico.",
              "Distinzione tra dati ufficiali, estratti, arricchiti e interpretativi.",
              "Regole per leggere indicatori come segnali da verificare.",
            ]}
            missingItems={[
              "Esempi più dettagliati, quando le fonti lo consentiranno.",
              "Aggiornamento continuo del registro metodologico.",
              "Revisione periodica dei criteri e delle sezioni basate sui dati.",
            ]}
            sourceLimit="Il metodo non sostituisce verifiche amministrative, giornalistiche, giuridiche o contabili. Serve a mantenere tracciabilità e prudenza nella consultazione."
          />
        </Chapter>
        <Chapter
          id="copertura"
          title="Copertura temporale e limiti di recupero"
          label="Copertura e limiti"
        >
          {MONITORING_METHODOLOGY_PARAGRAPHS.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </Chapter>
        <Chapter
          id="processo"
          title="Processo di trattamento dei dati"
          label="Trattamento dei dati"
        >
          {METHOD_STEPS.map((step, index) => (
            <div key={step.title} className="reader-step">
              <span aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </div>
          ))}
        </Chapter>
        <Chapter
          id="stati-informativi"
          title="Stato informativo: ufficiale, estratto, arricchito, interpretativo"
          label="Stato dei dati"
        >
          <dl className="reader-terms">
            {DATA_STATUSES.map((status) => (
              <div key={status.label}>
                <dt>{status.label}</dt>
                <dd>{status.text}</dd>
              </div>
            ))}
          </dl>
        </Chapter>
        <Chapter
          id="fonti-secondarie"
          title={SECONDARY_SOURCES_POLICY.title}
          label="Fonti secondarie"
        >
          <p>{SECONDARY_SOURCES_POLICY.summary}</p>
          {SECONDARY_SOURCES_POLICY.steps.map((step) => (
            <div key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
          <p className="reader-note">{SECONDARY_SOURCES_POLICY.civicUse}</p>
        </Chapter>
        <Chapter
          id="criteri-indicatori"
          title="Come leggere gli indicatori"
          label="Indicatori"
        >
          <p>
            Gli indicatori sono costruiti per aiutare cittadine, cittadini,
            giornalisti, associazioni e amministratori a individuare temi da
            approfondire. Esempi di lettura prudente sono: concentrazione di
            affidamenti, ricorrenza di fornitori, rotazione debole, scostamenti
            temporali, assenza di allegati, documentazione mancante o necessità
            di ulteriore verifica.
          </p>
          <p>
            Un indicatore non è una diagnosi giuridica o investigativa. Non è
            prova di illegalità, corruzione, favoritismo, collusione o
            infiltrazione criminale. Prima di trarre conclusioni occorre
            consultare le fonti ufficiali, verificare il contesto amministrativo
            e, se necessario, chiedere chiarimenti con strumenti formali come
            l'accesso civico.
          </p>
        </Chapter>
        <Chapter
          id="promessometro-metodo"
          title="Promessometro amministrativo"
          label="Promessometro"
        >
          <p>
            Le schede sintetizzano il programma elettorale 2025 di Mario
            Murone e delle liste collegate. Le azioni verificabili separatamente
            hanno schede distinte. Le ripetizioni sono riunite e le ipotesi sono
            segnalate. Il conteggio dipende da queste scelte redazionali.
            Ogni scheda rimanda alla pagina del programma e suggerisce quali
            documenti cercare per verificare l’attuazione.
          </p>
          <p>
            La luce di ogni proposta cresce con il documento più concreto che
            abbiamo trovato. Prima c’è il solo programma, poi le linee di
            mandato approvate dal Consiglio comunale il 9 settembre 2025, le
            discussioni e i documenti di programmazione, gli atti e i risultati
            osservati. Nessun passo dimostra gli altri: una delibera, un
            contratto o un comunicato non bastano per dire che una promessa è
            stata mantenuta.
          </p>
          <p>
            Gli stati sono descrittivi e non costituiscono giudizi politici,
            accuse o prove di irregolarità. Assenza di atti collegati, atti solo
            di indirizzo o avanzamento non verificabile sono bisogni di verifica
            documentale da approfondire sulle fonti ufficiali.
          </p>
        </Chapter>
        <Chapter id="registro-metodologico" title="Registro metodologico">
          <p>
            Le modifiche rilevanti al metodo sono annotate in un registro
            che conserva le versioni precedenti. Il registro serve a ricostruire quando cambia una regola
            di lettura, una fonte o una classificazione, distinguendo questi
            casi dalla manutenzione ordinaria del sito. Non introduce
            valutazioni sull'operato di enti, persone o soggetti citati negli
            atti pubblici.
          </p>
          <details>
            <summary>Formato minimo di ogni voce</summary>
            <ul>
              {METHODOLOGY_CHANGELOG_FORMAT_FIELDS.map((field) => (
                <li key={field}>{field}</li>
              ))}
            </ul>
          </details>
          <details>
            <summary>Categorie metodologiche</summary>
            <dl className="reader-terms">
              {Object.entries(METHODOLOGY_CHANGE_CATEGORIES).map(
                ([key, category]) => (
                  <div key={key}>
                    <dt>{category.label}</dt>
                    <dd>{category.description}</dd>
                  </div>
                ),
              )}
            </dl>
          </details>
          <h3>Voci registrate</h3>
          {METHODOLOGY_CHANGELOG_ENTRIES.map((entry) => {
            const category = METHODOLOGY_CHANGE_CATEGORIES[entry.category];
            const impact = METHODOLOGY_CHANGE_IMPACTS[entry.historicalImpact];
            return (
              <article key={entry.version}>
                <div className="reader-version">
                  {entry.version} ·{" "}
                  <time dateTime={entry.date}>
                    {new Date(entry.date).toLocaleDateString("it-IT", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                      timeZone: "UTC",
                    })}
                  </time>{" "}
                  · {category.label}
                </div>
                <h4 className="mt-1 mb-3 font-semibold">{entry.title}</h4>
                <p>{entry.description}</p>
                <details>
                  <summary>Ambito e impatto storico</summary>
                  <p>
                    <strong>Ambito:</strong> {entry.scope}
                  </p>
                  <p>
                    <strong>Nota interpretativa:</strong> {entry.whyItMatters}
                  </p>
                  <p>
                    <strong>Impatto storico:</strong> {impact.label}.{" "}
                    {impact.description}
                  </p>
                  <p>
                    <strong>Confine con manutenzione ordinaria:</strong>{" "}
                    {entry.maintenanceBoundary}
                  </p>
                </details>
                {entry.references.length > 0 && (
                  <p>
                    <strong>Riferimenti:</strong>{" "}
                    {entry.references.map((reference, index) => (
                      <span key={reference.href}>
                        {index > 0 ? ", " : null}
                        <a
                          href={reference.href}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {reference.label}
                        </a>
                      </span>
                    ))}
                  </p>
                )}
              </article>
            );
          })}
        </Chapter>
        <Chapter
          id="qualita"
          title="Controlli di qualità e tracciabilità"
          label="Controlli di qualità"
        >
          <ul>
            {[
              "I record pubblici mantengono, quando disponibile, il link alla fonte o al documento originale.",
              "Le pagine di dettaglio privilegiano collegamenti descrittivi e date di aggiornamento quando presenti nei dati.",
              "Le informazioni estratte o arricchite sono trattate come supporto alla consultazione, non come sostituzione della fonte ufficiale.",
              "Eventuali errori o dati obsoleti possono essere segnalati e corretti mantenendo la distinzione tra fonte, estrazione e interpretazione.",
            ].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Chapter>
        <Chapter id="cautele" title="Cautele essenziali">
          <p>
            Usa i dati come punto di partenza per verifica civica e confronto
            documentale. Le visualizzazioni pubbliche possono evidenziare red
            flag amministrative, ma non formulano accuse e non accertano
            condotte illecite.
          </p>
          <p>
            Vedi anche <Link href="/fonti-dati">Fonti dati</Link> e{" "}
            <Link href="/note-legali">
              Note legali e cautele interpretative
            </Link>
            .
          </p>
          <p className="reader-note">
            Lumera è un progetto civico indipendente gestito da cittadini. Non è
            un sito istituzionale e non ha alcun legame con il Comune di Lamezia
            Terme. Tutti i dati sono raccolti da fonti pubbliche o dichiarati
            come estratti, arricchiti o da verificare.
          </p>
        </Chapter>
      </CivicReader>
    </>
  );
}
