import type { ReactNode } from "react";
import { useLocation } from "wouter";
import { findPlace } from "./navState";
import "./branches.css";
import "./sectionCover.css";

/**
 * Ogni pagina di sezione è un particolare del manifesto della sua raccolta:
 * chi arriva da un’apertura riconosce la scena, chi cambia pagina ne vede un
 * altro punto. Un file per percorso in `assets/particolari`.
 */
const details = new Map(
  Object.entries(
    import.meta.glob<string>("../../assets/particolari/*.webp", { eager: true, import: "default" }),
  ).map(([file, url]) => [file.split("/").at(-1)!.replace(".webp", ""), url]),
);
// I nomi di file che ricordano l’archivio riservato sono respinti prima della pubblicazione.
details.set("archivio-sedute", details.get("consiglio")!);

// Raccolta e particolare di riserva quando il percorso non ne ha uno suo.
const editions = {
  albo: ["decisioni", "albo"],
  contratti: ["spesa", "contratti"],
  legalita: ["legalita", "legalita"],
  delibere: ["decisioni", "delibere"],
  decisioni: ["decisioni", "regolamenti"],
  sedute: ["decisioni", "convocazioni"],
  spesa: ["spesa", "pnrr"],
  "chi-governa": ["chi-governa", "organi"],
  mappe: ["mappe", "temi"],
  dati: ["dati", "fonti-dati"],
  partecipa: ["partecipa", "proposte-civiche"],
  oggi: ["oggi", "avvisi"],
  tradizioni: ["tradizioni", "sapori"],
  presidi: ["legalita", "presidi"],
  beni: ["legalita", "beni-confiscati"],
  progetto: ["progetto", "chi-siamo"],
} as const;

export type CoverSection = keyof typeof editions;

interface CoverProps {
  section: CoverSection;
  title: ReactNode;
  /** La parte del titolo in corsivo, come nelle aperture. */
  accent?: string;
  titleId?: string;
  "data-tour"?: string;
  /** Solo nelle schede: il ritorno all’elenco e che cosa si sta leggendo. */
  back?: ReactNode;
  kicker?: ReactNode;
  /** Una figura della pagina, al posto del particolare della sezione. */
  art?: string;
  children?: ReactNode;
}

/** Title first, with the caption and actions in normal reading order. */
export function SectionCover({ section, title, accent, titleId, back, kicker, art, children, ...attributes }: CoverProps) {
  const [path] = useLocation();
  const [branch, reserve] = editions[section];
  // Figura e fondo vengono dalla stessa voce, anche nelle pagine che il menu non elenca.
  const root = path.split("/")[1] ?? "";
  const own = details.get(root);
  return (
    <header
      className="lumera-cover"
      data-section={section}
      data-ramo={(own && findPlace(`/${root}`)?.branch.slug) || branch}
      data-scheda={!!(back || kicker) || undefined}
      {...attributes}
    >
      {back && <div className="lumera-back">{back}</div>}
      {kicker && <div className="lumera-kicker">{kicker}</div>}
      <h1 className="civic-title" id={titleId} tabIndex={titleId ? -1 : undefined}>
        {typeof title === "string" ? title.replace(/\.$/, "") : title}{accent && <> <i>{accent}</i></>}
      </h1>
      <div className="lumera-art" aria-hidden="true">
        <img src={art ?? own ?? details.get(reserve)} alt="" decoding="async" />
      </div>
      {children && <div className="lumera-caption">{children}</div>}
    </header>
  );
}
