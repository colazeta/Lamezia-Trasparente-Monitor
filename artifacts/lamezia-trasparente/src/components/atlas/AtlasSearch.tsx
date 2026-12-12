import { useState } from "react";
import { Search, X } from "lucide-react";
import {
  getSectionId,
  getSectionPublicLabel,
  type AtlanteFeature,
  type AtlanteIndicatorDefinition,
} from "@/data/atlanteTerritoriale";
import streets from "@/data/atlas-streets.json";
import places from "@/data/atlas-places.json";

export function locality(feature: AtlanteFeature) {
  const id = feature.properties?.istat_location_2021?.loc21_id;
  return id ? (places.places as Record<string, string>)[id] : undefined;
}

function folds(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function AtlasSearch({
  features,
  indicators,
  onSelect,
  onIndicator,
  onStreet,
  onLocality,
}: {
  features: AtlanteFeature[];
  indicators: AtlanteIndicatorDefinition[];
  onSelect: (id: string) => void;
  onIndicator: (id: string) => void;
  onStreet: (street: (typeof streets.streets)[number]) => void;
  onLocality: (code: string) => void;
}) {
  const [query, setQuery] = useState("");
  const q = folds(query);
  const hits = (value: string) => folds(value).includes(q);
  const matches = !q
    ? []
    : [
        ...indicators
          .filter((x) => hits(x.label))
          .map((x) => ({
            type: "Indicatore",
            label: x.label,
            choose: () => onIndicator(x.id),
          })),
        ...Object.entries(places.places)
          .filter(
            ([id, name]) =>
              hits(name) &&
              features.some(
                (f) => f.properties?.istat_location_2021?.loc21_id === id,
              ),
          )
          .map(([id, name]) => ({
            type: "Località",
            label: name,
            choose: () => onLocality(id),
          })),
        ...streets.streets
          .filter((x) => hits(x.name))
          .map((street) => ({
            type: "Via · circa",
            label: street.name,
            choose: () => onStreet(street),
          })),
        ...features
          .filter(
            (f) =>
              hits(getSectionPublicLabel(f)) ||
              (/^\d+$/.test(q) && getSectionId(f).endsWith(q)),
          )
          .map((f) => ({
            type: "Sezione",
            label: getSectionPublicLabel(f),
            choose: () => onSelect(getSectionId(f)),
          })),
      ];
  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Escape" && query) {
          e.stopPropagation();
          setQuery("");
        }
      }}
    >
      <div className="relative">
        <Search
          className="absolute left-3 top-3 size-4 text-muted-foreground"
          aria-hidden
        />
        <input
          aria-label="Cerca via, località, sezione o indicatore"
          className="block h-10 w-full rounded-lg border border-border bg-background pl-9 pr-8 text-sm"
          placeholder="Via, località, sezione, indicatore"
          type="text"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && matches.length === 1) {
              matches[0].choose();
              setQuery("");
            }
          }}
        />
        {query && (
          <button
            className="absolute right-0 top-0 p-3"
            type="button"
            aria-label="Cancella ricerca"
            onClick={() => setQuery("")}
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      {q && (
        <div className="mt-2 text-xs">
          <p role="status" className="mb-1 text-muted-foreground">
            {matches.length
              ? matches.length > 10
                ? "Primi 10 di " + matches.length
                : "Risultati · " + matches.length
              : "Nessuna corrispondenza nell’indice parziale."}
          </p>
          <div className="max-h-44 overflow-y-auto">
            {matches.slice(0, 10).map((hit, i) => (
              <button
                type="button"
                key={i}
                onClick={() => {
                  hit.choose();
                  setQuery("");
                }}
                className="flex min-h-10 w-full items-center justify-between gap-2 border-b border-border px-1 text-left hover:bg-muted"
              >
                <span className="font-semibold">{hit.label}</span>
                <span className="shrink-0 text-muted-foreground">
                  {hit.type}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-1 leading-relaxed text-muted-foreground">
            Località ISTAT 2021. Inquadrature indicative per{" "}
            {streets.streets.length} di {streets.total.toLocaleString("it-IT")}{" "}
            voci, senza attribuzione alle sezioni.{" "}
            <a className="underline" href={streets.url}>
              ANNCSU · 02/06/2026 · CC BY 4.0
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
