import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ChevronRight, Download, Link2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { OpenDataPrimaryDownload } from "@/data/openDataPrimaryDownload";
import { DatasetArt } from "./DatasetArt";
import "./sheet.css";

export function SheetBar({ onBack, shareUrl, backLabel = "Torna ai dataset" }: {
  onBack: () => void;
  shareUrl: () => string;
  backLabel?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [manualLink, setManualLink] = useState<string | null>(null);

  async function copyLink() {
    const url = shareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setManualLink(null);
      setCopied(true);
    } catch {
      setCopied(false);
      setManualLink(url);
    }
  }

  return (
    <div className="civic-wrap ds-bar">
      <button type="button" onClick={onBack}>
        <ArrowLeft size={17} aria-hidden="true" />{backLabel}
      </button>
      <button type="button" id="opendata-copy-dataset-link" onClick={() => void copyLink()}>
        <Link2 size={17} aria-hidden="true" />Copia link
      </button>
      <div className="ds-share">
        <p role="status">
          {copied ? "Link copiato." : manualLink ? "Copia il link dalla casella qui sotto." : ""}
        </p>
        {manualLink && (
          <Input aria-label="Link alla scheda Open Data" className="mt-1 h-11 max-w-lg" readOnly
            value={manualLink} onFocus={(event) => event.currentTarget.select()} />
        )}
      </div>
    </div>
  );
}

const names: Record<string, string> = { XLSX: "Excel", ZIP: "ZIP ricerca" };

export function SheetCover({ id, title, place, facts, files, format, scope, showScope = false }: {
  id: string;
  title: string;
  place: string;
  facts: (string | false | null | undefined)[];
  files: OpenDataPrimaryDownload[];
  /** Il formato scelto nel catalogo passa davanti. */
  format?: string;
  scope?: string;
  showScope?: boolean;
}) {
  const ordered = [...files].sort((a, b) => Number(b.format === format) - Number(a.format === format));
  return (
    <header className="ds-cover">
      <div className="civic-wrap">
        <p className="ds-place">{place}</p>
        <h1 id="opendata-dataset-detail-title">{title}</h1>
        <p className="ds-when">{facts.filter(Boolean).join(" · ")}</p>
        {showScope && ordered.length > 0 && scope && (
          <p id="ds-download-scope" className="mt-1 text-sm text-muted-foreground">File: {scope}</p>
        )}
        {ordered.length > 0 && (
          <ul className="ds-files" aria-label="Scarica i dati">
            {ordered.map((file) => (
              <li key={file.url}>
                <a className="ds-file" href={file.url} download={file.downloadName}
                  aria-label={`Scarica ${file.format}`} title={scope}
                  aria-describedby={showScope && scope ? "ds-download-scope" : undefined}>
                  <Download size={15} aria-hidden="true" />{names[file.format] ?? file.format}
                </a>
              </li>
            ))}
          </ul>
        )}
        <DatasetArt id={id} className="ds-art" />
      </div>
    </header>
  );
}

export interface NearbyDataset {
  id: string;
  title: string;
  detail: string;
  href?: string;
}

export function Nearby({ items, onOpen }: { items: NearbyDataset[]; onOpen: (id: string) => void }) {
  if (!items.length) return null;
  const inside = (item: NearbyDataset) => (
    <>
      <span className="ds-thumb"><DatasetArt id={item.id} /></span>
      <span><b>{item.title}</b><small>{item.detail}</small></span>
      <ChevronRight size={18} aria-hidden="true" />
    </>
  );
  return (
    <nav className="ds-part ds-more" aria-labelledby="opendata-nearby">
      <h2 id="opendata-nearby">Altri dataset</h2>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            {item.href
              ? <Link href={item.href}>{inside(item)}</Link>
              : <button type="button" onClick={() => onOpen(item.id)}>{inside(item)}</button>}
          </li>
        ))}
      </ul>
    </nav>
  );
}
