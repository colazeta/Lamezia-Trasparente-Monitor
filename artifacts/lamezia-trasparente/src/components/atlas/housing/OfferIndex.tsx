import { useEffect, useMemo, useRef, useState } from "react";
import raw from "@/data/casa/rimandi.json?raw";
import { archive, distanceLabel, services, type Service } from "./offerModel";
import { OfferMap } from "./OfferMap";
import type { Measure } from "./model";

type Link = { url: string; street: string; date: string; market: Measure };
const index: { links: Link[]; streets: typeof archive.streets } =
  JSON.parse(raw);
const keys = Object.keys(services) as Service[];
const links = index.links
  .map((r) => ({
    ...r,
    id: r.url,
    source: new URL(r.url).hostname.replace(/^www\./, ""),
    ref: r.url.split("/").filter(Boolean).pop(),
  }))
  .sort(
    (a, b) =>
      Number(!a.street) - Number(!b.street) ||
      a.street.localeCompare(b.street, "it") ||
      a.url.localeCompare(b.url),
  );
export const linkCount = links.length;
const streetName = (s: string) =>
  s ? s[0] + s.slice(1).toLocaleLowerCase("it") : "Via da verificare";

export function OfferIndex({ market }: { market: Measure }) {
  const [street, setStreet] = useState("");
  const [near, setNear] = useState<Service | "">("");
  const [id, select] = useState("");
  const [focus, setFocus] = useState(false);
  const [service, setService] = useState<Service>("bus");
  const list = useRef<HTMLDivElement>(null);
  const all = useMemo(() => links.filter((r) => r.market === market), [market]);
  const rows = useMemo(
    () =>
      all.filter(
        (r) =>
          (!street || street === (r.street || "-")) &&
          (!near ||
            (index.streets[r.street].nearby[near]?.max ?? Infinity) <= 500),
      ),
    [all, near, street],
  );
  const selected = rows.find((r) => r.id === id) ?? rows[0];
  const info = selected && index.streets[selected.street];
  const mapped = rows.filter(
    (r) => index.streets[r.street].cells.length,
  ).length;
  useEffect(() => {
    const box = list.current,
      el = box?.querySelector<HTMLElement>('button[aria-pressed="true"]');
    if (box && el) {
      box.scrollLeft = el.offsetLeft - box.offsetLeft;
      if (
        el.offsetTop < box.offsetTop + box.scrollTop ||
        el.offsetTop + el.offsetHeight >
          box.offsetTop + box.scrollTop + box.clientHeight
      )
        box.scrollTop = el.offsetTop - box.offsetTop;
    }
  }, [selected]);
  return (
    <>
      <div className="of-filters of-index">
        <label>
          Via
          <select
            value={street}
            onChange={(e) => {
              setStreet(e.target.value);
              setFocus(false);
              select("");
            }}
          >
            <option value="">Tutta Lamezia</option>
            {[...new Set(all.map((r) => r.street))].map((s) => (
              <option key={s} value={s || "-"}>
                {streetName(s)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Entro 500 m
          <select
            value={near}
            onChange={(e) => {
              const s = e.target.value as Service | "";
              setNear(s);
              if (s) setService(s);
              setFocus(false);
              select("");
            }}
          >
            <option value="">Tutti i servizi</option>
            {keys.map((s) => (
              <option key={s} value={s}>
                {services[s]}
              </option>
            ))}
          </select>
        </label>
        <button
          className="hm-link"
          onClick={() => {
            setStreet("");
            setNear("");
            setFocus(false);
            select("");
          }}
        >
          Azzera filtri
        </button>
      </div>
      <p className="of-total" aria-live="polite">
        {rows.length} riferimenti · {mapped} in mappa
      </p>
      {selected && info ? (
        <div className="of-body">
          <div
            className="of-list"
            ref={list}
            role="group"
            aria-label="Annunci indicizzati"
          >
            {rows.map((r) => (
              <button
                key={r.id}
                aria-pressed={selected.id === r.id}
                onClick={() => {
                  select(r.id);
                  setFocus(false);
                }}
              >
                <span>
                  {streetName(r.street)}
                  <small>
                    {r.source} · {r.ref}
                  </small>
                </span>
              </button>
            ))}
          </div>
          <div className="of-geography">
            <div className="of-between">
              <span>
                <i /> Vie · <i /> Selezione · <i /> {services[service]}
              </span>
              <button
                className="hm-link"
                disabled={!info.cells.length}
                aria-pressed={focus && !!info.cells.length}
                onClick={() => setFocus(!focus)}
              >
                {focus && info.cells.length ? "Tutte le vie" : "Inquadra via"}
              </button>
            </div>
            <OfferMap
              rows={rows}
              selected={selected}
              select={select}
              service={service}
              focus={focus}
              streets={index.streets}
            />
            <p className="hm-note">
              I punti rappresentano tratti di via. Più annunci sulla stessa via
              si sfogliano toccando il numero.
            </p>
          </div>
          <section className="of-detail">
            <h2>{streetName(selected.street)}</h2>
            <p>
              Riscontro nell’indice web ·{" "}
              {selected.date.split("-").reverse().join("/")}
            </p>
            <a
              className="hm-link"
              target="_blank"
              rel="noopener noreferrer"
              href={selected.url}
            >
              Apri su {selected.source} ↗
            </a>
            {info.cells.length ? (
              <>
                <h3>Servizi lungo la via</h3>
                <p className="hm-note">
                  In linea d’aria · {info.covered} accessi su {info.accesses}{" "}
                  rappresentati
                </p>
                <div className="of-near">
                  {keys.map((k) => {
                    const item = info.nearby[k];
                    return (
                      item && (
                        <button
                          key={k}
                          aria-pressed={service === k}
                          onClick={() => {
                            setService(k);
                            setFocus(true);
                          }}
                        >
                          <span>{services[k]}</span>
                          <b>{distanceLabel(item)}</b>
                        </button>
                      )
                    );
                  })}
                </div>
              </>
            ) : (
              <p>
                Distanze non disponibili. Mancano una via certa o tratti
                localizzabili.
              </p>
            )}
          </section>
        </div>
      ) : (
        <p className="of-empty">Nessun riferimento con questi filtri.</p>
      )}
    </>
  );
}
