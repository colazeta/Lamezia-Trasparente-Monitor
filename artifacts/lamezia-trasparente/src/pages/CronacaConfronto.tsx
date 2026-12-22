import { allaStessaData, finoAl, variazione } from "@/lib/cronacaConfronto";
import type { Episodio } from "@/lib/cronaca";

export function ConfrontoAnnuale({ items, fino, titolo }: {
  items: Episodio[];
  fino: string;
  titolo?: string;
}) {
  const c = allaStessaData(items, fino);
  const { differenza, percentuale } = variazione(c);
  return (
    <div className="cr-compare" role="group" aria-label="Confronto con l’anno precedente">
      <p>
        {titolo && <strong>{titolo}</strong>}
        Schede raccolte dal 1° gennaio al {finoAl(fino)}, non reati avvenuti
      </p>
      <dl>
        <div><dt>{c.anno - 1}</dt><dd>{c.prima}</dd></div>
        <div><dt>{c.anno}</dt><dd>{c.ora}</dd></div>
        <div><dt>Variazione</dt><dd>{differenza}{percentuale && <small> {percentuale}</small>}</dd></div>
      </dl>
    </div>
  );
}

/** The same comparison in one line, for the rows of the catalogue. */
export function Cifre({ items, fino }: { items: Episodio[]; fino: string }) {
  const c = allaStessaData(items, fino);
  return (
    <span className="cr-figures" data-empty={!c.prima && !c.ora}>
      <span><span className="sr-only">, nel {c.anno - 1} </span>{c.prima}</span>
      <span><span className="sr-only">, nel {c.anno} </span>{c.ora}</span>
      <span><span className="sr-only">, variazione </span>{variazione(c).differenza}</span>
    </span>
  );
}
