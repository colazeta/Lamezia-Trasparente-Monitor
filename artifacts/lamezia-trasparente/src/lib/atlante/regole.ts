/**
 * Quando un luogo appartiene a una zona. Le usano le pagine e il generatore:
 * niente import con alias. «A Nicastro», «a Sambiase» e «a Sant’Eufemia» hanno
 * una regola a parte: lib/civic-atlas/src/old-towns.ts.
 */
/**
 * La quota sotto cui un luogo non conta. Una via che sfiora il confine non basta,
 * e i perimetri di fonti diverse non combaciano al metro.
 */
export const minima = (luogo: string) => (/^(anncsu|strada):/.test(luogo) ? 0.05 : 0.1);
