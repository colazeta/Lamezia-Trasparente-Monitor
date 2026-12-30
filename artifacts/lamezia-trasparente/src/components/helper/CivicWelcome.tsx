import { X } from "lucide-react";
import { Link } from "wouter";
import { useCivicHelper } from "./CivicHelperContext";
import { Button } from "@/components/ui/button";

// Usato quando /api/helper/guide non è disponibile o non restituisce i punti.
// Tenuto allineato a helperContent.ts.
const FALLBACK_HIGHLIGHTS: { text: string }[] = [
  { text: "Contratti e appalti pubblici con importi e aggiudicatari (fonte ANAC)" },
  { text: "Atti fondamentali, delibere e albo pretorio del Comune" },
  { text: "Progetti PNRR: avanzamento lavori e risorse assegnate" },
  { text: "Segnalazioni civiche collegate ai dati" },
  { text: "Legalità e trasparenza: obblighi di pubblicazione e anticorruzione" },
];

export function CivicWelcome() {
  const { welcomeOpen, openAssistant, dismissWelcome, guideContents } =
    useCivicHelper();

  const highlights =
    guideContents?.welcomeHighlights && guideContents.welcomeHighlights.length > 0
      ? guideContents.welcomeHighlights
      : FALLBACK_HIGHLIGHTS;

  if (!welcomeOpen) return null;

  return (
    <div
      role="dialog"
      aria-labelledby="welcome-title"
      className="fixed inset-x-4 bottom-[max(1rem,calc(var(--civic-bar)+.75rem))] z-[161] mx-auto max-w-md rounded-[var(--corner-sheet)] border border-border bg-background p-5 shadow-lg sm:inset-x-auto sm:right-4 sm:left-auto sm:w-[26rem]"
    >
      <div className="flex items-start justify-between gap-4">
        <h2 id="welcome-title" className="title-block pt-2">
          Che cosa trovi qui
        </h2>
        <button
          type="button"
          onClick={dismissWelcome}
          className="-mr-2 grid size-11 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Chiudi"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      <ul className="mt-1 divide-y divide-border text-base leading-snug">
        {highlights.map(({ text }) => (
          <li key={text} className="py-2.5">
            {text}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild className="min-h-11 flex-1">
          <Link href="/guida" onClick={dismissWelcome}>
            Mappa del sito
          </Link>
        </Button>
        <Button variant="outline" className="min-h-11 flex-1" onClick={openAssistant}>
          Fai una domanda
        </Button>
      </div>
    </div>
  );
}
