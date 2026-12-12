import { Link } from "wouter";
import { CalendarClock, Map } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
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
      ["Note legali", "/note-legali"],
      ["Chi siamo", "/chi-siamo"],
    ],
  },
  {
    label: "Partecipa",
    links: [
      ["Accesso civico", "/accesso-civico"],
      ["Proposte civiche", "/proposte-civiche"],
      ["Segnalazioni", "/segnalazioni"],
      ["Contatti", "/contatti"],
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/45 text-foreground">
      <div className="civic-wrap py-10">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          <div className="col-span-full space-y-4 lg:col-span-2">
            <Link
              href="/"
              className="civic-identity"
              aria-label="Torna alla pagina iniziale"
            >
              <LogoMark />
              <span>
                Lamezia<span>Trasparente</span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              Progetto civico indipendente gestito da cittadini. Non è un sito
              istituzionale e non ha alcun legame con il Comune di Lamezia
              Terme.
            </p>
            <Link
              href="/guida"
              className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
            >
              <Map size={18} aria-hidden="true" /> Mappa del sito
            </Link>
          </div>

          {FOOTER_GROUPS.map((group) => (
            <div
              key={group.label}
              className="space-y-2 max-sm:[&:nth-child(2)]:col-span-full"
            >
              <h2 className="text-base font-semibold text-foreground">
                {group.label}
              </h2>
              <ul className="text-sm text-muted-foreground">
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

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row sm:items-center">
          <CalendarClock
            className="h-5 w-5 shrink-0 text-foreground"
            aria-hidden="true"
          />
          <p>
            {MONITORING_FOOTER_NOTICE}{" "}
            <Link
              href="/metodologia"
              className="font-medium text-primary underline underline-offset-4"
            >
              Metodologia
            </Link>
          </p>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground md:pr-14 md:flex-row md:items-center">
          <p>
            © {new Date().getFullYear()} Iniziativa Civica Lamezia Terme. Dati
            da fonti pubbliche, con i limiti indicati nelle singole sezioni.
          </p>
          <Link
            href="/redazione"
            className="inline-flex min-h-11 items-center underline-offset-4 hover:underline lg:min-h-9"
          >
            Area redazione
          </Link>
        </div>
      </div>
    </footer>
  );
}
