import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Flame } from "lucide-react";
import { flushSync } from "react-dom";
import { LogoMark } from "@/components/brand/Logo";
import { branchIcons } from "@/components/layout/DirectorySymbol";
import type { NewsItem } from "@/data/novita";
import { newsLanes } from "@/lib/newsLanes";

/** Il tronco, in pixel dal bordo. */
const TRUNK = 17;
/** Distanza fra una riga e il punto in cui il suo ramo lascia il tronco. */
const BEND = 20;

interface Shape {
  rows: number[];
  height: number;
  rail: number;
  step: number;
}

const tint = (branch: string) => `var(--news-${branch})`;

/**
 * Il disegno accanto alle righe. Misura i titoli e li collega: gli stessi fatti
 * sono scritti nell’elenco, quindi resta nascosto ai lettori di schermo.
 */
export function NewsGraph({
  upcoming,
  released,
  continues,
}: {
  upcoming: readonly NewsItem[];
  released: readonly NewsItem[];
  /** Sotto l’ultima riga ci sono altre novità da mostrare. */
  continues: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [shape, setShape] = useState<Shape>();
  const lanes = useMemo(
    () => newsLanes(upcoming, released),
    [upcoming, released],
  );

  useLayoutEffect(() => {
    // Il contenitore con le righe: qui il suo ref non sarebbe ancora pronto.
    const element = root.current?.parentElement;
    if (!element) return;
    const measure = () => {
      const width = element.clientWidth;
      const wide = width >= 600;
      const columns = Math.max(1, ...lanes.map(({ column }) => column));
      const room = (width * (wide ? 0.3 : 0.27) - TRUNK) / columns;
      const step = Math.max(8.5, Math.min(20, room));
      const rail = Math.round(TRUNK + step * columns + (wide ? 30 : 20));
      // La larghezza del disegno decide dove vanno a capo i titoli.
      if (element.style.getPropertyValue("--rail") !== `${rail}px`)
        element.style.setProperty("--rail", `${rail}px`);
      const { top } = element.getBoundingClientRect();
      const rows = [
        ...element.querySelectorAll<HTMLElement>("[data-news-point]"),
      ].map((point) => point.getBoundingClientRect().top - top + 10);
      setShape({ rows, height: element.clientHeight, rail, step });
    };
    measure();
    // Aprire una riga sposta le altre: il disegno le segue nello stesso fotogramma.
    const observer = new ResizeObserver(() => flushSync(measure));
    observer.observe(element);
    return () => observer.disconnect();
  }, [lanes]);

  if (!shape || shape.rows.length !== upcoming.length + released.length + 1)
    return <div className="news-graph" ref={root} aria-hidden="true" />;

  const { rows, height, rail, step } = shape;
  const now = rows[upcoming.length];
  const last = rows[rows.length - 1];
  const onTrunk = released.at(-1)?.branch === "sito";
  const radius = Math.min(8, step / 2);
  const x = (column: number) => TRUNK + step * column;
  const end = continues ? height : last + (onTrunk ? 0 : BEND + radius);
  const joined = new Map<number, number>();
  const node = Math.min(10, step * 0.62 + 1.5);

  const leave = (column: number, y: number) =>
    `M${TRUNK} ${y + radius}Q${TRUNK} ${y} ${TRUNK + radius} ${y}` +
    `H${x(column) - radius}Q${x(column)} ${y} ${x(column)} ${y - radius}`;

  const drawn = lanes.map((lane) => {
    const { column, top, bottom, branch } = lane;
    if (lane.upcoming) {
      const nth = joined.get(bottom) ?? 0;
      joined.set(bottom, nth + 1);
      const below = rows[bottom + 1];
      const y =
        nth * 5 +
        (bottom === upcoming.length || below === undefined
          ? rows[bottom] + BEND + 4
          : (rows[bottom] + below) / 2 + 2);
      return (
        <g key={`${branch}-${top}`} stroke={tint(branch)}>
          <path
            className="news-rise"
            d={`${leave(column, y)}V${rows[top] + 5}`}
          />
          <path
            d={`M${x(column) + 6} ${rows[top]}H${rail - 9}`}
            strokeOpacity={0.45}
            strokeWidth={1.5}
          />
        </g>
      );
    }
    const back = rows[top] - BEND;
    return (
      <path
        key={`${branch}-${top}`}
        stroke={tint(branch)}
        d={
          `${leave(column, rows[bottom] + BEND)}V${back + radius}` +
          `Q${x(column)} ${back} ${x(column) - radius} ${back}` +
          `H${TRUNK + radius}Q${TRUNK} ${back} ${TRUNK} ${back - radius}`
        }
      />
    );
  });

  return (
    <div className="news-graph" ref={root} aria-hidden="true">
      <svg width={rail} height={height} fill="none" strokeWidth={2}>
        {upcoming.length > 0 && (
          <path
            d={`M${TRUNK} ${rows[0] - 12}V${now - 20}`}
            className="news-ahead"
          />
        )}
        {released.length > 0 && (
          <path d={`M${TRUNK} ${now + 8}V${end}`} stroke={tint("sito")} />
        )}
        <path d={`M${TRUNK + 16} ${now}H${rail}`} className="news-today" />
        {/* I tratti più esterni sotto, quelli vicini al tronco sopra. */}
        {drawn.reverse()}
        {lanes.map(({ upcoming: waiting, column, top, branch }) =>
          waiting ? (
            <g key={`${branch}-${top}`}>
              {x(column) - TRUNK >= 20 && (
                <circle cx={x(column)} cy={now} r={3.4} fill={tint(branch)} />
              )}
              <circle
                cx={x(column)}
                cy={rows[top]}
                r={4.6}
                fill="hsl(var(--background))"
                stroke={tint(branch)}
              />
            </g>
          ) : null,
        )}
        {released.map(({ branch, kind, ref, title }, index) => {
          const row = upcoming.length + 1 + index;
          const lane = lanes.find(
            (one) =>
              !one.upcoming &&
              one.branch === branch &&
              row >= one.top &&
              row <= one.bottom,
          );
          const cx = lane ? x(lane.column) : TRUNK;
          const cy = rows[row];
          if (kind !== "section" && kind !== "start")
            return (
              <circle
                key={`${ref}-${title}`}
                cx={cx}
                cy={cy}
                r={5}
                fill={tint(branch)}
                stroke="hsl(var(--background))"
              />
            );
          const Icon = branchIcons[branch] ?? Flame;
          return (
            <g key={`${ref}-${title}`}>
              <circle
                cx={cx}
                cy={cy}
                r={node + 1}
                fill={tint(branch)}
                stroke="hsl(var(--background))"
              />
              <Icon
                x={cx - node * 0.68}
                y={cy - node * 0.68}
                size={node * 1.36}
                strokeWidth={2.4}
                color="hsl(var(--background))"
              />
            </g>
          );
        })}
      </svg>
      <span className="news-lamp" style={{ left: TRUNK, top: now }}>
        <LogoMark className="h-9 w-9" />
      </span>
    </div>
  );
}
