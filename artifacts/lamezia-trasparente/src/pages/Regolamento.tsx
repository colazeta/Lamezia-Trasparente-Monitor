import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams, useSearch } from "wouter";

import tari from "../../../../data/public/norme/tari.json";
import { PageMeta } from "@/components/seo/PageMeta";
import {
  dataEstesa,
  elencoArticoli,
  nomeArticolo,
  nomeAtto,
  rubricaLeggibile,
} from "@/data/norme";
import {
  cambiaSostanza,
  confrontaVersioni,
  type ArticoloConfrontato,
  type BloccoConfrontato,
} from "@/lib/norme/confronto";
import type { Atto, Norma, Versione } from "@/lib/norme/tipi";
import NotFound from "@/pages/not-found";
import "./regolamenti.css";
import { SectionCover } from "@/components/layout/SectionCover";
import { ArrowLeft, Search } from "lucide-react";

const NORME: Record<string, Norma> = { tari: tari as Norma };

const anno = (atto: Atto) => atto.data.slice(0, 4);

function Segmenti({
  blocco,
  forma,
}: {
  blocco: BloccoConfrontato;
  forma: boolean;
}) {
  return (
    <>
      {blocco.segmenti.map(({ tipo, testo, formale }, i) => {
        const spazio = i ? " " : "";
        if (tipo === "uguale" || (formale && !forma)) {
          // Senza le modifiche di forma si legge soltanto il testo nuovo.
          return tipo === "tolto" ? null : spazio + testo;
        }
        const Segno = tipo === "tolto" ? "del" : "ins";
        return (
          <span key={i}>
            {spazio}
            <Segno className={formale ? "norma-forma" : undefined}>
              <span className="sr-only">
                {tipo === "tolto" ? "[tolto] " : "[aggiunto] "}
              </span>
              {testo}
            </Segno>
          </span>
        );
      })}
    </>
  );
}

function Blocco({ blocco, forma }: { blocco: BloccoConfrontato; forma: boolean }) {
  return (
    <div className="norma-comma" data-esito={blocco.esito}>
      <span className="norma-segno">{blocco.segno}</span>
      <p>
        <Segmenti blocco={blocco} forma={forma} />
      </p>
    </div>
  );
}

function ArticoloCambiato({
  articolo,
  forma,
  avvisi,
  storia,
}: {
  articolo: ArticoloConfrontato;
  forma: boolean;
  avvisi: string[];
  storia: string | null;
}) {
  // I blocchi invariati restano a un tocco di distanza, al loro posto.
  const gruppi: Array<{ fermo: boolean; blocchi: BloccoConfrontato[] }> = [];
  for (const blocco of articolo.blocchi) {
    const fermo = blocco.esito === "uguale" || (blocco.formale && !forma);
    const ultimo = gruppi.at(-1);
    if (ultimo?.fermo === fermo) ultimo.blocchi.push(blocco);
    else gruppi.push({ fermo, blocchi: [blocco] });
  }
  return (
    <section className="norma-articolo" id={`art-${articolo.id}`}>
      <h3>
        <span>{nomeArticolo(articolo.id)}</span>{" "}
        {rubricaLeggibile(articolo.rubrica)}
      </h3>
      {avvisi.map((avviso) => (
        <p className="norma-avviso" key={avviso}>
          {avviso}
        </p>
      ))}
      {gruppi.map(({ fermo, blocchi }, i) =>
        fermo ? (
          <details key={i} className="norma-fermi">
            <summary>
              {blocchi.length === 1
                ? "Un punto invariato"
                : `${blocchi.length} punti invariati`}
            </summary>
            {blocchi.map((blocco, k) => (
              <Blocco key={k} blocco={blocco} forma={forma} />
            ))}
          </details>
        ) : (
          blocchi.map((blocco, k) => (
            <Blocco key={`${i}-${k}`} blocco={blocco} forma={forma} />
          ))
        ),
      )}
      {storia && (
        <Link className="norma-link" href={storia}>
          Storia dell’articolo
        </Link>
      )}
    </section>
  );
}

function Modifiche({ norma }: { norma: Norma }) {
  const [, vai] = useLocation();
  const ricerca = new URLSearchParams(useSearch());
  const [forma, setForma] = useState(false);
  const titolo = useRef<HTMLHeadingElement>(null);
  const { atti, versioni } = norma;
  const percorso = `/regolamenti/${norma.id}`;

  // Un indirizzo incompleto o sbagliato porta sempre all'ultima modifica.
  const richiesto = versioni.findIndex(({ id }) => id === ricerca.get("a"));
  const a = richiesto > 0 ? richiesto : versioni.length - 1;
  const scelta = versioni.findIndex(({ id }) => id === ricerca.get("da"));
  const da = scelta >= 0 && scelta < a ? scelta : a - 1;
  const prima = versioni[da];
  const dopo = versioni[a];

  const attoDi = (versione: Versione) =>
    atti.find(({ id }) => id === versione.atto)!;
  const confronto = useMemo(
    () => confrontaVersioni(prima, dopo),
    [prima, dopo],
  );
  const perAtto = useMemo(
    () =>
      new Map(
        versioni.slice(1).map((versione, i) => [
          versione.atto,
          confrontaVersioni(versioni[i], versione)
            .filter(cambiaSostanza)
            .map(({ id }) => id),
        ]),
      ),
    [versioni],
  );

  const sostanza = confronto.filter(cambiaSostanza);
  const soloForma = confronto.filter(({ esito }) => esito === "forma");
  const mostrati = forma
    ? confronto.filter(({ esito }) => esito !== "uguale")
    : sostanza;

  const attoDopo = attoDi(dopo);
  const consecutivi = a - da === 1;
  const senzaTesto = atti.filter(
    (atto) =>
      atto.data > attoDi(prima).data &&
      atto.data < attoDopo.data &&
      !versioni.some((versione) => versione.atto === atto.id),
  );
  const avvisiPer = (id: string) => [
    ...(consecutivi &&
    !senzaTesto.length &&
    attoDopo.articoli_dichiarati &&
    sostanza.some((articolo) => articolo.id === id) &&
    !attoDopo.articoli_dichiarati.includes(id)
      ? [
          `La delibera n. ${attoDopo.numero} non cita questo articolo fra quelli modificati.`,
        ]
      : []),
    ...norma.note
      .filter(
        (nota) =>
          consecutivi && nota.versione === dopo.id && nota.articolo === id,
      )
      .map(({ testo }) => testo),
  ];

  const scegli = (nuovoDa: string, nuovoA: string) =>
    vai(`${percorso}?da=${nuovoDa}&a=${nuovoA}`, { replace: true });

  return (
    <div className="norma-corpo">
      <nav aria-label="Cronologia delle modifiche" className="norma-cronologia">
        <ol>
          {[...atti].reverse().map((atto) => {
            const i = versioni.findIndex((versione) => versione.atto === atto.id);
            const contenuto = (
              <>
                <time dateTime={atto.data}>{dataEstesa(atto.data)}</time>
                <strong>{nomeAtto(atto)}</strong>
                <span>
                  {i < 0
                    ? "Testo non pubblicato"
                    : i === 0
                      ? "Primo testo"
                      : elencoArticoli(perAtto.get(atto.id) ?? [])}
                </span>
              </>
            );
            return (
              <li key={atto.id} data-testo={i >= 0}>
                {i > 0 ? (
                  <Link
                    href={`${percorso}?a=${versioni[i].id}`}
                    aria-current={consecutivi && i === a ? "true" : undefined}
                    onClick={() =>
                      requestAnimationFrame(() => titolo.current?.focus())
                    }
                  >
                    {contenuto}
                  </Link>
                ) : (
                  <div>{contenuto}</div>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="norma-confronto">
        <h2 ref={titolo} tabIndex={-1}>
          {consecutivi
            ? `Che cosa cambia nel ${anno(attoDopo)}`
            : `Dal ${anno(attoDi(prima))} al ${anno(attoDopo)}`}
        </h2>
        <div className="norma-scelta">
          <label>
            Dal testo
            <select
              value={prima.id}
              onChange={({ target }) => scegli(target.value, dopo.id)}
            >
              {versioni.slice(0, a).map(({ id }) => (
                <option key={id}>{id}</option>
              ))}
            </select>
          </label>
          <label>
            al testo
            <select
              value={dopo.id}
              onChange={({ target }) => {
                const i = versioni.findIndex(({ id }) => id === target.value);
                scegli(versioni[Math.min(da, i - 1)].id, target.value);
              }}
            >
              {versioni.slice(1).map(({ id }) => (
                <option key={id}>{id}</option>
              ))}
            </select>
          </label>
          {soloForma.length > 0 && (
            <label className="norma-spunta">
              <input
                type="checkbox"
                checked={forma}
                onChange={({ target }) => setForma(target.checked)}
              />
              Mostra refusi e punteggiatura
            </label>
          )}
        </div>
        <p className="norma-fonti">
          {attoDopo.documento_url && (
            <a href={attoDopo.documento_url} target="_blank" rel="noreferrer">
              Delibera n. {attoDopo.numero}
            </a>
          )}
          <a href={prima.fonte_url} target="_blank" rel="noreferrer">
            Testo {prima.id} (PDF)
          </a>
          <a href={dopo.fonte_url} target="_blank" rel="noreferrer">
            Testo {dopo.id} (PDF)
          </a>
        </p>
        {senzaTesto.length > 0 && (
          <p className="norma-avviso">
            Fra i due testi c’è anche la delibera{" "}
            {senzaTesto
              .map((atto) => `n. ${atto.numero} del ${dataEstesa(atto.data)}`)
              .join(", ")}
            , di cui manca il testo coordinato. Le modifiche qui sotto possono
            venire dall’una o dall’altra.
          </p>
        )}
        {mostrati.map((articolo) => (
          <ArticoloCambiato
            key={`${prima.id}-${dopo.id}-${articolo.id}`}
            articolo={articolo}
            forma={forma}
            avvisi={avvisiPer(articolo.id)}
            storia={
              articolo.esito === "tolto"
                ? null
                : `${percorso}?vista=testo#art-${articolo.id}`
            }
          />
        ))}
        {!mostrati.length && <p>Nessuna modifica di sostanza.</p>}
      </div>
    </div>
  );
}

function TestoVigente({ norma }: { norma: Norma }) {
  const [cerca, setCerca] = useState("");
  const { versioni, atti } = norma;
  const vigente = versioni[versioni.length - 1];
  const percorso = `/regolamenti/${norma.id}`;

  /** Dall'articolo agli atti che lo hanno cambiato, dal più recente. */
  const storia = useMemo(() => {
    const mappa = new Map<string, Array<{ versione: string; testo: string }>>();
    versioni.slice(1).forEach((versione, i) => {
      const atto = atti.find(({ id }) => id === versione.atto)!;
      const precedente = atti.find(({ id }) => id === versioni[i].atto)!;
      const possibili = atti.filter(
        ({ data }) => data > precedente.data && data <= atto.data,
      );
      const testo = possibili
        .map((voce) => `n. ${voce.numero}/${anno(voce)}`)
        .join(" o ");
      for (const { id } of confrontaVersioni(versioni[i], versione).filter(
        cambiaSostanza,
      ))
        mappa.set(id, [
          { versione: versione.id, testo },
          ...(mappa.get(id) ?? []),
        ]);
    });
    return mappa;
  }, [versioni, atti]);

  // La rubrica che manca in un PDF si recupera dal testo precedente.
  const rubrica = (id: string) =>
    [...versioni]
      .reverse()
      .map(({ articoli }) => articoli.find((voce) => voce.id === id)?.rubrica)
      .find(Boolean);

  const chiave = cerca.trim().toLocaleLowerCase("it");
  const articoli = vigente.articoli.filter(
    ({ id, blocchi }) =>
      !chiave ||
      `${nomeArticolo(id)} ${rubrica(id) ?? ""} ${blocchi.map(({ testo }) => testo).join(" ")}`
        .toLocaleLowerCase("it")
        .includes(chiave),
  );

  return (
    <div className="norma-testo">
      <label className="norma-cerca civic-search">
              <Search aria-hidden="true" />
        <span className="sr-only">Cerca nel regolamento</span>
        <input
          type="search"
          value={cerca}
          placeholder="Cerca nel regolamento"
          onChange={({ target }) => setCerca(target.value)}
        />
      </label>
      {chiave && (
        <p className="norma-esito" role="status">
          {articoli.length === 1
            ? "1 articolo"
            : `${articoli.length} articoli`}
        </p>
      )}
      {articoli.map(({ id, blocchi }) => (
        <section className="norma-vigente" id={`art-${id}`} key={id}>
          <div className="norma-origine">
            {storia.has(id) ? (
              <>
                <span>Cambiato dalla delibera</span>
                {storia.get(id)!.map(({ versione, testo }) => (
                  <Link
                    key={versione}
                    href={`${percorso}?a=${versione}#art-${id}`}
                  >
                    {testo}
                  </Link>
                ))}
              </>
            ) : (
              <span>Invariato dal {versioni[0].id}</span>
            )}
          </div>
          <div>
            <h3>
              <span>{nomeArticolo(id)}</span>{" "}
              {rubricaLeggibile(rubrica(id))}
            </h3>
            {blocchi.map(({ segno, testo }, i) => (
              <div className="norma-comma" key={i}>
                <span className="norma-segno">{segno}</span>
                <p>{testo}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function Regolamento() {
  const { id = "" } = useParams<{ id: string }>();
  const search = useSearch();
  const norma = Object.hasOwn(NORME, id) ? NORME[id] : null;
  const testo = new URLSearchParams(search).get("vista") === "testo";

  // Le sezioni nascono dopo il caricamento: l'ancora va raggiunta a mano.
  useEffect(() => {
    const ancora = decodeURIComponent(window.location.hash.slice(1));
    if (ancora) document.getElementById(ancora)?.scrollIntoView();
  }, [search]);

  if (!norma) return <NotFound />;
  const percorso = `/regolamenti/${norma.id}`;
  return (
    <div className="civic-wrap civic-directory norma">
      <PageMeta
        title={`${norma.titolo} · Che cosa è cambiato`}
        description={`${norma.descrizione} Tutte le versioni pubblicate dal Comune a confronto, con gli atti che le hanno cambiate.`}
        path={percorso}
      />
      <SectionCover
        section="decisioni"
        back={
          <Link href="/regolamenti">
            <ArrowLeft aria-hidden="true" /> Regolamenti
          </Link>
        }
        title={norma.titolo}
      >
        <p>{norma.descrizione}</p>
      </SectionCover>
      <nav className="norma-viste" aria-label="Viste del regolamento">
        <Link href={percorso} aria-current={testo ? undefined : "page"}>
          Modifiche
        </Link>
        <Link
          href={`${percorso}?vista=testo`}
          aria-current={testo ? "page" : undefined}
        >
          Testo più recente
        </Link>
      </nav>
      {testo ? <TestoVigente norma={norma} /> : <Modifiche norma={norma} />}
      <p className="norma-limiti">
        Testi letti il {dataEstesa(norma.estratto_il)} dai PDF pubblicati dal
        Comune. Fanno fede i documenti ufficiali.
      </p>
    </div>
  );
}
