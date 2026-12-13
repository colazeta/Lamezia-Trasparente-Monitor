import { useListThemes } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { ThemeCard } from "@/components/theme/ThemeCard";
import "./servicePaths.css";

const paths = [
  ["/proposte-civiche", "Cosa propongono i cittadini?", "Proposte civiche"],
  [
    "/promessometro",
    "Che cosa proponeva il sindaco nel 2025?",
    "Programma del sindaco",
  ],
  ["/delibere", "Quali decisioni hanno preso Giunta e Consiglio?", "Delibere"],
  ["/albo/", "Quali atti ha pubblicato il Comune?", "Albo pretorio"],
];

export function Themes() {
  const {
    data: themes,
    isLoading,
    isError,
  } = useListThemes(undefined, {
    query: { queryKey: ["/api/themes"], retry: false },
  });
  const available =
    !isError &&
    Array.isArray(themes) &&
    themes.every(
      (theme) =>
        theme &&
        typeof theme.title === "string" &&
        Number.isFinite(Date.parse(theme.updatedAt)),
    );

  return (
    <CivicDirectory
      section="Osservatorio civico"
      title="Temi monitorati"
      description="Segui le vicende della città attraverso atti, decisioni e contratti."
      related={{ label: "Mappa del sito", href: "/guida" }}
    >
      <div data-tour="themes-filter">
        {isLoading ? (
          <p role="status">Caricamento dei temi…</p>
        ) : available && themes.length ? (
          <div
            data-tour="themes-list"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
          >
            {themes.map((theme) => (
              <ThemeCard key={theme.id} theme={theme} />
            ))}
          </div>
        ) : (
          <>
            <p role="status" className="mb-4 text-muted-foreground">
              {available
                ? "Nessun tema pubblicato."
                : "L’elenco dei temi monitorati non è disponibile."}{" "}
              Puoi consultare direttamente queste sezioni.
            </p>
            <nav
              aria-label="Percorsi per argomento"
              className="service-paths"
              data-tour="themes-list"
            >
              {paths.map(([href, question, label]) => (
                <Link key={href} href={href}>
                  <strong>{question}</strong>
                  <span>{label}</span>
                  <ArrowRight size={19} aria-hidden="true" />
                </Link>
              ))}
            </nav>
          </>
        )}
      </div>
    </CivicDirectory>
  );
}
