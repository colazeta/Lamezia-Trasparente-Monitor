import { useState } from "react";
import snapshot from "@/data/donazioneMidollo2025.json";
import { Bars, Choice, count, decimal, Figures, Night, Source, Values } from "./sheet/parts";

const indexes = {
  recruitment_index: {
    title: "Nuovi donatori", unit: "ogni 10.000 residenti tra 18 e 35 anni",
  },
  donation_index: {
    title: "Prime donazioni", unit: "ogni 10.000 donatori selezionabili",
  },
} as const;
type Metric = keyof typeof indexes;

const day = new Intl.DateTimeFormat("it-IT", { dateStyle: "medium", timeZone: "UTC" });
const date = (value: string) => day.format(new Date(`${value}T00:00:00Z`));

export function BoneMarrowDonationDatasetCard() {
  const [metric, setMetric] = useState<Metric>("recruitment_index");
  const calabria = snapshot.regions.find((row) => row.name === "Calabria")!;
  const rows = [...snapshot.regions].sort((a, b) => b[metric] - a[metric] || a.name.localeCompare(b.name, "it"));
  // A pari valore si divide la posizione.
  const place = 1 + rows.filter((row) => row[metric] > calabria[metric]).length;
  const { local } = snapshot;
  return (
    <>
      <Night
        caption="Calabria"
        control={
          <Choice label="Indicatore da confrontare" value={metric} onChange={setMetric}
            options={[["recruitment_index", "Reclutamento"], ["donation_index", "Donazione"]]} />
        }
        value={decimal(calabria[metric])}
        unit={indexes[metric].unit}
        aside={`Italia ${decimal(snapshot.national[metric])}`}
        legend={[{ label: `Media italiana: ${decimal(snapshot.national[metric])}`, tone: "var(--ds-ink)", line: "solid" }]}
        note={`${indexes[metric].title} nel ${snapshot.year}. La Calabria è ${place}ª su ${rows.length} territori.`}
      >
        <Bars
          label="Confronto regionale"
          mark={snapshot.national[metric]}
          rows={rows.map((row) => ({
            label: row.name.replace("Provincia autonoma di", "P. A."), value: row[metric],
            text: decimal(row[metric]), strong: row === calabria,
          }))}
        />
      </Night>

      <section className="ds-part" aria-labelledby="marrow-italy">
        <h2 id="marrow-italy">In Italia nel {snapshot.year}</h2>
        <Figures items={[
          { label: "Donatori attivi", value: count(snapshot.national.active_donors) },
          { label: "Nuovi donatori", value: count(snapshot.national.new_donors) },
          { label: "Prime donazioni", value: count(snapshot.national.first_donations) },
        ]} />
      </section>

      <section className="ds-part" aria-labelledby="donazione-midollo-local">
        <h2 id="donazione-midollo-local">A Lamezia Terme</h2>
        <p>
          Ci si iscrive al {local.recruitment_site.name}, {local.recruitment_site.address}. Non abbiamo
          trovato i numeri dei residenti.
        </p>
        <a className="ds-link" href={local.recruitment_site.source_url}>Elenco ufficiale dei poli IBMDR</a>
      </section>

      <Values
        title={`Iniziative in città (${local.campaigns.length})`}
        caption="Iniziative locali rintracciate, elenco parziale"
        head={["Quando", "Dove", "Che cosa"]}
        text={[1, 2]}
        rows={[...local.campaigns].reverse().map((event) => [
          event.end !== event.start ? `${date(event.start)} – ${date(event.end)}` : date(event.start),
          <a key="place" className="text-primary underline" href={event.source_url}>{event.venue}</a>,
          `${event.kind} · ${event.status}`,
        ])}
      >
        <p>Elenco parziale. Le fonti non dicono quanti si sono iscritti.</p>
      </Values>

      <Source id="ibmdr-donazione-midollo-2025"
        from={[{ label: `${snapshot.source.publisher}, ${snapshot.source.title}, pp. 3 e 8`, url: snapshot.source.url }]}
        licence={{ label: "Licenza aperta non dichiarata" }}
      >
        <p>{snapshot.units.recruitment}. {snapshot.units.donation}.</p>
        <p>
          I due indici hanno denominatori diversi. Il confronto non dimostra le cause delle
          differenze e non misura la solidarietà delle persone.
        </p>
        <p>Abruzzo e Molise sono accorpati dalla fonte. I numeri non riguardano i soci ADMO.</p>
      </Source>
    </>
  );
}
