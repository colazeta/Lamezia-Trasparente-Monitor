import {
  Blocks,
  Dices,
  Ear,
  ExternalLink,
  HandHeart,
  MapPin,
  Palette,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { DocumentedConfiscatedAsset } from "@/data/documentedConfiscatedAssets";
import { withPublicBasePath } from "@/lib/publicBasePath";

const ICONE: Record<
  DocumentedConfiscatedAsset["window_labels"][number]["icon"],
  LucideIcon
> = {
  cura: HandHeart,
  gioco: Dices,
  accoglienza: Users,
  ascolto: Ear,
  ludoteca: Blocks,
  laboratorio: Palette,
};
const euro = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
  useGrouping: "always",
});
const mese = new Intl.DateTimeFormat("it-IT", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const giorno = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Un bene riaperto: ogni finestra accesa è un uso di oggi. */
export function SchedaRiuso({ bene }: { bene: DocumentedConfiscatedAsset }) {
  const lavori = bene.refunctionalization;
  return (
    <article
      id={bene.slug}
      className="bc-riuso"
      data-testid={`documented-asset-${bene.slug}`}
    >
      <div className="bc-casa">
        <ul aria-label="A che cosa serve oggi">
          {bene.window_labels.map(({ icon, label }) => {
            const Icona = ICONE[icon];
            return (
              <li key={icon}>
                <i>
                  <Icona aria-hidden="true" />
                </i>
                {label}
              </li>
            );
          })}
        </ul>
      </div>
      <h3>{bene.name.split(" — ")[0]}</h3>
      <p className="bc-dove">
        <MapPin size={17} aria-hidden="true" />
        {bene.address.label.replace(/, Lamezia Terme$/, "")}
      </p>
      <dl>
        <div>
          <dt>Lo gestisce</dt>
          <dd>{bene.manager}</dd>
        </div>
        <div>
          <dt>Rinnovato con</dt>
          <dd>{euro.format(lavori.amount_eur)}</dd>
        </div>
        <div>
          <dt>Lavori conclusi</dt>
          <dd>
            <time dateTime={lavori.completion_date}>
              {mese.format(new Date(lavori.completion_date))}
            </time>
          </dd>
        </div>
      </dl>
      <details>
        <summary>Fonti e atti</summary>
        <ul>
          <li>
            <a href={withPublicBasePath(`/contratti?q=${encodeURIComponent(lavori.cup)}`)}>
              Contratti del progetto, CUP {lavori.cup}
            </a>
          </li>
          {bene.sources.map((fonte) => (
            <li key={fonte.url}>
              <a href={fonte.url} target="_blank" rel="noopener noreferrer">
                {fonte.title}
                <ExternalLink size={14} aria-hidden="true" />
              </a>
              <small>{fonte.publisher}</small>
              {fonte.consulted_at && (
                <>
                  <small>{fonte.supports.join(" · ")}</small>
                  <small>Consultata il {giorno.format(new Date(fonte.consulted_at))}</small>
                </>
              )}
            </li>
          ))}
        </ul>
        <p>
          {lavori.municipal_act_reference}. Protocollo {lavori.protocol}.
        </p>
        <p>
          Non sulla mappa: manca una posizione verificata. Nessun codice ANBSC
          collegato.
        </p>
      </details>
    </article>
  );
}
