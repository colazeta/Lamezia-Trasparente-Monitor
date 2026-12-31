import { Link } from "wouter";
import {
  useListConfiscatedAssets,
  type ConfiscatedAssetStatus,
} from "@workspace/api-client-react";
import { ArrowRight } from "lucide-react";
import {
  ConfiscatedAssetsMap,
  STATUS_COLOR,
  STATUS_LABEL,
} from "@/components/ConfiscatedAssetsMap";

/** Solo quando l’archivio ha beni con una posizione verificata: altrimenti non occupa posto. */
export function BeniSullaMappa() {
  const { data } = useListConfiscatedAssets({});
  const beni = Array.isArray(data) ? data : [];
  if (!beni.length) return null;
  return (
    <section className="bc-mappa" aria-labelledby="mappa-title">
      <h2 id="mappa-title">Sulla mappa</h2>
      <ConfiscatedAssetsMap assets={beni} className="h-[460px] w-full" />
      <ul className="bc-legenda">
        {(Object.keys(STATUS_LABEL) as ConfiscatedAssetStatus[]).map((stato) => (
          <li key={stato}>
            <i style={{ backgroundColor: STATUS_COLOR[stato] }} />
            {STATUS_LABEL[stato]}
          </li>
        ))}
      </ul>
      <ul className="bc-elenco">
        {beni.map((bene) => (
          <li key={bene.id}>
            <Link href={`/beni-confiscati/${bene.slug}`}>
              <strong>{bene.denominazione}</strong>
              <span>{STATUS_LABEL[bene.status] ?? bene.status}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
