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
        description="Canali e percorsi distinti per contatti redazionali, segnalazioni civiche, accesso civico e note legali del progetto."
        path="/contatti"
      />
      <CivicReader
        title="Contatti"
        intro="La redazione non ha ancora un recapito pubblico verificato. Qui puoi scegliere come segnalare un problema o chiedere un documento al Comune."
      >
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
        <Chapter id="canale-redazionale" title="Canale redazionale">
          <p>
            Pubblichiamo i recapiti della redazione e le informazioni su chi
            gestisce il progetto solo dopo averli verificati. Al momento non
            possiamo indicare indirizzi email, numeri telefonici o nomi.
          </p>
          <p>
            Quando sarà disponibile un canale ufficiale del progetto,
            indicheremo chi tratta i messaggi, per quale scopo, entro quanto
            tempo ci si può attendere una risposta e con quali limiti.
          </p>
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
