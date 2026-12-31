import { useMemo, useState } from "react";
import {
  Building2,
  Car,
  ChevronDown,
  Construction,
  Home,
  Package,
  Sprout,
  Store,
  Tractor,
  Warehouse,
  X,
  Briefcase,
  type LucideIcon,
} from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DESTINAZIONI,
  IMMOBILI_PATH,
  NOMI,
  fotografia,
  immobili,
  lotti,
  titoloLotto,
  type Destinazione,
  type Lotto,
} from "@/lib/beniImmobili";
import { withPublicBasePath } from "@/lib/publicBasePath";

const ICONE: Record<string, LucideIcon> = {
  appartamento: Building2,
  casa: Home,
  villa: Home,
  garage: Car,
  terreno: Sprout,
  "terreno-edificabile": Sprout,
  "terreno-con-casa": Tractor,
  "casa-rurale": Tractor,
  magazzino: Warehouse,
  negozio: Store,
  ufficio: Briefcase,
  cantiere: Construction,
  altro: Package,
};
const giorno = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const numero = new Intl.NumberFormat("it-IT", { useGrouping: "always" });
const PRIME = 10;

/** Un’icona per immobile: la quantità si vede prima di leggerla. */
function Icone({ lotto }: { lotto: Lotto }) {
  const n = lotto.immobili.length;
  return (
    <span
      className="bc-icone"
      data-taglia={n === 1 ? "sola" : n <= 6 ? "poche" : n <= 24 ? "molte" : "folla"}
      aria-hidden="true"
    >
      {lotto.tipi.flatMap(([tipo, quante]) => {
        const Icona = ICONE[tipo];
        return Array.from({ length: quante }, (_, i) => <Icona key={tipo + i} />);
      })}
    </span>
  );
}

function Dettaglio({ lotto, chiudi }: { lotto: Lotto | undefined; chiudi: () => void }) {
  return (
    <Dialog open={!!lotto} onOpenChange={(aperta) => !aperta && chiudi()}>
      {lotto && (
        <DialogContent withCloseButton={false} className="bc-finestra" data-dest={lotto.destinazione}>
          <header>
            <DialogTitle>{titoloLotto(lotto)}</DialogTitle>
            <DialogClose aria-label="Chiudi">
              <X aria-hidden="true" />
            </DialogClose>
          </header>
          <div>
            <DialogDescription>
              {[lotto.dove, lotto.scopo].filter(Boolean).join(", ")}.
              {lotto.decreto &&
                ` Decreto${lotto.decreto.numero ? ` n. ${lotto.decreto.numero}` : ""} del ${giorno.format(new Date(lotto.decreto.giorno))}.`}
            </DialogDescription>
            <table>
              <thead>
                <tr>
                  <th scope="col">Immobile</th>
                  <th scope="col">m²</th>
                  <th scope="col">Codice ANBSC</th>
                </tr>
              </thead>
              <tbody>
                {lotto.immobili.map((i) => (
                  <tr key={i.codice}>
                    <td>{NOMI[i.tipo][0]}</td>
                    <td>{i.mq ? numero.format(i.mq) : "–"}</td>
                    <td>{i.codice}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}

export function ImmobiliConfiscati() {
  const [scelta, setScelta] = useState<Destinazione>();
  const [tutte, setTutte] = useState(false);
  const [aperto, setAperto] = useState<Lotto>();
  const schede = useMemo(() => lotti(), []);
  const visibili = scelta ? schede.filter((s) => s.destinazione === scelta) : schede;
  const mostrate = tutte ? visibili : visibili.slice(0, PRIME);
  return (
    <section className="bc-immobili" aria-labelledby="immobili-title">
      <h2 id="immobili-title">{immobili.length} immobili confiscati</h2>
      <div className="bc-striscia" role="group" aria-label="Destinazione">
        {DESTINAZIONI.map(({ id, nome }) => {
          const n = immobili.filter((i) => i.destinazione === id).length;
          return n ? (
            <button
              key={id}
              type="button"
              data-dest={id}
              aria-pressed={scelta === id}
              style={{ "--quota": n } as React.CSSProperties}
              onClick={() => {
                setScelta(scelta === id ? undefined : id);
                setTutte(false);
              }}
            >
              <i aria-hidden="true" />
              <b>{n}</b> {nome}
            </button>
          ) : null;
        })}
      </div>
      <ul className="bc-schede">
        {mostrate.map((lotto) => (
          <li key={lotto.id}>
            <button type="button" data-dest={lotto.destinazione} onClick={() => setAperto(lotto)}>
              <Icone lotto={lotto} />
              <strong>{titoloLotto(lotto)}</strong>
              <span>
                {lotto.dove}
                {lotto.scopo && `, ${lotto.scopo}`}
              </span>
              {lotto.decreto && <time dateTime={lotto.decreto.giorno}>{lotto.decreto.giorno.slice(0, 4)}</time>}
            </button>
          </li>
        ))}
      </ul>
      {visibili.length > PRIME && (
        <button
          type="button"
          className="bc-altre"
          aria-expanded={tutte}
          onClick={() => setTutte(!tutte)}
        >
          {tutte ? "Mostra meno" : `Mostra tutte le schede (${visibili.length})`}
          <ChevronDown size={18} aria-hidden="true" />
        </button>
      )}
      <p>
        È la destinazione decisa dallo Stato, non sempre l’uso di oggi. Dati{" "}
        <a href="https://benidestinati.anbsc.it/" target="_blank" rel="noopener noreferrer">
          ANBSC
        </a>{" "}
        al {giorno.format(new Date(fotografia))},{" "}
        <a href={withPublicBasePath(IMMOBILI_PATH)} download>
          scarica
        </a>
        .
      </p>
      <Dettaglio lotto={aperto} chiudi={() => setAperto(undefined)} />
    </section>
  );
}
