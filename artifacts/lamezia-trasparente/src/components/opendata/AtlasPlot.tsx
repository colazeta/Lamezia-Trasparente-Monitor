import {
  air,
  weather,
  pop,
  fuel,
  dateLabel,
  fmt,
  type Point,
  type Value,
} from "./series";

export function AtlasPlot({
  id,
  rows,
  field,
  index,
  pick,
}: {
  id: string;
  rows: Point[];
  field: number;
  index: number;
  pick: (i: number) => void;
}) {
  const airport = id === air && !field,
    climate = id === weather && !field,
    prices = id === fuel && !field;
  const overlay = airport || climate || prices;
  const fields = climate ? [1, 2, 3, 0] : prices ? [1, 2, 0] : [field];
  const values = rows
    .flatMap((r) => [
      ...fields.map((f) => r.values[f]),
      r.previous?.[field],
      airport ? (r.values[1] ?? 0) + (r.values[2] ?? 0) : null,
    ])
    .filter((n): n is number => n != null);
  const low = Math.min(...values, airport || !values.length ? 0 : Infinity),
    high = Math.max(...values, values.length ? -Infinity : 1);
  const days = rows[0]!.label.length === 10 && /^\d{4}-/.test(rows[0]!.label);
  const positions = rows.map((r, j) => (days ? Date.parse(r.label) : j));
  const x = (i: number) =>
    16 +
    (288 * (positions[i]! - positions[0]!)) /
      (positions.at(-1)! - positions[0]! || 1);
  const y = (n: number) => 107 - ((n - low) * 92) / (high - low || 1);
  const color = (f: number) =>
    f === 1
      ? "var(--ice)"
      : f === 2
        ? "var(--heat)"
        : f === 3
          ? "var(--paper)"
          : "var(--sun)";
  function line(get: (r: Point) => Value, stroke: string, dash = false) {
    let path = "",
      last = -2;
    const marks = rows.map((r, i) => {
      const n = get(r);
      if (n == null) return null;
      const first =
        i - last !== 1 || (days && positions[i]! - positions[last]! > 86400000);
      path += (first ? "M" : "L") + x(i) + " " + y(n);
      last = i;
      return i === index || rows.length <= 12 || first ? (
        <circle
          key={i}
          cx={x(i)}
          cy={y(n)}
          r={i === index ? 4 : 2}
          fill={stroke}
        />
      ) : null;
    });
    return (
      <g>
        <path
          d={path}
          fill="none"
          stroke={stroke}
          strokeWidth={dash ? 1.5 : 2}
          strokeDasharray={dash ? "4 3" : undefined}
        />
        {marks}
      </g>
    );
  }
  const pickX = (el: HTMLElement, clientX: number) => {
    const box = el.getBoundingClientRect(),
      at = ((clientX - box.left) * 320) / box.width;
    pick(
      rows.reduce(
        (best, _, i) =>
          Math.abs(x(i) - at) < Math.abs(x(best) - at) ? i : best,
        0,
      ),
    );
  };
  return (
    <>
      <div className="sa-key">
        {airport ? (
          <>
            <span>Nazionali</span>
            <span>Internazionali</span>
            <span>┄ Totale anno prima</span>
          </>
        ) : climate || prices ? (
          <>
            <span>{climate ? "Minima" : "Minimo"}</span>
            <span>{climate ? "Media" : "Mediana"}</span>
            <span>{climate ? "Massima" : "Massimo"}</span>
            {climate && <span>┄ Normale</span>}
          </>
        ) : (
          <span>
            {rows[index]!.previous
              ? "Linea tratteggiata · anno precedente"
              : "Seleziona un punto"}
          </span>
        )}
      </div>
      <div
        className="sa-plot"
        role="slider"
        aria-label="Periodo del grafico"
        aria-valuemin={0}
        aria-valuemax={rows.length - 1}
        aria-valuenow={index}
        aria-valuetext={
          dateLabel(rows[index]!.label) +
          " · " +
          fmt(rows[index]!.values[field])
        }
        tabIndex={0}
        onKeyDown={(e) => {
          const target = (
            {
              ArrowLeft: index - 1,
              ArrowRight: index + 1,
              Home: 0,
              End: rows.length - 1,
            } as Record<string, number>
          )[e.key];
          if (target != null) {
            e.preventDefault();
            pick(Math.max(0, Math.min(rows.length - 1, target)));
          }
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          pickX(e.currentTarget, e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.buttons === 1) pickX(e.currentTarget, e.clientX);
        }}
      >
        <svg viewBox="0 0 320 132" aria-hidden="true">
          <path
            d="M0 15H320M0 61H320M0 107H320"
            stroke="currentColor"
            opacity=".25"
            strokeDasharray="2 4"
          />
          <path
            d={"M" + x(index) + " 4V110"}
            stroke="currentColor"
            opacity=".46"
            strokeDasharray="3 3"
          />
          {airport ? (
            rows.map((r, i) => {
              const n = r.values[1],
                m = r.values[2];
              return n == null || m == null ? null : (
                <g key={r.label} opacity={i === index ? 1 : 0.72}>
                  <rect
                    x={x(i) - 8}
                    y={y(n)}
                    width="16"
                    height={107 - y(n)}
                    fill="var(--sea)"
                  />
                  <rect
                    x={x(i) - 8}
                    y={y(n + m)}
                    width="16"
                    height={y(n) - y(n + m)}
                    fill="var(--sun)"
                  />
                </g>
              );
            })
          ) : (
            <>
              {(prices || climate) &&
                rows.slice(1).map((b, j) => {
                  const a = rows[j]!,
                    l = a.values[1],
                    h = a.values[2],
                    m = b.values[1],
                    n = b.values[2];
                  if (
                    l == null ||
                    h == null ||
                    m == null ||
                    n == null ||
                    positions[j + 1]! - positions[j]! > 86400000
                  )
                    return null;
                  return (
                    <polygon
                      key={j}
                      points={[
                        [x(j), y(l)],
                        [x(j), y(h)],
                        [x(j + 1), y(n)],
                        [x(j + 1), y(m)],
                      ]
                        .map((p) => p.join(","))
                        .join(" ")}
                      fill="var(--ice)"
                      opacity=".15"
                    />
                  );
                })}
              {fields.map((f) => (
                <g key={f}>
                  {line(
                    (r) => r.values[f],
                    overlay ? color(f) : "var(--sun)",
                    climate && f === 3,
                  )}
                </g>
              ))}
            </>
          )}
          {line((r) => r.previous?.[field], "var(--paper)", true)}
          {rows.map((r, i) => {
            const dense = rows.length > 12;
            if (dense && i !== 0 && i !== rows.length - 1) return null;
            return (
              <text
                key={i}
                x={x(i)}
                y="127"
                fontSize="10"
                textAnchor="middle"
                fill={i === index ? "var(--sun)" : "currentColor"}
              >
                {id === pop
                  ? r.label
                  : days
                    ? r.label.slice(-2)
                    : dateLabel(r.label).slice(0, 3)}
              </text>
            );
          })}
        </svg>
      </div>
    </>
  );
}
