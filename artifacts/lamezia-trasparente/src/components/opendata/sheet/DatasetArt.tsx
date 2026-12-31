import type { ReactNode } from "react";

// Figure semplici, della stessa famiglia della pompa di Carburanti.
const INK = "var(--art-ink)", RUST = "var(--art-rust)", RED = "var(--art-red)", CREAM = "var(--art-cream)";

function Person({ x, y, size, coat }: { x: number; y: number; size: number; coat: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M-19 62V30a19 19 0 0 1 38 0v32z" fill={coat} />
      <circle cy="-2" r="13" fill={CREAM} />
      <path d="M-13-3a13 13 0 0 1 26 0q-13-9-26 0" fill={INK} />
    </g>
  );
}

const drawings: Record<string, ReactNode> = {
  "lamezia-air-traffic-monthly": (
    <g transform="rotate(42 66 78)">
      <path d="M58 30q8-22 16 0v98H58z" fill={RED} />
      <path d="M58 66 12 96v11l46-15zM74 66l46 30v11L74 92z" fill={RUST} />
      <path d="m58 116-17 11v8l25-6 25 6v-8l-17-11z" fill={INK} />
      <path d="M61 34h10M62 40h8" stroke={CREAM} strokeWidth="3" />
    </g>
  ),
  "lamezia-climate-daily": (
    <>
      <circle cx="50" cy="60" r="23" fill={RED} />
      <path d="M50 24v-9M17 60H8M26 36l-7-7M74 36l7-7" stroke={RUST} strokeWidth="5" strokeLinecap="round" />
      <path d="M44 104a19 19 0 0 1 3-38 25 25 0 0 1 48 6 16 16 0 0 1 1 32z" fill={CREAM} />
      <path d="m56 112-5 14m21-14-5 14m21-14-5 14" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  "lamezia-tourist-stays-2025": (
    <>
      <path d="M48 52V36q0-7 7-7h24q7 0 7 7v16" fill="none" stroke={INK} strokeWidth="6" />
      <rect x="23" y="50" width="88" height="90" rx="10" fill={RED} />
      <path d="M41 50h9v90h-9zM84 50h9v90h-9z" fill={RUST} />
      <circle cx="67" cy="93" r="13" fill={CREAM} />
      <path d="m67 84 3 6 6 1-5 4 1 7-5-4-5 4 1-7-5-4 6-1z" fill={INK} />
      <path d="M30 140h12v5H30zM92 140h12v5H92z" fill={INK} />
    </>
  ),
  "lamezia-demographic-trend": (
    <>
      <Person x={35} y={78} size={1.02} coat={INK} />
      <Person x={99} y={78} size={1.02} coat={RUST} />
      <Person x={67} y={70} size={1.25} coat={RED} />
    </>
  ),
  "lamezia-household-composition-2023": (
    <>
      <path d="M24 74h86v71H24z" fill={CREAM} />
      <path d="M12 78 67 28l55 50-7 8-48-43-48 43z" fill={RED} />
      <path d="M87 36h12v23l-12-11z" fill={RUST} />
      <path d="M57 102h20v43H57z" fill={RUST} />
      <path d="M33 92h15v15H33zM86 92h15v15H86z" fill={INK} />
    </>
  ),
  "lamezia-foreign-residents-age-sex": (
    <>
      <circle cx="67" cy="82" r="43" fill={INK} />
      <path d="M41 60q17-14 25-6-1 12-13 13-3 11-13 9-6-7 1-16zM76 74q17-7 26 6-4 17-15 24-12-4-9-15-6-9-2-15zM48 96q11-1 12 9-4 9-9 8-6-8-3-17z" fill={RED} />
      <path d="M24 82h86M67 39q-25 43 0 86m0-86q25 43 0 86" fill="none" stroke={CREAM} strokeWidth="2" opacity=".6" />
      <path d="M67 125v20m-17 0h34" stroke={RUST} strokeWidth="6" />
    </>
  ),
  "lamezia-families-children": (
    <>
      <Person x={46} y={62} size={1.35} coat={RED} />
      <Person x={92} y={97} size={0.82} coat={INK} />
    </>
  ),
  "ibmdr-donazione-midollo-2025": (
    <>
      <path d="M67 24q38 46 38 73a38 38 0 0 1-76 0q0-27 38-73z" fill={RED} />
      <path d="M67 118C44 101 46 82 57 82q7 0 10 8 3-8 10-8c11 0 13 19-10 36z" fill={CREAM} />
    </>
  ),
  "istat-census-sections-lamezia-2023": (
    <>
      <path d="m16 50 34-14v88l-34 14z" fill={CREAM} />
      <path d="m50 36 34 14v88l-34-14z" fill={RUST} />
      <path d="m84 50 34-14v88l-34 14z" fill={RED} />
      <path d="m16 82 34-14 34 14 34-14M33 43v88m34-88v88m34-88v88" fill="none" stroke={INK} strokeWidth="2" opacity=".55" />
      <path d="M84 44q16 0 16 16 0 11-16 27-16-16-16-27 0-16 16-16z" fill={INK} />
      <circle cx="84" cy="61" r="6" fill={CREAM} />
    </>
  ),
  "beni-confiscati-lamezia-documentati": (
    <>
      <path d="M26 52h66v93H26z" fill={RED} />
      <path d="M20 44h78v10H20z" fill={RUST} />
      <path d="M36 66h13v15H36zm33 0h13v15H69zM36 94h13v15H36zm33 0h13v15H69z" fill={CREAM} />
      <path d="M52 118h15v27H52z" fill={INK} />
      <circle cx="102" cy="88" r="13" fill="none" stroke={INK} strokeWidth="7" />
      <path d="M102 101v37m0-7h11m-11-13h9" stroke={INK} strokeWidth="7" />
    </>
  ),
  "lamezia-pnrr-projects": (
    <>
      <path d="M70 108h42v37H70z" fill={CREAM} />
      <path d="M70 120h42M84 108v37m14-37v37" stroke={RUST} strokeWidth="3" />
      <path d="M36 34h10v111H36z" fill={RED} />
      <path d="M12 34h104v8H12z" fill={RUST} />
      <path d="m41 16 62 19M41 16 18 35M41 16v20" stroke={INK} strokeWidth="3" />
      <path d="M12 42h17v14H12z" fill={INK} />
      <path d="M91 42v38" stroke={INK} strokeWidth="3" />
      <path d="M78 80h26v13H78z" fill={RED} />
      <path d="M24 137h34v8H24z" fill={INK} />
    </>
  ),
  "catalogo-comunale": (
    <>
      <path d="M22 60h34l9 11h47v74H22z" fill={RUST} />
      <path d="M36 34h54v66H36z" fill={CREAM} />
      <path d="M45 48h36M45 59h36M45 70h22" stroke={INK} strokeWidth="4" />
      <path d="M12 88h110l-12 57H24z" fill={RED} />
      <path d="M56 108h22v9H56z" fill={CREAM} />
    </>
  ),
  carburanti: (
    <>
      <path d="M78 72q17 2 17 24v14q0 14 10 10 6-3 4-26l-2-38-13-18" fill="none" stroke={INK} strokeWidth="6" />
      <rect x="24" y="23" width="58" height="122" rx="8" fill={RED} />
      <rect x="32" y="33" width="42" height="32" rx="4" fill={INK} />
      <path d="M53 88q-22 26 0 29t0-29" fill={CREAM} />
      <path d="M16 136h74v9H16z" fill={INK} />
    </>
  ),
};

export function DatasetArt({ id, className }: { id: string; className?: string }) {
  const drawing = drawings[id];
  if (!drawing) return null;
  return (
    <svg className={className} viewBox="0 0 134 145" aria-hidden="true">
      <circle cx="67" cy="82" r="60" fill="var(--art-disc)" />
      {drawing}
    </svg>
  );
}
