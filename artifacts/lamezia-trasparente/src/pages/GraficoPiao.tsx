import { useId, useState } from "react";
import { dimensioni, type Voce } from "../lib/piao/registro";

// Posizioni delle sole didascalie. Stato, ordine e ampiezza dipendono dal registro.
const etichette: Record<string, [string, number, number]> = {
  D1: ["Gestore UIF", 0, -135],
  D2: ["Infostat", 116, -81],
  D3: ["Ufficio di|supporto", 135, 23],
  D4: ["Anomalie", 84, 121],
  D5: ["Procedimenti", -84, 121],
  D6: ["Strumenti", -129, 23],
  D7: ["Formazione", -108, -81],
};
const punto = (gradi: number, r: number) => {
  const rad = (gradi * Math.PI) / 180;
  return [r * Math.sin(rad), -r * Math.cos(rad)];
};
const passo = 360 / dimensioni.length;
function settore(angolo: number) {
  const a = angolo - passo / 2 + 2.6,
    b = angolo + passo / 2 - 2.6;
  return `M${punto(a, 102)} A102 102 0 0 1 ${punto(b, 102)}
    L${punto(b, 62)} A62 62 0 0 0 ${punto(a, 62)}Z`;
}
export function GraficoPiao({
  apri,
  filtro,
  attiva,
}: {
  apri: (v: Voce) => void;
  filtro?: string;
  attiva?: string;
}) {
  const pattern = useId();
  const [focus, setFocus] = useState<Voce>();
  return (
    <svg
      className="pi-wheel"
      viewBox="-220 -151 440 302"
      role="group"
      aria-label="Antiriciclaggio. Apri uno dei sette ambiti"
    >
      <defs>
        <pattern
          id={pattern}
          patternUnits="userSpaceOnUse"
          width="5"
          height="5"
          patternTransform="rotate(32)"
        >
          <path
            d="M0 0V5"
            stroke="currentColor"
            opacity=".14"
            strokeWidth="2"
          />
        </pattern>
      </defs>
      <g aria-hidden="true" fill="none" stroke="currentColor">
        <circle
          r="116"
          opacity=".22"
          strokeDasharray="1 3.05"
          strokeWidth="5"
        />
        <circle r="109" opacity=".32" strokeWidth=".7" />
        <circle r="54" opacity=".3" strokeWidth=".6" />
      </g>
      {dimensioni.map((v, i) => {
        const a = passo * i,
          [cx, cy] = punto(a, 82),
          [nom, x, y] = etichette[v.id] ?? [v.titolo, 0, 0];
        const anchor = x === 0 ? "middle" : x < 0 ? "end" : "start";
        const lines = nom.split("|");
        const path = settore(a);
        return (
          <a
            key={v.id}
            href={"/piao?scheda=" + v.id}
            data-stato={v.stato}
            data-dim={
              focus ? focus.id !== v.id : Boolean(filtro && v.stato !== filtro)
            }
            aria-label={v.id + " · " + v.titolo + " · " + v.stato}
            aria-current={attiva === v.id ? "true" : undefined}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setFocus(v);
            }}
            onPointerLeave={() => setFocus(undefined)}
            onFocus={() => setFocus(v)}
            onBlur={() => setFocus(undefined)}
            onClick={(e) => {
              if (
                e.button !== 0 ||
                e.ctrlKey ||
                e.metaKey ||
                e.shiftKey ||
                e.altKey
              )
                return;
              e.preventDefault();
              setFocus(undefined);
              apri(v);
            }}
          >
            <path
              d={path}
              className="pi-segment"
              strokeLinejoin="round"
              strokeWidth="4"
            />
            {v.stato === "Da verificare" && (
              <path
                d={path}
                fill={"url(#" + pattern + ")"}
                pointerEvents="none"
              />
            )}
            <text
              className="pi-index"
              x={cx}
              y={cy}
              textAnchor="middle"
              dy=".35em"
            >
              {v.id}
            </text>
            <path
              d={`M${punto(a, 108)} L${punto(a, 120)} L${x - Math.sign(x) * 8} ${x === 0 ? y + 10 : y}`}
              fill="none"
              stroke="currentColor"
              opacity=".75"
            />
            <circle
              cx={punto(a, 108)[0]}
              cy={punto(a, 108)[1]}
              r="2.4"
              fill="currentColor"
            />
            <text className="pi-name" textAnchor={anchor}>
              {lines.map((l, n) => (
                <tspan
                  key={l}
                  x={x}
                  y={y}
                  dy={0.34 + (n - (lines.length - 1) / 2) * 1.13 + "em"}
                >
                  {l}
                </tspan>
              ))}
            </text>
          </a>
        );
      })}
      <g
        aria-hidden="true"
        textAnchor="middle"
        className="pi-center"
        data-stato={focus?.stato}
      >
        {focus ? (
          <>
            <text y="-4" fontSize="27" fontWeight="680">
              {focus.id}
            </text>
            <text y="15" fontSize="11.5" fontWeight="630" fill="currentColor">
              {focus.stato}
            </text>
          </>
        ) : (
          <>
            <text y="9" fontSize="51" fontWeight="620">
              {dimensioni.length}
            </text>
            <text y="29" fontSize="11" fontWeight="600" letterSpacing="1.8">
              AMBITI
            </text>
          </>
        )}
      </g>
    </svg>
  );
}
