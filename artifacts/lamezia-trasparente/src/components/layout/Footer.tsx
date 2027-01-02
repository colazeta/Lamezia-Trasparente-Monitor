import { Link } from "wouter";
import { ChevronDown } from "lucide-react";
import { LogoMark, LogoName } from "@/components/brand/Logo";
import { MONITORING_FOOTER_NOTICE } from "@/lib/monitoring";

const FOOTER_GROUPS = [
  {
    label: "Consulta",
    links: [
      ["Sedute e ordini del giorno", "/convocazioni"],
      ["Albo Pretorio", "/albo/"],
      ["Contratti pubblici", "/contratti"],
      ["PNRR", "/pnrr"],
      ["Open data", "/opendata"],
    ],
  },
  {
    label: "Verifica",
    links: [
      ["Fonti dati", "/fonti-dati"],
      ["Stato delle fonti", "/stato-monitoraggio"],
      ["Metodologia", "/metodologia"],
    ],
  },
  {
    label: "Partecipa",
    links: [
      ["Accesso civico", "/accesso-civico"],
      ["Proposte civiche", "/proposte-civiche"],
      ["Segnalazioni", "/segnalazioni"],
      ["Area redazione", "/redazione"],
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-border bg-background text-sm text-muted-foreground">
      <div className="civic-wrap py-4">
        <div className="relative">
          <div className="flex flex-col gap-2 md:flex-row md:justify-between md:gap-6 md:pr-24">
            <div>
              <Link
                href="/"
                className="civic-identity text-foreground max-md:mr-20 [&_svg]:size-7"
                aria-label="a Lumera, pagina iniziale"
              >
                <LogoMark />
                <LogoName />
              </Link>
              <p>
                <Link
                  href="/chi-siamo"
                  className="inline-flex min-h-11 items-center underline decoration-muted-foreground/50 underline-offset-4 hover:text-primary"
                >
                  <span className="sr-only">Chi siamo: </span>
                  Progetto civico indipendente dal Comune di Lamezia Terme.
                </Link>
              </p>
            </div>
            <nav
              aria-label="Informazioni sul sito"
              className="flex flex-wrap justify-between gap-x-4 font-medium text-foreground sm:justify-start sm:gap-x-6 md:mt-2.5 md:shrink-0 md:self-start [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:underline-offset-4 [&_a:hover]:underline"
            >
              <Link href="/guida">Mappa del sito</Link>
              <Link href="/note-legali">Note legali</Link>
              <Link href="/contatti">Contatti</Link>
            </nav>
          </div>
          <details className="group">
            <summary className="absolute right-0 top-0 inline-flex min-h-11 items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline md:top-2.5 [&::-webkit-details-marker]:hidden">
              <span>
                Altro
                <span className="sr-only"> sul progetto e sulle fonti</span>
              </span>
              <ChevronDown
                size={16}
                aria-hidden="true"
                className="group-open:rotate-180"
              />
            </summary>
            <div className="mt-4 grid gap-5 border-t border-border pt-5 sm:grid-cols-3 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
              <div className="space-y-3 leading-relaxed sm:col-span-3 lg:col-span-1">
                <p>{MONITORING_FOOTER_NOTICE}</p>
                <p>
                  Dati da fonti pubbliche, con i limiti indicati nelle singole
                  sezioni. Il sito è gestito da cittadini e non rappresenta il
                  Comune.
                </p>
                <p>
                  © {new Date().getFullYear()} Iniziativa Civica Lamezia Terme
                </p>
              </div>
              {FOOTER_GROUPS.map((group) => (
                <div key={group.label}>
                  <h2 className="mb-1 font-semibold text-foreground">
                    {group.label}
                  </h2>
                  <ul className="flex flex-wrap gap-x-5 sm:block">
                    {group.links.map(([label, href]) => (
                      <li key={href}>
                        <Link
                          href={href}
                          className="inline-flex min-h-11 items-center underline-offset-4 hover:underline lg:min-h-9"
                        >
                          {label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        </div>
      </div>
    </footer>
  );
}
