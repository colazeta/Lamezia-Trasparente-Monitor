/**
 * Quando un luogo appartiene a una zona. Le usano le pagine e il generatore:
 * niente import con alias.
 */
/** «A Nicastro» non dice in quale zona: dividerlo ne farebbe un fatto di tutte. */
export const AMPIO = /^(catasto:[ABC]|quartiere:(nicastro|sambiase)|loc:07916010008)$/;
/**
 * La quota sotto cui un luogo non conta. Una via che sfiora il confine non basta,
 * e i perimetri di fonti diverse non combaciano al metro. Un atto su «Nicastro»
 * vale per tutte le sue zone, un episodio di cronaca noto solo «a Nicastro» per
 * nessuna.
 */
export const minima = (luogo: string) =>
  luogo.startsWith("catasto:") ? 2 : luogo.startsWith("quartiere:") ? 0 : /^(anncsu|strada):/.test(luogo) ? 0.05 : 0.1;
