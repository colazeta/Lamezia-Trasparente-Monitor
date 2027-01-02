import { useState } from "react";
import { ChevronRight } from "lucide-react";
import {
  ALBO_FAMILIES,
  ALBO_THEMES,
  familyOf,
  officeName,
  themeOf,
  type AlboRecord,
} from "@/lib/alboRegister";
import {
  ATTESE,
  attesaPerTipo,
  classifica,
  letturaRegistro,
  perGiornoSettimana,
  perSettimana,
} from "@/lib/alboStatistiche";
import "./alboStatistiche.css";

const numero = new Intl.NumberFormat("it-IT", { useGrouping: "always" });
const atti = (n: number) => (n === 1 ? "1 atto" : `${numero.format(n)} atti`);
const giornoMese = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const mese = new Intl.DateTimeFormat("it-IT", { month: "short", timeZone: "UTC" });
const settimana = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
const percento = (n: number, totale: number) =>
  `${Math.round((100 * n) / Math.max(1, totale))}%`;

/** Le voci visibili prima di «Mostra tutti». */
const BREVE = 6;

/** Voci in ordine, con la riga intera da toccare. */
function Classifica({
  titolo,
  nota,
  righe,
  nome = (chiave) => chiave,
  scegli,
  className,
}: {
  titolo: string;
  nota?: string;
  righe: [string, number][];
  nome?: (chiave: string) => string;
  scegli: (chiave: string) => void;
  className?: string;
}) {
  const [tutte, setTutte] = useState(false);
  if (!righe.length) return null;
  const massimo = righe[0][1];
  const lunga = righe.length > BREVE + 1;
  return (
    <section className={className}>
      <h2>{titolo}</h2>
      <ul className="albo-rank">
        {righe.slice(0, lunga && !tutte ? BREVE : undefined).map(([chiave, n]) => (
          <li key={chiave}>
            <button type="button" onClick={() => scegli(chiave)}>
              <span>{nome(chiave)}</span>
              <b>{numero.format(n)}</b>
              <ChevronRight size={16} aria-hidden="true" />
              <i style={{ width: `${(100 * n) / massimo}%` }} />
            </button>
          </li>
        ))}
      </ul>
      {lunga && (
        <button type="button" className="albo-altri" aria-expanded={tutte} onClick={() => setTutte(!tutte)}>
          {tutte ? "Mostra meno" : `Mostra tutti (${righe.length})`}
        </button>
      )}
      {nota && <p>{nota}</p>}
    </section>
  );
}

function Settimane({
  records,
  apriMese,
}: {
  records: readonly AlboRecord[];
  apriMese: (mese: string) => void;
}) {
  const righe = perSettimana(records);
  const massimo = Math.max(1, ...righe.map((r) => r.atti));
  const cima = righe.findIndex((r) => r.atti === massimo);
  const [attiva, setAttiva] = useState<number>();
  const scelta = righe[attiva ?? cima];
  return (
    <section className="albo-settimane">
      <h2>Settimana per settimana</h2>
      <div className="albo-colonne" onMouseLeave={() => setAttiva(undefined)}>
        {righe.map((riga, i) => {
          const inizio = new Date(riga.lunedi);
          const diQuesto = (r?: { lunedi: string }) =>
            r?.lunedi.slice(0, 7) === riga.lunedi.slice(0, 7);
          // Il nome del mese entra solo dove ci sono almeno tre settimane.
          const nuovo = !diQuesto(righe[i - 1]) && diQuesto(righe[i + 2]);
          return (
            <button
              key={riga.lunedi}
              type="button"
              disabled={!riga.atti}
              data-letta={riga.conAttiInArchivio}
              data-attiva={riga === scelta}
              aria-label={`Settimana dal ${giornoMese.format(inizio)}: ${riga.conAttiInArchivio ? atti(riga.atti) : "assenza non verificata"}`}
              onMouseEnter={() => setAttiva(i)}
              onFocus={() => setAttiva(i)}
              onClick={() => apriMese(riga.lunedi.slice(0, 7))}
            >
              <i style={{ height: `${riga.conAttiInArchivio ? (100 * riga.atti) / massimo : 100}%` }} />
              <span aria-hidden="true">{nuovo ? mese.format(inizio) : ""}</span>
            </button>
          );
        })}
      </div>
      <p aria-live="polite">
        <b>Dal {giornoMese.format(new Date(scelta.lunedi))}</b>{" "}
        {scelta.conAttiInArchivio ? atti(scelta.atti) : "assenza non verificata"}
      </p>
      {righe.some((r) => !r.conAttiInArchivio) && (
        <p className="albo-chiave">
          <i data-letta="false" /> Settimane senza atti nell’archivio: non sappiamo se il Comune ne ha pubblicati.
        </p>
      )}
    </section>
  );
}

function Giorni({ records }: { records: readonly AlboRecord[] }) {
  const righe = perGiornoSettimana(records);
  const massimo = Math.max(1, ...righe);
  return (
    <section>
      <h2>Giorno della settimana</h2>
      <ol className="albo-giorni">
        {righe.map((n, i) => (
          <li key={settimana[i]}>
            <b>{numero.format(n)}</b>
            <i style={{ height: `${(100 * n) / massimo}%` }} />
            <span>{settimana[i]}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Attesa({ records }: { records: readonly AlboRecord[] }) {
  const righe = attesaPerTipo(records);
  if (!righe.length) return null;
  return (
    <section className="albo-attesa">
      <h2>Dalla data dell’atto all’Albo</h2>
      <ul className="albo-legenda">
        {ATTESE.map(({ nome }, i) => (
          <li key={nome} data-classe={i}>
            {nome}
          </li>
        ))}
      </ul>
      {righe.map((riga) => (
        <div key={riga.id}>
          <h3>
            {riga.label}
            <span>
              metà entro{" "}
              {riga.meta === 0
                ? "il giorno stesso"
                : riga.meta === 1
                  ? "un giorno"
                  : `${riga.meta} giorni`}
            </span>
          </h3>
          <ul>
            {riga.classi.map((n, i) =>
              n ? (
                <li
                  key={ATTESE[i].nome}
                  data-classe={i}
                  style={{ flexGrow: n }}
                  data-stretta={n / riga.totale < 0.08}
                  title={`${ATTESE[i].nome}: ${atti(n)}`}
                >
                  <span className="sr-only">{ATTESE[i].nome}: </span>
                  {n / riga.totale >= 0.08 && percento(n, riga.totale)}
                  <span className="sr-only"> {atti(n)}</span>
                </li>
              ) : null,
            )}
          </ul>
        </div>
      ))}
      <p>Dove il Comune indica entrambe le date.</p>
    </section>
  );
}

function Lettura({ anno }: { anno: string }) {
  const blocchi = letturaRegistro(anno);
  const letti = blocchi.reduce((n, b) => n + b.letti, 0);
  const ultimo = blocchi.at(-1)?.a ?? 0;
  return (
    <section className="albo-lettura">
      <h2>Numeri presenti nell’archivio</h2>
      {ultimo > 0 ? (
        <p>
          <strong>{percento(letti, ultimo)}</strong> {numero.format(letti)} numeri su{" "}
          {numero.format(ultimo)} del {anno}
        </p>
      ) : <p>Nessun numero osservato per il {anno}.</p>}
      <p>La quota riguarda tutta la copia annuale fino all’ultimo numero osservato, non dimostra la completezza dell’Albo.</p>
      {ultimo > 0 && (<>
      <ol>
        {blocchi.map(({ da, a, letti: n }) => (
          <li
            key={da}
            title={`Numeri ${da}–${a}: ${n} letti`}
            style={{ "--quota": n / (a - da + 1) } as React.CSSProperties}
          >
            <span className="sr-only">
              Numeri {da}–{a}: {n} letti
            </span>
          </li>
        ))}
      </ol>
      <p className="albo-chiave">
        <span>n. 1</span>
        <span>Ogni quadro: fino a cento numeri</span>
        <span>n. {numero.format(ultimo)}</span>
      </p>
      </>)}
    </section>
  );
}

/** `/albo/?vista=Statistiche`: ogni grafico segue i filtri e riporta agli atti. */
export function AlboStatistiche({
  records,
  anno,
  vai,
}: {
  records: readonly AlboRecord[];
  anno: string;
  vai: (patch: Record<string, string>) => void;
}) {
  const giorni = classifica(records, (r) => r.start);
  const conCig = records.filter((r) => r.cig).length;
  const tipi = classifica(records, familyOf);
  const temi = classifica(records, themeOf);
  const uffici = classifica(records, (r) => officeName(r) || undefined);
  const fuori = (righe: [string, number][]) =>
    records.length - righe.reduce((n, [, v]) => n + v, 0);
  return (
    <div className="albo-stat">
      {records.length > 0 && (
        <>
          <dl className="albo-cifre">
            <div>
              <dt>per giorno con atti, in media</dt>
              <dd>{numero.format(Math.round(records.length / giorni.length))}</dd>
            </div>
            <div>
              <dt>
                <button type="button" onClick={() => vai({ giorno: giorni[0][0], vista: "" })}>
                  il giorno più pieno, {giornoMese.format(new Date(giorni[0][0]))}
                </button>
              </dt>
              <dd>{numero.format(giorni[0][1])}</dd>
            </div>
            {conCig > 0 && (
              <div>
                <dt>
                  <button type="button" onClick={() => vai({ cig: "1", vista: "" })}>
                    con CIG riportato
                  </button>
                </dt>
                <dd>{numero.format(conCig)}</dd>
              </div>
            )}
          </dl>
          <Settimane
            records={records}
            apriMese={(valore) => vai({ mese: valore, giorno: "", vista: "Calendario" })}
          />
          {tipi.length > 1 && (
            <Classifica
              className="albo-tipi"
              titolo="Tipo di atto"
              righe={tipi}
              nome={(id) => ALBO_FAMILIES.find((f) => f.id === id)?.label ?? id}
              scegli={(tipo) => vai({ tipo, vista: "" })}
            />
          )}
          <Classifica
            titolo="Di che cosa parlano"
            righe={temi}
            nome={(id) => ALBO_THEMES.find((t) => t.id === id)?.nome ?? id}
            scegli={(tema) => vai({ tema, vista: "" })}
            nota={fuori(temi) ? `${atti(fuori(temi))} senza argomento.` : undefined}
          />
          <Classifica
            titolo="Chi li pubblica"
            righe={uffici}
            scegli={(ufficio) => vai({ ufficio, vista: "" })}
            nota={fuori(uffici) ? `${atti(fuori(uffici))} senza ufficio indicato.` : undefined}
          />
          <Attesa records={records} />
          <Giorni records={records} />
        </>
      )}
      <Lettura anno={anno} />
    </div>
  );
}
