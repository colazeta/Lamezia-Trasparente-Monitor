import { Bot, BookOpen, CircleHelp, Info, X } from "lucide-react";
import { Link } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCivicHelper } from "./CivicHelperContext";

/** Keep help within reach without covering results or calendar days. */
export function CivicHelperFAB() {
  const { assistantOpen, openAssistant, closeAssistant, openIntro } =
    useCivicHelper();
  if (assistantOpen) {
    return (
      <button
        type="button"
        className="civic-help-toggle"
        onClick={closeAssistant}
        aria-label="Chiudi assistente"
      >
        <X size={20} aria-hidden="true" />
      </button>
    );
  }
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        className="civic-help-toggle"
        aria-label="Aiuto"
        title="Aiuto"
      >
        <CircleHelp size={20} aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={10}
        collisionPadding={14}
        className="civic-help-popover"
      >
        <DropdownMenuItem onSelect={openAssistant}>
          <Bot aria-hidden="true" />
          Assistente
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={openIntro}>
          <Info aria-hidden="true" />
          Introduzione
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/guida">
            <BookOpen aria-hidden="true" />
            Mappa del sito
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
