import type { CSSProperties } from "react";
import type { Passo } from "./passi";

const FIAMMA =
  "M10.9 2.2C12 7.4 17 10.4 17 16.8C17 21.5 13.9 24.6 10 24.6C6 24.6 3 21.6 3 17.2C3 13.8 5 11.8 5.9 8.9C6.9 10.1 7.5 11.2 8.3 12.1C9.9 9.4 11.2 6.4 10.9 2.2Z";
const CUORE =
  "M10.4 12.4C11 15 13.4 16.4 13.4 19.6C13.4 22.3 11.9 23.8 10 23.8C8 23.8 6.6 22.3 6.6 20C6.6 17.2 9.6 15.8 10.4 12.4Z";

/**
 * Un lucignolo: spento, acceso in punta o con una fiamma via via più grande.
 * È un segno decorativo, il testo accanto dice sempre lo stesso passo.
 */
export function Fiamma({
  passo,
  style,
  ...dati
}: {
  passo: Passo;
  style?: CSSProperties;
  "data-id"?: string;
  "data-off"?: boolean;
}) {
  return (
    <span className="pl-flame" data-passo={passo} style={style} {...dati}>
      <svg viewBox="1 1 18 29" aria-hidden="true" focusable="false">
        <path
          className="pl-wick"
          d={passo === "nessuno" ? "M10 29V20" : "M10 29V23.5"}
        />
        {passo === "linee" && <circle cx="10" cy="21.6" r="2.7" />}
        {(passo === "citazione" ||
          passo === "atto" ||
          passo === "risultato") && <path className="pl-outer" d={FIAMMA} />}
        {passo === "risultato" && <path className="pl-inner" d={CUORE} />}
      </svg>
    </span>
  );
}
