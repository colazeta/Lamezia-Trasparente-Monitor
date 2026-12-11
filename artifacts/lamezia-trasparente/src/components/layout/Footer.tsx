import { Link } from "wouter";
import { CalendarClock } from "lucide-react";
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
    <footer className="border-t border-border bg-sidebar text-sidebar-foreground">
      <div className="civic-wrap pt-10 pb-20 md:pb-10">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          <div className="col-span-full space-y-4 lg:col-span-2">
            <Link
              href="/"
              className="civic-identity"
              aria-label="Torna alla pagina iniziale"
            >
              <LogoMark mono />
              <span>
                <small>rendiamo</small>Lamezia
                <span className="!text-blue-300">Trasparente</span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-6 text-sidebar-foreground/80">
              Progetto civico indipendente gestito da cittadini. Non è un sito
              istituzionale e non ha alcun legame con il Comune di Lamezia
              Terme.
            </p>
          </div>

          {FOOTER_GROUPS.map((group) => (
            <div
              key={group.label}
              className="space-y-2 max-sm:[&:nth-child(2)]:col-span-full"
            >
              <h2 className="text-sm font-bold tracking-wider text-blue-200 uppercase">
                {group.label}
              </h2>
              <ul className="text-sm text-sidebar-foreground/85">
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

        <div className="mt-10 flex flex-col gap-2 border-t border-sidebar-border pt-6 text-sm text-sidebar-foreground/80 sm:flex-row sm:items-center">
          <CalendarClock
            className="h-5 w-5 shrink-0 text-blue-200"
            aria-hidden="true"
          />
          <p>
            {MONITORING_FOOTER_NOTICE}{" "}
            <Link
              href="/metodologia"
              className="font-medium text-sidebar-foreground underline underline-offset-4"
            >
              Metodologia
            </Link>
          </p>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-sidebar-border pt-6 text-sm text-sidebar-foreground/75 md:pr-14 md:flex-row md:items-center">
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
