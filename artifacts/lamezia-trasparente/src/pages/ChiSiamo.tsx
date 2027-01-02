import { Link } from "wouter";
import { ArrowUpRight, BookOpen, FileSearch, Scale3D } from "lucide-react";
import { CivicReader, Chapter } from "./CivicReader";
import { PageMeta } from "@/components/seo/PageMeta";

const DOES = [
  "organizza collegamenti, schede e percorsi di lettura basati su documenti e dati pubblici disponibili;",
  "segnala limiti, aggiornamenti e cautele metodologiche quando i dati sono incompleti o richiedono verifica;",
  "aiuta cittadine, cittadini, associazioni e operatori civici a orientarsi tra fonti, atti e strumenti di partecipazione.",
];

const DOES_NOT = [
  "non è un sito istituzionale del Comune di Lamezia Terme e non sostituisce gli albi, i portali o gli uffici competenti;",
  "non certifica completezza, validità giuridica o aggiornamento ufficiale degli atti;",
  "non formula accuse, attribuzioni di responsabilità personale o conclusioni su illeciti: gli indicatori sono segnali da verificare sulle fonti.",
];

const PROJECT_LINKS = [
  {
    href: "/fonti-dati",
    label: "Fonti dati",
    description: "Origine, stato e limiti delle fonti pubbliche monitorate.",
    icon: BookOpen,
  },
  {
    href: "/metodologia",
    label: "Metodologia",
    description:
      "Metodo di raccolta, normalizzazione e lettura prudente degli indicatori.",
    icon: FileSearch,
  },
  {
    href: "/note-legali",
    label: "Note legali",
    description:
      "Cautele interpretative, riuso dei dati e distinzione dalle fonti ufficiali.",
    icon: Scale3D,
  },
];

export function ChiSiamo() {
  return (
    <>
      <PageMeta
        title="Chi siamo"
        description="’a Lumera, atlante vivo di Lamezia Terme. Ricerca indipendente, memoria della città e monitoraggio civico."
        path="/chi-siamo"
      />
      <CivicReader
        title="Chi siamo"
        intro="’a Lumera è un atlante vivo di Lamezia Terme, un progetto indipendente di ricerca e monitoraggio civico."
      >
        <Chapter
          id="natura-indipendente"
          title="Natura e responsabilità del progetto"
          label="Il progetto"
        >
          <p>
            Colleghiamo la memoria della città ai luoghi, ai dati e alle decisioni pubbliche.
          </p>
          <p>
            Nell’<Link href="/esplora/osservatorio">Osservatorio</Link> puoi verificare le analisi e
            <Link href="/opendata#ricerca"> scaricare i dati</Link> per le tue ricerche.
          </p>
          <p>
            Indichiamo fonti e limiti delle verifiche. Il progetto non rappresenta il Comune di Lamezia Terme.
          </p>
          <p>
            Lo <Link href="/stato-monitoraggio">stato delle fonti</Link> distingue i controlli dalle edizioni disponibili.
            In <Link href="/novita">Novità</Link> trovi gli aggiornamenti pubblicati.
          </p>
          <p>
            Non sono ancora disponibili informazioni verificate sulla
            composizione della redazione e sull’organizzazione del progetto.
            Pubblicheremo nomi e recapiti dei referenti solo dopo le necessarie
            verifiche e autorizzazioni.
          </p>
        </Chapter>
        <Chapter id="nome" title="Il nome">
          <p>
            In lametino la <Link href="/vocabolario?voce=lumera">lumera</Link> è
            la lucerna a olio, quella che si reggeva in mano. Nel segno ha la
            forma del Bastione di Malta.
          </p>
          <p>Fino a dicembre 2026 il sito si chiamava Lamezia Trasparente.</p>
        </Chapter>
        <Chapter id="cosa-fa" title="Cosa fa il portale">
          <ul>
            {DOES.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Chapter>
        <Chapter id="cosa-non-fa" title="Cosa non fa">
          <ul>
            {DOES_NOT.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Chapter>
        <Chapter
          id="fonti-comune"
          title="Rapporto con fonti pubbliche e Comune"
          label="Fonti e Comune"
        >
          <p>
            Le schede del portale rinviano, quando disponibili, a documenti,
            pagine o dataset pubblici. La verifica ufficiale resta sempre presso
            le fonti istituzionali competenti: questo progetto facilita la
            navigazione civica, ma non sostituisce pubblicazioni ufficiali,
            procedimenti amministrativi o risposte dell'ente.
          </p>
        </Chapter>
        <Chapter id="cautele" title="Cautele di lettura">
          <p>
            Pattern, ricorrenze e indicatori sono strumenti di orientamento
            civico. Non provano irregolarità e devono essere letti insieme a
            fonte, data di aggiornamento, contesto amministrativo e limiti
            documentati.
          </p>
        </Chapter>
        <Chapter id="rimandi" title="Pagine correlate">
          {PROJECT_LINKS.map(({ href, icon: Icon, label, description }) => (
            <Link key={href} href={href} className="reader-path">
              <Icon size={20} aria-hidden="true" />
              <div>
                <h3>{label}</h3>
                <p>{description}</p>
              </div>
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          ))}
        </Chapter>
        <Chapter id="contatti-rimando" title="Contatti e segnalazioni">
          <p>
            I canali di contatto, le segnalazioni civiche e le note legali sono
            tenuti separati per evitare ambiguità. Consulta la pagina contatti
            per scegliere il percorso appropriato.
          </p>
          <p>
            <Link href="/contatti">Vai ai contatti</Link>
          </p>
        </Chapter>
      </CivicReader>
    </>
  );
}
