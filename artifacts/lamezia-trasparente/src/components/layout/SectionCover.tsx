import type { ReactNode } from "react";
import { usePaused } from "@/components/home/motion/clock";
import cronaca from "@/assets/sezioni/cronaca.webp";
import sala from "@/assets/sezioni/sala-consiglio.webp";
import albo from "@/assets/sezioni/albo.webp";
import contratti from "@/assets/sezioni/contratti.webp";
import legalita from "@/assets/sezioni/legalita.webp";
import comune from "@/assets/piazza/comune-medio.webp";
import cantiere from "@/assets/piazza/cantiere-medio.webp";
import archivio from "@/assets/raccolte/decisioni.webp";
import stazione from "@/assets/raccolte/dati.webp";
import piazza from "@/assets/raccolte/partecipa.webp";
import territorio from "@/assets/raccolte/mappe.webp";
import "./branches.css";
import "./sectionCover.css";

// Scene di fantasia. Una sola immagine per pagina, nessun dato disegnato.
const editions = {
  cronaca: ["legalita", cronaca],
  albo: ["decisioni", albo],
  contratti: ["spesa", contratti],
  legalita: ["legalita", legalita],
  delibere: ["decisioni", sala],
  decisioni: ["decisioni", archivio],
  sedute: ["decisioni", comune],
  spesa: ["spesa", cantiere],
  "chi-governa": ["chi-governa", comune],
  mappe: ["mappe", territorio],
  dati: ["dati", stazione],
  partecipa: ["partecipa", piazza],
  oggi: ["oggi", albo],
  presidi: ["legalita", archivio],
  beni: ["legalita", legalita],
  progetto: ["progetto", comune],
} as const;

export type CoverSection = keyof typeof editions;

interface CoverProps {
  section: CoverSection;
  title: string;
  titleId?: string;
  "data-tour"?: string;
  children?: ReactNode;
}

/** Title first, with the caption and actions in normal reading order. */
export function SectionCover({ section, title, titleId, children, ...attributes }: CoverProps) {
  const [branch, artwork] = editions[section];
  const paused = usePaused();
  return (
    <header className="lumera-cover" data-section={section} data-ramo={branch} {...attributes}>
      <h1 className="civic-title" id={titleId} tabIndex={titleId ? -1 : undefined}>{title}</h1>
      <div className="lumera-art" aria-hidden="true" data-lit={!paused || undefined}>
        <img src={artwork} alt="" decoding="async" />
      </div>
      {children && <div className="lumera-caption">{children}</div>}
    </header>
  );
}

