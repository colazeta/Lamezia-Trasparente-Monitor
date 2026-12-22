import { Link } from "wouter";
import { ArrowRight, ChevronDown } from "lucide-react";
import {
  christmasEve,
  clementineInSeason,
  easter,
  sources,
  type Dish,
} from "@/data/sapori";
import "./sapori.css";

const word = (id: string) => "/vocabolario/?voce=" + encodeURIComponent(id);

function Source({ id }: { id: keyof typeof sources }) {
  const source = sources[id];
  return (
    <p>
      Fonte:{" "}
      <a href={source.url} target="_blank" rel="noopener noreferrer">
        {source.title}
      </a>
      . {source.publication}.
    </p>
  );
}

function OliveBranch() {
  return (
    <svg className="sp-branch" viewBox="0 0 390 260" aria-hidden="true">
      <path
        className="sp-wood"
        strokeWidth="10"
        d="M-10 40C90 24 210 34 400 92"
      />
      <g className="sp-leaf">
        <path d="M30 36C46-10 96-30 132-22C126 14 84 44 30 36Z" />
        <path d="M196 42C224 4 274-10 306 6C290 38 244 56 196 42Z" />
        <path d="M286 62C296 104 334 128 372 126C372 90 340 58 286 62Z" />
        <path d="M20 38C8 78 26 122 54 140C74 106 62 58 20 38Z" />
      </g>
      <path className="sp-wood" strokeWidth="7" d="M124 80C126 60 122 46 118 32" />
      <ellipse className="sp-leaf" cx="124" cy="150" rx="52" ry="72" />
      <path
        className="sp-shade"
        d="M124 78C158 82 176 114 176 150C176 190 154 222 124 222C148 196 154 122 124 78Z"
      />
      <ellipse
        className="sp-shine"
        cx="100"
        cy="122"
        rx="7"
        ry="17"
        transform="rotate(14 100 122)"
      />
      <path className="sp-wood" strokeWidth="7" d="M238 108C240 86 236 66 230 46" />
      <ellipse className="sp-ripe" cx="238" cy="170" rx="46" ry="64" />
      <ellipse
        className="sp-glint"
        cx="217"
        cy="144"
        rx="6"
        ry="15"
        transform="rotate(14 217 144)"
      />
    </svg>
  );
}

const GRAPES = [
  [40, 70, 1],
  [102, 70, 1],
  [54, 104, 1],
  [88, 136, 1],
  [72, 66, 0],
  [90, 102, 0],
  [56, 138, 0],
  [72, 168, 0],
];

function Grapes() {
  return (
    <svg viewBox="0 0 136 200" aria-hidden="true">
      <path className="sp-stalk" d="M70 40C70 24 76 12 92 4" />
      <path
        className="sp-vine"
        d="M72 32C56 4 22 6 12 26C30 28 30 44 46 46C58 48 68 42 72 32Z"
      />
      {GRAPES.map(([x, y, dark]) => (
        <circle
          key={x + "-" + y}
          className={dark ? "sp-grape-dark" : "sp-grape"}
          cx={x}
          cy={y}
          r="19"
        />
      ))}
    </svg>
  );
}

function Clementine() {
  return (
    <svg viewBox="0 0 136 136" aria-hidden="true">
      <circle className="sp-peel" cx="68" cy="68" r="66" />
      <circle className="sp-pith" cx="68" cy="68" r="55" />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path
          key={angle}
          className="sp-peel"
          transform={`rotate(${angle} 68 68)`}
          d="M68 61L50 22A48 48 0 0 1 86 22Z"
        />
      ))}
    </svg>
  );
}

function Dishes({ items }: { items: Dish[] }) {
  return (
    <ul className="sp-dishes">
      {items.map((dish) => (
        <li key={dish.voce}>
          <a href={word(dish.voce)}>
            <h3>{dish.name}</h3>
            <p>{dish.text}</p>
            <span>
              Parola e fonti <ArrowRight size={17} aria-hidden="true" />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Sapori({ today = new Date() }: { today?: Date }) {
  return (
    <div className="sp-page">
      <header className="sp-hero">
        <p className="sp-name">Sapori del Lametino</p>
        <h1>Vino vecchio, olio nuovo</h1>
        <p className="sp-saying">
          «Vinu viacchju, ma uagliu nuavu», dice un proverbio di Sambiase.
        </p>
        <p>
          Dalla raccolta di Santo Sesto, nel{" "}
          <a href={word("uagliu")}>Vocabolario lametino</a>
        </p>
      </header>

      <nav className="sp-nav" aria-label="In questa pagina">
        <a href="#prodotti">Prodotti</a>
        <a href="#vigilia">Vigilia</a>
        <a href="#pasqua">Pasqua</a>
      </nav>

      <section id="prodotti" className="sp-oil" aria-labelledby="sp-olio">
        <OliveBranch />
        <div>
          <h2 id="sp-olio">Olio Lametia DOP</h2>
          <p className="sp-lead">
            La raccolta delle olive si chiude al più tardi il{" "}
            <strong>15 gennaio</strong>.
          </p>
          <p className="sp-figure">
            <strong>90%</strong>
            <span>almeno di una sola oliva, la Carolea</span>
          </p>
          <p>
            Le olive si lavorano entro due giorni dalla raccolta. La zona
            comprende nove comuni, tra cui Lamezia Terme.
          </p>
          <details open>
            <summary>
              Le regole riviste a luglio
              <ChevronDown size={20} aria-hidden="true" />
            </summary>
            <p>
              Un decreto del 22 luglio 2026 ha modificato il disciplinare.
              Resta da confrontare con il testo precedente per sapere che cosa
              cambia.
            </p>
            <Source id="decretoOlio" />
          </details>
        </div>
      </section>

      <div className="sp-pair">
        <section className="sp-wine" aria-labelledby="sp-vino">
          <div>
            <h2 id="sp-vino">Vino Lamezia DOC</h2>
            <p>
              Denominazione dal 1978. Una filastrocca dei mestieri cita
              Sambiase per il suo <a href={word("vinu")}>vinu</a>.
            </p>
            <details>
              <summary>
                Verifica tu
                <ChevronDown size={20} aria-hidden="true" />
              </summary>
              <p>
                Nel rosso Gaglioppo e Magliocco pesano dal 35 al 45%, Greco
                nero e Marsigliana dal 25 al 45%. La zona comprende nove
                comuni.
              </p>
              <Source id="disciplinareVino" />
            </details>
          </div>
          <Grapes />
        </section>
        <section className="sp-citrus" aria-labelledby="sp-clementine">
          <div>
            <h2 id="sp-clementine">Clementine di Calabria IGP</h2>
            <p>
              La Piana di Lamezia è tra le zone più coltivate. Si raccolgono da
              ottobre a febbraio.
              {clementineInSeason(today) && (
                <strong> Adesso sono di stagione.</strong>
              )}
            </p>
            <details>
              <summary>
                Verifica tu
                <ChevronDown size={20} aria-hidden="true" />
              </summary>
              <p>
                La denominazione riguarda comuni di tutte e cinque le province
                calabresi, non solo il Lametino.
              </p>
              <Source id="arsac" />
            </details>
          </div>
          <Clementine />
        </section>
      </div>

      <section id="vigilia" className="sp-eve" aria-labelledby="sp-vigilia">
        <h2 id="sp-vigilia">A tavola la Vigilia</h2>
        <p>I piatti ricordati nelle poesie in dialetto.</p>
        <Dishes items={christmasEve} />
      </section>

      <section id="pasqua" className="sp-easter" aria-labelledby="sp-pasqua">
        <h2 id="sp-pasqua">Poi viene Pasqua</h2>
        <Dishes items={easter} />
      </section>

      <section className="sp-tell" aria-labelledby="sp-racconta">
        <h2 id="sp-racconta">In casa tua si fa in un altro modo?</h2>
        <Link href="/contatti" className="sp-button">
          Racconta un sapore
        </Link>
        <p>
          Pubblichiamo solo con il tuo consenso. Raccolta parziale: i prodotti
          tradizionali (PAT) sono ancora da verificare. Non facciamo
          classifiche e non promuoviamo aziende.
        </p>
      </section>
    </div>
  );
}
