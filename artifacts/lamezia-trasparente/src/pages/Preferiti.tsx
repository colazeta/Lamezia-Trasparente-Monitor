import { useState } from "react";
import { ArrowRight, Check, Heart, Share2 } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { SaveButton } from "@/components/favorites/SaveButton";
import { SectionCover } from "@/components/layout/SectionCover";
import { PageMeta } from "@/components/seo/PageMeta";
import {
  favoriteGroups,
  favoriteItems,
  firstSuggestions,
  type FavoriteItem,
} from "@/lib/favoriteItems";
import {
  addFavorites,
  readShared,
  sharedPath,
  useFavorites,
  type FavoriteKey,
} from "@/lib/favorites";
import "./preferiti.css";

const places = [
  { href: "/vocabolario?vista=proverbi", label: "Proverbi" },
  { href: "/vocabolario", label: "Parole" },
  { href: "/poesie", label: "Poesie" },
  { href: "/leggende", label: "Leggende" },
];

function Rows({ items }: { items: FavoriteItem[] }) {
  return (
    <ul className="fav-list">
      {items.map(({ key, group, title, detail, href }) => (
        <li key={key} data-group={group}>
          <Link href={href}>
            <strong>{title}</strong>
            <span>{detail}</span>
          </Link>
          <SaveButton item={key} name={title} />
        </li>
      ))}
    </ul>
  );
}

function Groups({ items }: { items: FavoriteItem[] }) {
  return favoriteGroups.map(({ id, title }) => {
    const own = items.filter(({ group }) => group === id);
    return own.length ? (
      <section key={id} aria-labelledby={`fav-${id}`}>
        <h2 id={`fav-${id}`}>
          {title} <span>{own.length}</span>
        </h2>
        <Rows items={own} />
      </section>
    ) : null;
  });
}

function Share({ keys }: { keys: readonly FavoriteKey[] }) {
  const [state, setState] = useState<"copied" | "manual">();
  const url = new URL(sharedPath(keys), window.location.origin).href;
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: "I miei preferiti · a Lumera", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setState("copied");
    } catch (error) {
      // Closing the share sheet is a choice, not a failure.
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setState("manual");
    }
  }
  return (
    <div className="fav-share">
      <button type="button" onClick={share} aria-live="polite">
        {state === "copied" ? (
          <Check size={18} aria-hidden="true" />
        ) : (
          <Share2 size={18} aria-hidden="true" />
        )}
        {state === "copied" ? "Link copiato" : "Condividi l’elenco"}
      </button>
      {state === "manual" && (
        <input
          readOnly
          aria-label="Link all’elenco"
          value={url}
          onFocus={(event) => event.target.select()}
        />
      )}
      <p>
        I preferiti restano in questo browser, che può cancellarli dopo giorni
        senza visite. Con il link li ritrovi, anche altrove.
      </p>
    </div>
  );
}

function OwnList() {
  const saved = useFavorites();
  // A record taken off stays in its place until the visitor leaves the page,
  // so that a slip can be undone from the same heart.
  const [opened] = useState(saved);
  const [starting] = useState(() => !favoriteItems(saved).length);
  if (starting)
    return (
      <>
        <p className="fav-lead">
          Tocca il cuore per salvare. È accanto a ogni proverbio, parola, poesia
          e leggenda.
        </p>
        <Rows items={favoriteItems(firstSuggestions)} />
        <nav className="fav-places" aria-label="Dove trovare altro da salvare">
          {places.map(({ href, label }) => (
            <Link key={href} href={href}>
              {label}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </>
    );
  const added = saved.filter((key) => !opened.includes(key));
  return (
    <>
      <Groups items={favoriteItems([...added, ...opened])} />
      {saved.length > 0 && <Share keys={saved} />}
    </>
  );
}

function SharedList({ keys }: { keys: FavoriteKey[] }) {
  const saved = useFavorites();
  const [, navigate] = useLocation();
  const missing = keys.filter((key) => !saved.includes(key));
  return (
    <>
      <div className="fav-shared">
        {missing.length > 0 && (
          <button
            type="button"
            onClick={() => {
              addFavorites(missing);
              navigate("/preferiti");
            }}
          >
            <Heart size={18} aria-hidden="true" />
            Salva tutti
          </button>
        )}
        <Link href="/preferiti">I tuoi preferiti</Link>
      </div>
      <Groups items={favoriteItems(keys)} />
    </>
  );
}

/** `/preferiti`: ciò che chi legge ha salvato, solo sul suo dispositivo. */
export function Preferiti() {
  const shared = favoriteItems(readShared(useSearch())).map(({ key }) => key);
  return (
    <div className="civic-wrap favorites">
      <PageMeta
        title="Preferiti — a Lumera"
        description="Le parole, i proverbi, le poesie e le leggende che hai salvato."
        path="/preferiti"
        noIndex
      />
      <SectionCover section="tradizioni" title={shared.length ? "Elenco condiviso" : "Preferiti"} />
      {shared.length ? <SharedList keys={shared} /> : <OwnList />}
    </div>
  );
}
