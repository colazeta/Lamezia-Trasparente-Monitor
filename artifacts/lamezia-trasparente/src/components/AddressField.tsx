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

/** Un indirizzo da copiare. Sta sempre in una riga, anche a 320 px. */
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
  return (
    <div className="addr">
      <code title={url}>{url.replace(/^https?:\/\//, "")}</code>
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
