import { useEffect, useState } from "react";
import { leggiZone, type Zone } from "@/lib/atlante/zone";

export function usaZone() {
  const [zone, setZone] = useState<Zone>();
  const [errore, setErrore] = useState(false);
  const [prova, setProva] = useState(0);
  useEffect(() => {
    let attivo = true;
    setErrore(false);
    leggiZone().then((z) => { if (attivo) setZone(z); }, () => { if (attivo) setErrore(true); });
    return () => { attivo = false; };
  }, [prova]);
  return { zone, errore, riprova: () => setProva((n) => n + 1) };
}
