import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import "./addressField.css";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button type="button" className="addr-command" onClick={copy} aria-label={copied ? "Copiato" : label}>
      {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
    </button>
  );
}

/** Le graffe di un modello restano graffe, non «%7Bid%7D». */
function readable(url: string) {
  return url.replace(/%7B/gi, "{").replace(/%7D/gi, "}");
}

/**
 * Un indirizzo da copiare, sempre in una riga. Se manca spazio si accorcia il
 * dominio, uguale per tutti, e resta leggibile il percorso che li distingue.
 * Un modello con le graffe si copia ma non si apre: da solo non risponde.
 */
export function AddressField({
  url,
  name,
  open = false,
}: {
  url: string;
  /** Che cosa si copia, per chi usa un lettore di schermo. */
  name: string;
  open?: boolean;
}) {
  const text = readable(url);
  const template = text.includes("{");
  const address = text.replace(/^https?:\/\//, "");
  const split = address.indexOf("/");
  const host = split < 0 ? address : address.slice(0, split);
  return (
    <div className={open && template ? "addr addr-template" : "addr"}>
      <code title={text}>
        <span>{host}</span>
        <span>{address.slice(host.length)}</span>
      </code>
      <CopyButton text={text} label={`Copia indirizzo: ${name}`} />
      {open && !template && (
        <a
          className="addr-command"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Apri in una nuova scheda: ${name}`}
        >
          <ExternalLink size={18} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
