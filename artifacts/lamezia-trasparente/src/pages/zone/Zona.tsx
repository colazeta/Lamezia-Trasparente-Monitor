import { Fragment, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import { Link, useRoute } from "wouter";
import { ListSkeleton, MapSkeleton } from "@/components/layout/LoadingSkeleton";
import { SectionCover } from "@/components/layout/SectionCover";
import { PageMeta } from "@/components/seo/PageMeta";
import { leggiCronaca, leggiFatti } from "@/lib/atlante/carta";
import { STATISTICHE, numero, perZona } from "@/lib/atlante/statistiche";
import { RAPPORTI, fattiDi, zonaIn, type FattiDiZona, type FattoDiZona, type Zona as Dati, type Zone } from "@/lib/atlante/zone";
import { comuneScritto, inZona } from "@/lib/zoneDiLuogo";
import { MappaZone } from "./MappaZone";
import { apertura } from "./aperture";
import { usaZone } from "./usaZone";
import { METODO } from "./Zone";
import "./zone.css";

const INDICI = ["residenti", "anziani", "giovani", "stranieri", "laureati", "occupati", "auto", "case"];
/** Le statistiche con tessere proprie, già portate alla zona, con le cifre da scrivere. */
const MEDIE: Record<string, number | undefined> = { vendita: undefined, affitto: undefined, autobus: 0, bici: 1 };
const GRUPPI = [
  { titolo: "Lavori e contratti", tipi: ["progetto", "programma", "intervento", "contratto"] },
  { titolo: "Atti e sedute", tipi: ["delibera", "determina", "consiglio", "commissione", "atto"] },
  { titolo: "Proposte e segnalazioni", tipi: ["proposta", "segnalazione"] },
];
const PRIMI = 4;
const maiuscola = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Una data può fermarsi al mese o all’anno: si scrive solo ciò che è noto. */
export function giorno(data: string) {
  const [a, m, g] = data.split("-").map(Number);
  if (!a) return "";
  if (!m) return String(a);
  return new Intl.DateTimeFormat("it-IT", { year: "numeric", month: "short", day: g ? "numeric" : undefined, timeZone: "UTC" })
    .format(Date.UTC(a, m - 1, g || 1));
}

/** Ogni tacca è una zona, quella lunga è la città, il cerchio è la zona che si legge. */
function Striscia({ valori, qui, citta }: { valori: number[]; qui: number; citta: number }) {
  const basso = Math.min(...valori), alto = Math.max(...valori);
  const x = (v: number) => `${2 + (96 * (v - basso)) / (alto - basso || 1)}%`;
  return (
    <svg className="zo-striscia" height="18" aria-hidden>
      {valori.map((v, i) => <line key={i} x1={x(v)} x2={x(v)} y1="6" y2="12" />)}
      <line data-citta x1={x(citta)} x2={x(citta)} y1="1" y2="17" />
      <circle cx={x(qui)} cy="9" r="5.5" />
    </svg>
  );
}

type Indice = { id: string; qui: number | null; citta: number | null; valori: (number | null)[]; cifre?: number };
function Indici({ titolo, nota, voci }: { titolo: string; nota?: string; voci: Indice[] }) {
  const righe = voci.flatMap(({ id, qui, citta, valori, cifre }) => {
    const s = STATISTICHE.find((q) => q.id === id)!;
    if (qui === null || citta === null) return [];
    const { unita } = perZona(s);
    const scrivi = (v: number) => numero(v, cifre ?? s.cifre) + (unita.startsWith("%") ? "%" : "");
    return [{ id, nome: s.nome, unita: unita.startsWith("%") ? "" : unita, qui, citta, scrivi, valori: valori.filter((v) => v !== null) }];
  });
  if (!righe.length) return null;
  const chiave = "zo-" + titolo.toLowerCase().replaceAll(" ", "-");
  return (
    <section aria-labelledby={chiave}>
      <h2 id={chiave}>{titolo}</h2>
      <p className="zo-chiave" aria-hidden><i data-qui /> qui <i data-citta /> tutta la città <i /> le altre zone</p>
      <ul className="zo-indici">
        {righe.map(({ id, nome, unita, qui, citta, valori, scrivi }) => (
          <li key={id}>
            <Link href={`/esplora/mappe?dato=${id}`}>
              <span>{nome}{unita && <small>{unita}</small>}</span>
              <span className="zo-valori"><b>{scrivi(qui)}</b><small>città {scrivi(citta)}</small></span>
              <Striscia valori={valori} qui={qui} citta={citta} />
            </Link>
          </li>
        ))}
      </ul>
      {nota && <p>{nota}</p>}
    </section>
  );
}
function InNumeri({ zona, zone }: { zona: Dati; zone: Zone }) {
  const superficie = zone.zone.reduce((n, z) => n + z.km2, 0), i = zone.zone.indexOf(zona);
  return (
    <>
      <Indici titolo="Chi ci vive" voci={INDICI.map((id) => ({
        id, qui: RAPPORTI[id](zona.dati, zona.km2), citta: RAPPORTI[id](zone.citta, superficie),
        valori: zone.zone.map((z) => RAPPORTI[id](z.dati, z.km2)),
      }))} />
      <Indici titolo="Abitare e muoversi" nota="Medie della zona. Le quotazioni OMI non sono prezzi di mercato. Molte fermate hanno una posizione indicativa."
        voci={Object.entries(MEDIE).map(([id, cifre]) => ({
          id, cifre, qui: zone.valori[id].zone[i], citta: zone.valori[id].citta, valori: zone.valori[id].zone,
        }))} />
    </>
  );
}

type Voce = { titolo: string; href: string; nota: string };
/** Prima ciò che sta qui, poi ciò che riguarda anche altre zone, infine ciò che la fonte colloca solo nel vecchio comune. */
export function Fatti({ titolo, nota, propri, larghi = [], delComune = [], comune, altro }: {
  titolo: string; nota?: string; propri: Voce[]; larghi?: Voce[]; delComune?: Voce[]; comune?: string; altro?: { href: string; nome: string };
}) {
  const [aperto, setAperto] = useState(false);
  const gruppi = [
    { voci: propri },
    { nome: "Anche in altre zone", voci: larghi },
    { nome: `A ${comune}, senza una zona precisa`, voci: delComune },
  ].filter(({ voci }) => voci.length);
  if (!gruppi.length) return null;
  const id = "zo-" + titolo.toLowerCase().replaceAll(" ", "-");
  const elenco = (voci: Voce[]) => (
    <ul className="zo-righe">
      {voci.map((v, i) => (
        <li key={v.href + i}>
          <Link href={v.href}>
            <span><span className="zo-titolo">{maiuscola(v.titolo)}</span><small>{v.nota}</small></span>
            <ChevronRight aria-hidden size={18} />
          </Link>
        </li>
      ))}
    </ul>
  );
  const nascosti = gruppi.reduce((n, { voci }) => n + voci.length, 0) - Math.min(PRIMI, gruppi[0].voci.length);
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{titolo}</h2>
      {nota && <p>{nota}</p>}
      {(aperto ? gruppi : gruppi.slice(0, 1)).map(({ nome, voci }) => (
        <Fragment key={nome ?? ""}>
          {nome && <h3>{nome}</h3>}
          {elenco(aperto ? voci : voci.slice(0, PRIMI))}
        </Fragment>
      ))}
      {(nascosti > 0 || altro) && (
        <p className="zo-azioni">
          {nascosti > 0 && (
            <button type="button" aria-expanded={aperto} onClick={() => setAperto(!aperto)}>
              {aperto ? "Riduci" : nascosti === 1 ? "Mostra l’altro" : `Mostra altri ${nascosti}`}
            </button>
          )}
          {altro && <Link href={altro.href}>{altro.nome} <ArrowRight aria-hidden size={17} /></Link>}
        </p>
      )}
    </section>
  );
}

type Collegati = { atti: Record<string, FattiDiZona>; nomi: Record<string, string>; cronaca: FattiDiZona; eventi: { propri: Voce[]; delComune: Voce[] }; mancanti: boolean };
const NESSUNO: FattiDiZona = { propri: [], larghi: [], delComune: [] };
async function raccogli(zona: Dati, zone: Zone): Promise<Collegati> {
  const [fatti, cronaca, vivere] = await Promise.allSettled([leggiFatti(), leggiCronaca(), import("@/lib/vivere")]);
  const atti = fatti.status === "fulfilled" ? fatti.value.atti : [];
  let eventi: Collegati["eventi"] = { propri: [], delComune: [] };
  if (vivere.status === "fulfilled") {
    const { events, foldRepeats, inRome, initial, places, selectEvents } = vivere.value;
    const qui = new Map(Object.entries(places).map(([id, p]) =>
      [id, !!p.point && p.precision !== "zona" && zonaIn(p.point, zone)?.id === zona.id]));
    const futuri = (luogo: (id: string) => boolean | undefined): Voce[] => foldRepeats(selectEvents(events.filter((e) => luogo(e.place)), initial, inRome(new Date())))
      .map(({ event: e }) => ({ titolo: e.title, href: `/vivere-lamezia?evento=${encodeURIComponent(e.id)}`, nota: `${giorno(e.start.slice(0, 10))} · ${places[e.place].name}` }));
    eventi = { propri: futuri((id) => qui.get(id)), delComune: futuri((id) => !places[id].point && inZona(comuneScritto(places[id].area), zona.id)) };
  }
  return {
    atti: Object.fromEntries(GRUPPI.map(({ titolo, tipi }) => [titolo, fattiDi(zona.id, atti.filter((a) => tipi.includes(a.tipo)), zone)])),
    nomi: {
      ...(fatti.status === "fulfilled" ? fatti.value.nomi : {}),
      ...(cronaca.status === "fulfilled" ? cronaca.value.nomi : {}),
    },
    cronaca: cronaca.status === "fulfilled" ? fattiDi(zona.id, cronaca.value.tutti, zone) : NESSUNO,
    eventi, mancanti: [fatti, cronaca, vivere].some((r) => r.status === "rejected"),
  };
}

function CheCosaSuccede({ zona, zone }: { zona: Dati; zone: Zone }) {
  const [dati, setDati] = useState<Collegati>();
  const [prova, setProva] = useState(0);
  useEffect(() => {
    let attivo = true;
    void raccogli(zona, zone).then((c) => { if (attivo) setDati(c); });
    return () => { attivo = false; };
  }, [zona, zone, prova]);
  if (!dati) return <ListSkeleton label="Atti ed eventi in caricamento" rows={6} />;
  const comune = zone.comuni[zona.comune];
  const voci = (fatti: FattoDiZona[], tipo = true): Voce[] => fatti.map((f) => ({
    titolo: f.titolo, href: f.href,
    nota: [tipo && maiuscola(f.tipo), giorno(f.data), dati.nomi[f.luogo]].filter(Boolean).join(" · "),
  }));
  const divisi = ({ propri, larghi, delComune }: FattiDiZona, tipo?: boolean) =>
    ({ comune, propri: voci(propri, tipo), larghi: voci(larghi, tipo), delComune: voci(delComune, tipo) });
  return (
    <>
      <Fatti titolo="In programma" comune={comune} {...dati.eventi} altro={{ href: "/vivere-lamezia", nome: "Tutti gli eventi" }} />
      {GRUPPI.map(({ titolo }) => (
        <Fatti key={titolo} titolo={titolo} {...divisi(dati.atti[titolo])} />
      ))}
      <Fatti titolo="Cronaca" nota="Copertura della stampa. Non misura il rischio."
        {...divisi(dati.cronaca, false)}
        altro={{ href: `/cronaca/?luogo=${encodeURIComponent("zona:" + zona.id)}`, nome: "Leggi nelle Cronache" }} />
      {dati.mancanti && (
        <p className="zo-azioni" role="alert">
          Una parte dei dati non si è caricata. <button type="button" onClick={() => setProva((n) => n + 1)}>Riprova</button>
        </p>
      )}
    </>
  );
}

const indietro = <Link href="/zone"><ArrowLeft aria-hidden="true" /> Zone</Link>;

export function Zona() {
  const [, params] = useRoute("/zone/:id");
  const { zone, errore, riprova } = usaZone();
  const zona = useMemo(() => zone?.zone.find(({ id }) => id === params?.id), [zone, params?.id]);
  if (errore)
    return (
      <div className="zo-page">
        <SectionCover section="mappe" back={indietro} title="Zona" art={apertura(params?.id)} />
        <div className="au-tela au-guasto" role="alert">
          <p>La zona non si è caricata.</p>
          <button type="button" onClick={riprova}>Riprova</button>
        </div>
      </div>
    );
  if (zone && !zona)
    return (
      <div className="zo-page">
        <PageMeta title="Zona non trovata" description="Questa zona non è nel catalogo." path="/zone" noIndex />
        <SectionCover section="mappe" back={indietro} title="Zona non trovata"><p>Non è nel nostro catalogo.</p></SectionCover>
      </div>
    );
  if (!zone || !zona)
    return (
      <div className="zo-page">
        <SectionCover section="mappe" back={indietro} title="Zona" art={apertura(params?.id)} />
        <MapSkeleton className="au-tela" />
        <ListSkeleton label="Zona in caricamento" />
      </div>
    );
  const nome = new Map(zone.zone.map((z) => [z.id, z.nome]));
  return (
    <div className="zo-page" key={zona.id}>
      <PageMeta title={zona.nome} description={`${zona.dove} Residenti, lavori, atti ed eventi della zona.`} path={`/zone/${zona.id}`} noIndex />
      <SectionCover section="mappe" back={indietro} kicker={zone.comuni[zona.comune] !== zona.nome && zone.comuni[zona.comune]} title={zona.nome} art={apertura(zona.id)}>
        <p>{zona.dove}</p>
      </SectionCover>
      <MappaZone dati={zone} attuale={zona} />
      <nav className="zo-vicine" aria-label="Zone vicine">
        <span aria-hidden>Accanto</span>
        {zona.vicine.map((id) => <Link key={id} href={`/zone/${id}`}>{nome.get(id)}</Link>)}
      </nav>
      <InNumeri zona={zona} zone={zone} />
      <CheCosaSuccede zona={zona} zone={zone} />
      <section aria-labelledby="zo-come">
        <h2 id="zo-come">Com’è fatta la zona</h2>
        <p>
          {zona.sezioni === 1 ? "Una sezione di censimento" : `${zona.sezioni} sezioni di censimento`}.
          {zona.parte && ` Il ${numero(zona.parte * 100, 0)}% sta nel vecchio comune di ${zone.comuni[zona.comune]}.`} Non è un confine del Comune.
        </p>
        <p>{zone.origini[zona.nomeDa]}</p>
        <details>
          <summary>Fonti e metodo</summary>
          {zona.fonti.length > 0 && (
            <>
              <p>Da dove viene il nome:</p>
              <ul className="zo-fonti">
                {zona.fonti.map((f) => <li key={f}><a href={zone.fonti[f].url}>{zone.fonti[f].titolo}</a></li>)}
              </ul>
            </>
          )}
          <p>ISTAT, basi territoriali 2021 e censimento permanente 2023. Albo Pretorio, ANAC, OpenCUP, sedute e proposte.</p>
          {Object.keys(MEDIE).map((id) => {
            const s = STATISTICHE.find((q) => q.id === id)!;
            return <p key={id}>{s.nome}: {s.fonte}, {s.periodo}. {perZona(s).limite}</p>;
          })}
          <p>L’apertura è un disegno sul rilievo e sulle case vere, con accesa solo la zona. Alberi, campi e colori sono illustrativi.</p>
          <p>Compaiono solo gli atti che nominano un luogo. Quelli su tutta la città restano fuori. Se la fonte dice solo {zone.comuni[zona.comune]}, l’atto vale per tutte le sue zone.</p>
          <p>Sotto i 300 residenti le percentuali non compaiono: poche famiglie le cambierebbero.</p>
          <p><a href={METODO}>Metodo completo</a></p>
        </details>
      </section>
    </div>
  );
}
