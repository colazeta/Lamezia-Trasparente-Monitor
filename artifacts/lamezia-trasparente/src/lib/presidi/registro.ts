import type { Verifica } from "./valutazioni";

// Solo valutazioni di singoli requisiti dopo due letture redazionali.
// Le constatazioni attribuite a un'autorità restano in documenti.json.
// Nessun dato personale, neppure nei codici di revisione.
export const registro: readonly Verifica[] = [];
