import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import { formatPublicTimeField } from "@/lib/time";
import { Bars, count, Night, Source } from "./sheet/parts";
import { isRecord, text, useDistribution } from "./sheet/useDistribution";
import { Waiting } from "./sheet/Waiting";

const readable = (value: string | null) => {
  const label = value?.replaceAll("_", " ").trim();
  return label ? label.charAt(0).toUpperCase() + label.slice(1) : "Non indicato";
};

function readAssets(payload: unknown) {
  if (!isRecord(payload) || !Array.isArray(payload.records)) return null;
  return {
    assets: payload.records.filter(isRecord).map((record) => ({
      name: text(record.name) ?? "Senza nome",
      status: readable(text(record.status)),
      place: isRecord(record.address) ? text(record.address.label)?.replace(/, Lamezia Terme$/, "") ?? null : null,
    })),
    verified: text(payload.last_verified_at),
  };
}

export function ConfiscatedAssetsDatasetCard() {
  const file = useDistribution("beni-confiscati-lamezia-documentati", readAssets);
  const link = (
    <Link href="/beni-confiscati" className="ds-link">
      Vedi le schede dei beni <ArrowUpRight size={16} aria-hidden="true" />
    </Link>
  );
  if (file.state !== "ready") return <><Waiting state={file.state} />{link}<Origin /></>;

  const { assets, verified } = file.data;
  const states = [...new Set(assets.map((asset) => asset.status))]
    .map((status) => ({ status, total: assets.filter((asset) => asset.status === status).length }))
    .sort((a, b) => b.total - a.total || a.status.localeCompare(b.status, "it"));
  const only = states.length === 1 ? states[0]! : null;
  return (
    <>
      <Night
        caption="Beni documentati"
        value={count(assets.length)}
        aside={only && `Stato: ${only.status.toLowerCase()}`}
        note="Solo quelli documentati finora. L’Agenzia nazionale può contarne altri."
      >
        {!only && states.length > 0 && (
          <Bars label="Beni documentati per stato di riuso"
            rows={states.map((row) => ({ label: row.status, value: row.total, text: count(row.total) }))} />
        )}
        <ul className="ds-list" aria-label="Beni documentati">
          {assets.map((asset, index) => (
            <li key={index}>
              <b>{asset.name}</b>
              <span>{[asset.place, !only && asset.status].filter(Boolean).join(" · ")}</span>
            </li>
          ))}
        </ul>
      </Night>
      {link}
      <Origin verified={verified} />
    </>
  );
}

function Origin({ verified }: { verified?: string | null }) {
  const date = formatPublicTimeField(verified);
  return (
    <Source id="beni-confiscati-lamezia-documentati"
      from={[{ label: "Agenzia nazionale beni confiscati (ANBSC)", url: "https://benidestinati.anbsc.it/" }]}
    >
      <p>Alle schede dell’Agenzia si aggiungono atti del Comune e di altri enti, citati per ogni bene.</p>
      {verified && date !== "—" && <p>Registro verificato il {date}.</p>}
    </Source>
  );
}
