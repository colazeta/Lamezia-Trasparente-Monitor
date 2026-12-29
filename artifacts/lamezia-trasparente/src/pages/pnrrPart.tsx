import { createContext, useContext, type HTMLAttributes } from "react";

/** Titoli interni alla scheda PNRR: h4 nell’elenco, h2 nella pagina del progetto. */
export const PnrrPartLevel = createContext<2 | 4>(4);

export function PartTitle({ sub, ...props }: HTMLAttributes<HTMLHeadingElement> & { sub?: boolean }) {
  const level = useContext(PnrrPartLevel) + (sub ? 1 : 0);
  const Tag = `h${level}` as "h2" | "h3" | "h4" | "h5";
  return <Tag {...props} />;
}
