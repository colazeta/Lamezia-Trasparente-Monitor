import { ARCHIVE_EMAIL } from "@/lib/archiveContact";
import { Link } from "wouter";
import { ArrowUpRight, FileSearch, Megaphone, Scale3D } from "lucide-react";
import { CivicReader, Chapter } from "./CivicReader";
import { PageMeta } from "@/components/seo/PageMeta";


const CONTACT_PATHS = [
  {
    title: "Segnalazioni civiche",
    description:
      "Per proporre un tema di monitoraggio, indicare un dato da verificare o suggerire un approfondimento documentale.",
    href: "/segnalazioni",
    cta: "Vai alle segnalazioni",
    icon: Megaphone,
  },
  {
    title: "Accesso civico verso l'ente",
    description:
      "Per richieste formali di documenti, dati o chiarimenti agli uffici competenti, seguendo le indicazioni istituzionali.",
    href: "/accesso-civico",
    cta: "Consulta la guida",
    icon: FileSearch,
  },
  {
    title: "Note legali e riuso",
    description:
      "Per cautele di lettura, limiti delle informazioni e uso responsabile dei dati pubblicati dal progetto.",
    href: "/note-legali",
    cta: "Leggi le note legali",
    icon: Scale3D,
  },
];

export function Contatti() {
  return (
    <>
      <PageMeta
        title="Contatti"
        description="Come chiedere una rettifica, esercitare i diritti sui dati dell’archivio consiliare o rivolgersi al Comune."
        path="/contatti"
      />
      <CivicReader
        title="Contatti"
        intro="Scegli come contattare il progetto o chiedere un documento al Comune."
      >
        <Chapter id="canale-redazionale" title="Canale redazionale">
          <p>
            Per domande sulle sedute, correzioni o richieste sui tuoi dati,{" "}
            <a href="#privacy-archivio">scrivi al titolare dell’archivio</a>.
            Evita le segnalazioni pubbliche per questioni personali.
          </p>
        </Chapter>
        <Chapter id="percorsi" title="A chi rivolgersi">
          {CONTACT_PATHS.map(
            ({ href, icon: Icon, title, description, cta }) => (
              <Link key={href} href={href} className="reader-path">
                <Icon size={20} aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                  <small>{cta}</small>
                </div>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            ),
          )}
        </Chapter>
        <Chapter
          id="privacy-archivio"
          title="Privacy e rettifiche dell’archivio consiliare"
          label="Privacy e rettifiche"
        >
          <p className="reader-version">Informativa del 13 dicembre 2026</p>
          <p>
            Il titolare del trattamento è <strong>Giovanni Nicolazzo</strong>,
            Italia. Scrivi a{" "}
            <a href={`mailto:${ARCHIVE_EMAIL}`}>{ARCHIVE_EMAIL}</a> indicando la
            richiesta e, se possibile, la data della seduta o il numero d’Albo.{" "}
            <strong>Non inviare allegati</strong>, documenti d’identità, dati
            sensibili o informazioni su altre persone.
          </p>
          <h3>I tuoi diritti</h3>
          <p>
            Puoi chiedere accesso, rettifica, cancellazione, limitazione o
            rimozione dai risultati di ricerca. Il titolare valuta ogni
            richiesta e risponde senza ritardo, entro un mese dal ricevimento.
            In caso di richieste numerose o complesse può prorogare il termine
            di altri due mesi, spiegandone i motivi entro il primo mese. Puoi
            presentare reclamo al{" "}
            <a
              href="https://www.garanteprivacy.it/home/diritti/come-agire-per-tutelare-i-tuoi-dati-personali"
              rel="noreferrer"
            >
              Garante per la protezione dei dati personali
            </a>{" "}
            o rivolgerti al giudice.
          </p>
          <h3>Diritto di opposizione</h3>
          <p className="reader-note">
            Per motivi legati alla tua situazione puoi opporti in ogni momento
            ai trattamenti basati sul legittimo interesse. Il titolare deve
            interromperli, salvo motivi legittimi cogenti e prevalenti o
            necessità di accertare, esercitare o difendere un diritto in
            giudizio.
          </p>
          <details>
            <summary>Dati, fonti e basi giuridiche</summary>
            <p>
              L’<Link href="/archivio-sedute">archivio consiliare</Link> riporta
              dagli avvisi dell’Albo del Comune di Lamezia Terme organo, data
              prevista, riferimenti e ordine del giorno, con eventuali nomi e
              ruoli citati. La convocazione da sola non prova che la seduta si
              sia svolta. La ricerca avviene nel browser. Non prendiamo
              decisioni automatizzate sulle persone.
            </p>
            <p>
              Il legittimo interesse del titolare privato è rendere verificabili
              le convocazioni, correggere gli errori e proteggere il sito.
              Questa base vale solo per i dati necessari e se non prevalgono i
              diritti e gli interessi delle persone coinvolte (art. 6, par. 1,
              lett. f del{" "}
              <a
                href="https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX:02016R0679-20160504"
                rel="noreferrer"
              >
                GDPR
              </a>
              ).
            </p>
            <p>
              Scrivere è facoltativo. Il titolare usa recapito e messaggio per
              rispondere alle domande e verificare gli errori sulla stessa base.
              Per l’esercizio dei diritti adempie a un obbligo giuridico (art.
              6, par. 1, lett. c e artt. 12–22 GDPR). Senza riferimenti
              sufficienti potrebbe servire un chiarimento.
            </p>
            <p>
              Prima di acquisire verbali, trascrizioni o registrazioni occorre
              verificare le condizioni di trattamento e aggiornare questa
              informativa.
            </p>
          </details>
          <details>
            <summary>Conservazione, destinatari e trasferimenti</summary>
            <p>
              Gli avvisi restano visibili a tutti finché servono a ricostruire
              la cronologia. La consultazione non dà un diritto generale di{" "}
              <Link href="/note-legali#riuso">riuso</Link>. Le versioni
              precedenti possono persistere nella cronologia pubblica su{" "}
              <a
                href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
                rel="noreferrer"
              >
                GitHub
              </a>{" "}
              e in copie di terzi.
            </p>
            <p>
              Le richieste sono riservate al titolare e agli eventuali
              incaricati autorizzati. Per le pratiche il limite previsto è di
              365 giorni dalla registrazione, con eliminazione anticipata dei
              dati superflui. Eventuali obblighi di conservazione ulteriore
              richiedono una motivazione specifica.
            </p>
            <p>
              La posta passa per{" "}
              <a
                href="https://policies.google.com/privacy?hl=it"
                rel="noreferrer"
              >
                Google (Gmail)
              </a>
              . Per servire e proteggere il sito{" "}
              <a
                href="https://www.cloudflare.com/it-it/privacypolicy/"
                rel="noreferrer"
              >
                Cloudflare
              </a>{" "}
              può trattare indirizzo IP e dati tecnici di accesso. I fornitori
              possono trattare dati fuori dallo Spazio economico europeo, anche
              negli Stati Uniti. Le informative collegate descrivono le garanzie
              generali, tra cui decisioni di adeguatezza e clausole contrattuali
              standard. Restano da verificare i trasferimenti specifici, le
              garanzie applicabili e i tempi dei registri tecnici. Puoi chiedere
              al titolare informazioni e copia delle garanzie.
            </p>
          </details>
        </Chapter>
        <Chapter
          id="recapiti-ufficiali"
          title="Non usare questa pagina come fonte ufficiale"
          label="Comunicazioni formali"
        >
          <p>
            Per comunicazioni amministrative formali, verifiche sugli atti,
            protocolli o richieste che producono effetti verso l'ente, occorre
            usare i canali istituzionali indicati dal Comune o dagli uffici
            competenti. Questo progetto non protocolla istanze e non sostituisce
            risposte ufficiali.
          </p>
        </Chapter>
        <Chapter id="progetto" title="Informazioni sul progetto">
          <p>
            Per conoscere natura indipendente, limiti e responsabilità
            redazionale del portale, consulta la pagina Chi siamo.
          </p>
          <p>
            <Link href="/chi-siamo">Vai a Chi siamo</Link>
          </p>
        </Chapter>
      </CivicReader>
    </>
  );
}
