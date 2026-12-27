import type { Edizione } from "./tipi";
import type { ProvaFattuale } from "./fatto";
import { gestione, type VistaMandato } from "./periodi";

export function filtraProve(prove: ProvaFattuale[], ambito: VistaMandato) {
  if (ambito === "tutti") return prove;
  return prove.flatMap((p) => {
    const casi = p.casi.filter((c) => c.tempo?.ambito === ambito);
    return casi.length ? [{ ...p, casi }] : [];
  });
}

export function perMandato(d: Edizione, ambito: VistaMandato): Edizione {
  if (ambito === "tutti") return d;
  const sezione = d.mandati.ambiti[ambito];
  const attuali = d.attuali.filter((v) => gestione(v.evento).ambito === ambito);
  // Gli indicatori formali hanno un denominatore validato sul gruppo
  // completo. Se il gruppo copre più periodi, è leggibile solo in «Tutti».
  const indicatori = d.indicatori.filter((i) => {
    const gruppo = d.attuali.filter(
      (v) =>
        v.scheda === i.scheda &&
        v.versioneScheda === i.versioneScheda &&
        v.requisito === i.requisito &&
        v.ambito === i.ambito &&
        v.periodo === i.periodo,
    );
    return gruppo.length > 0 && gruppo.every((v) => attuali.includes(v));
  });
  return {
    ...d,
    ...sezione,
    attuali,
    indicatori,
    prove: filtraProve(d.prove, ambito),
    documenti: d.documenti.filter((f) => f.ambito === ambito),
    storico: d.storico.filter((v) => gestione(v.evento).ambito === ambito),
  };
}
