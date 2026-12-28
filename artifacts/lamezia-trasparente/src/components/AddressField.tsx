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

/**
 * Un indirizzo da copiare, sempre in una riga. Se manca spazio si accorcia il
 * dominio, uguale per tutti, e resta leggibile il percorso che li distingue.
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
  const address = url.replace(/^https?:\/\//, "");
  const split = address.indexOf("/");
  const host = split < 0 ? address : address.slice(0, split);
  return (
    <div className="addr">
      <code title={url}>
        <span>{host}</span>
        <span>{address.slice(host.length)}</span>
      </code>
      <CopyButton text={url} label={`Copia indirizzo: ${name}`} />
      {open && (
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
