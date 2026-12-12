import { ExternalLink } from "lucide-react";
import { CivicReader, Chapter, ReaderScope } from "./CivicReader";
import { Link } from "wouter";
import { PageMeta } from "@/components/seo/PageMeta";

const PRINCIPLES = [
  "Il sito è un progetto civico indipendente e non sostituisce comunicazioni, atti o banche dati istituzionali.",
  "Ogni informazione va ricondotta alla fonte originaria quando è disponibile un link ufficiale o un documento pubblico.",
  "Le sintesi redazionali, le categorie e gli indicatori sono strumenti di orientamento: aiutano a leggere fenomeni amministrativi, ma non stabiliscono responsabilità personali o illiceità.",
  "Le eventuali criticità devono essere trattate come segnali amministrativi che richiedono ulteriore verifica documentale e, se necessario, interlocuzione con l'ente competente.",
];

const CAUTIONS = [
  {
    title: "Indicatori come segnali, non come prove",
    text: "Concentrazione di affidamenti, ricorrenza di operatori, rotazione debole, importi ripetuti o documentazione mancante possono suggerire aree da approfondire. Non dimostrano illegalità, corruzione, favoritismo, collusione o infiltrazione criminale.",
  },
  {
    title: "Limiti di completezza",
    text: "Alcune fonti pubblicano dati con ritardi, campi incompleti o finestre di pubblicazione limitate. L'assenza di un documento su questo sito non implica necessariamente che il documento non esista o non sia disponibile altrove.",
  },
  {
    title: "Limiti degli arricchimenti",
    text: "Geocodifiche, classificazioni tematiche, estrazioni da testo e collegamenti tra atti sono arricchimenti tecnici. Possono contenere errori e devono essere verificati sui documenti ufficiali prima di qualsiasi uso pubblico o decisionale.",
  },
  {
    title: "Uso pubblico responsabile",
    text: "Chi riutilizza i dati dovrebbe citare le fonti, conservare il contesto, evitare conclusioni accusatorie e distinguere chiaramente tra dati ufficiali, dati estratti, dati arricchiti e interpretazioni civiche.",
  },
];

export function NoteLegali() {
  return (
    <>
      <PageMeta
        title="Note legali, cautele e riuso dei dati"
        description="Informazioni sulla natura indipendente del progetto, sulle cautele di lettura e sui riferimenti istituzionali per verificare le fonti ufficiali."
        path="/note-legali"
      />
      <CivicReader
        title="Note legali e cautele d’uso"
        intro="Come verificare le fonti e riutilizzare i dati nel rispetto dei loro limiti."
      >
        <Chapter id="natura-progetto" title="Natura del progetto">
          <p>
            rendiamoLameziaTrasparente è un'iniziativa civica indipendente. Non
            è un sito istituzionale, non rappresenta il Comune di Lamezia Terme
            e non produce certificazioni ufficiali. I contenuti servono a
            facilitare la consultazione pubblica, la partecipazione e il
            controllo democratico sull'amministrazione, nel rispetto delle fonti
            e del contesto.
          </p>
          <ul>
            {PRINCIPLES.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <ReaderScope
            findItems={[
              "Principi di uso responsabile delle informazioni pubblicate.",
              "Cautele su indicatori, completezza, arricchimenti e riuso pubblico.",
              "Rimandi a fonti istituzionali, metodologia e accesso civico.",
            ]}
            missingItems={[
              "Revisione legale umana prima di pubblicazioni più ampie o dati sensibili.",
              "Aggiornamento dei riferimenti se cambiano norme o fonti istituzionali.",
              "Ulteriori esempi di riuso corretto quando il portale crescerà.",
            ]}
            sourceLimit="Il sito facilita la consultazione ma non produce certificazioni ufficiali, valutazioni definitive su persone, uffici o condotte, né prove di illeciti."
          />
        </Chapter>
        <Chapter id="cautele" title="Cautele di lettura">
          {CAUTIONS.map(({ title, text }) => (
            <div key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </Chapter>
        <Chapter
          id="distinzioni"
          title="Distinzione tra dati e interpretazioni"
          label="Dati e interpretazioni"
        >
          <p>
            I dati ufficiali provengono da enti pubblici o piattaforme
            istituzionali. I dati estratti sono campi ricavati da documenti o
            feed ufficiali. I dati arricchiti aggiungono normalizzazioni,
            categorie, geocodifiche o collegamenti per migliorare la
            consultazione. Gli indicatori interpretativi sono sintesi costruite
            dal progetto per evidenziare possibili aree di attenzione
            amministrativa.
          </p>
          <p>
            Un indicatore interpretativo non accerta condotte illecite e non può
            essere usato come prova di illegalità, corruzione, favoritismo,
            collusione o infiltrazione criminale. Può soltanto suggerire che un
            tema richiede ulteriore verifica, confronto con la fonte ufficiale
            e, quando opportuno, richiesta di chiarimenti tramite strumenti
            civici come l'accesso civico.
          </p>
        </Chapter>
        <Chapter
          id="riuso"
          title="Prima di riutilizzare un dato"
          label="Riuso dei dati"
        >
          <p>
            Controlla la data di aggiornamento, apri la fonte collegata,
            verifica se il dato è ufficiale, estratto, arricchito o da
            verificare, e conserva sempre il contesto del documento originale.
          </p>
          <p>
            Consulta anche <Link href="/fonti-dati">Fonti dati</Link> e{" "}
            <Link href="/metodologia">Metodologia</Link>. Per segnalazioni
            formali o richieste documentali usa gli strumenti ufficiali
            dell'ente o la sezione{" "}
            <Link href="/accesso-civico">Accesso Civico</Link>.
          </p>
        </Chapter>
        <Chapter id="fonti-istituzionali" title="Riferimenti istituzionali">
          <p>
            Per il quadro normativo e gli obblighi di pubblicazione consulta
            sempre i siti istituzionali competenti. Il sito facilita la
            navigazione, ma le fonti ufficiali restano quelle pubblicate dagli
            enti titolari.
          </p>
          <ul>
            <li>
              <a
                href="https://www.normattiva.it/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2"
              >
                Normattiva — testi normativi vigenti
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href="https://www.anticorruzione.it/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2"
              >
                ANAC — trasparenza e contratti pubblici
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href="https://www.comune.lamezia-terme.cz.it/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2"
              >
                Comune di Lamezia Terme — sito istituzionale
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </Chapter>
      </CivicReader>
    </>
  );
}
