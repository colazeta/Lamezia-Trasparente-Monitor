export interface DatasetPreview {
  value: string;
  unit: string;
  axis: string;
  kind?: "line" | "ratio";
  points: [string, number | null][];
}

declare const __OPEN_DATA_PREVIEWS__: Record<string, DatasetPreview>;

function PreviewPlot({ kind, points }: DatasetPreview) {
  if (kind === "ratio") {
    const part = points[0]?.[1];
    const total = points[1]?.[1];
    if (part == null || !total) return null;
    return (
      <svg
        className="od-ring"
        viewBox="0 0 56 56"
        fill="none"
        stroke="currentColor"
        strokeWidth="7"
        aria-hidden="true"
      >
        <circle cx="28" cy="28" r="23" opacity=".14" />
        <circle
          cx="28"
          cy="28"
          r="23"
          pathLength="100"
          strokeDasharray={`${(100 * part) / total} 100`}
          transform="rotate(-90 28 28)"
        />
      </svg>
    );
  }
  const numbers = points.flatMap(([, n]) => (n == null ? [] : [n]));
  if (!numbers.length) return null;
  // Counts start at zero. Only the time-series line uses its observed range.
  const min = kind === "line" ? Math.min(...numbers) : Math.min(...numbers, 0);
  const max = kind === "line" ? Math.max(...numbers) : Math.max(...numbers, 0);
  const y = (n: number) =>
    max === min ? 28 : 52 - ((n - min) / (max - min)) * 48;
  const step = 144 / points.length;
  const x = (i: number) => step * (i + 0.5);
  const zero = y(0);
  const width = Math.min(20, step * 0.76);
  return (
    <svg
      className="od-trend"
      viewBox="0 0 144 56"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {kind !== "line" && (
        <path d={`M0 ${zero}h144`} stroke="currentColor" opacity=".4" />
      )}
      {points.map(([label, n], i) => {
        if (n == null) return null;
        const previous = points[i - 1]?.[1];
        return kind === "line" ? (
          <g key={label}>
            {previous != null && (
              <line
                x1={x(i - 1)}
                x2={x(i)}
                y1={y(previous)}
                y2={y(n)}
                stroke="currentColor"
                strokeWidth={2}
                vectorEffect="non-scaling-stroke"
              />
            )}
            <circle
              cx={x(i)}
              cy={y(n)}
              r={i === points.length - 1 ? 3.5 : 2}
              fill="currentColor"
            >
              <title>
                {label} · {n.toLocaleString("it-IT", { useGrouping: "always" })}
              </title>
            </circle>
          </g>
        ) : (
          <rect
            key={label}
            x={x(i) - width / 2}
            y={Math.min(y(n), zero)}
            width={width}
            height={Math.abs(y(n) - zero)}
            rx={Math.min(width / 3, 3)}
            fill={n < 0 ? "hsl(var(--chart-1))" : "currentColor"}
          >
            <title>
              {label} · {n.toLocaleString("it-IT", { useGrouping: "always" })}
            </title>
          </rect>
        );
      })}
    </svg>
  );
}

export function DatasetVisual({ id }: { id: string }) {
  const preview = __OPEN_DATA_PREVIEWS__[id];
  if (!preview) return null;
  return (
    <span className="od-visual" id={`od-visual-${id}`}>
      <span className="od-stat">
        <b>{preview.value}</b> {preview.unit}
      </span>
      <span className="od-graph">
        <PreviewPlot {...preview} />
        {preview.axis}
      </span>
    </span>
  );
}
