import type { CouncilSessionV0, CouncilSessionV0Field } from "./councilSessionV0";
import { councilDay, type IndexedCouncil } from "./indexedCouncils";

export const decemberRecord = "albo-2026-297027-consiglio-comunale-2026-12-28";
export const decemberAlias = "editorial-consiglio-2026-12-28";
export const canonicalCouncil = (id: string) => id === decemberAlias ? decemberRecord : id;

// An editorial record uses the same detail view without fabricating a notice.
export function editorialCouncil(s: IndexedCouncil): CouncilSessionV0 {
  const url = "https://www.youtube.com/watch?v=" + s.video;
  function field<T>(key: CouncilSessionV0Field<T>["key"], label: string, value: T | null): CouncilSessionV0Field<T> {
    return { key, label, value, sourceStatus: value === null ? "assente" : "parziale",
      limit: value === null ? "Dato non disponibile." : "Fonte editoriale · " + s.publisher,
      ...(value === null ? {} : {sourceUrl: url}) };
  }
  return {
    id:s.id, kind:"council", isDemoFixture:false,
    contextResearch:{status:"not_run",checkedAt:null,searchNote:"Indice ricostruito dalla registrazione.",articles:[],media:[]},
    title:field("title","Titolo","Consiglio comunale — seduta del " + councilDay(s.day)),
    scheduledAt:field<string>("scheduledAt","Data della convocazione",null),
    sessionStatus:field<"svolta">("sessionStatus","Stato","svolta"),
    agenda:field("agenda","Ordine del giorno",s.points.map(p=>p.title)),
    sourceLink:field<string>("sourceLink","Convocazione",null),
    liveStreaming:field<string>("liveStreaming","Diretta",null),
    recording:field("recording","Registrazione",s.publisher),
    minutesOrReport:field<string>("minutesOrReport","Verbale",null),
    lastCheckedAt:field("lastCheckedAt","Ultimo controllo","2026-12-31"),
    dataLimits:field("dataLimits","Limiti",["Indice editoriale, non verbale ufficiale."]),
  };
}

type Excerpt = readonly [point: string, seconds: number, original: string, revision: string];
// Only reviewed pairs. The automatic text on the left preserves recognition errors.
export const excerpts: Partial<Record<string, readonly Excerpt[]>> = {
  "NcoMFxDtCtE": [
    ["1",231,"Buongiorno a tutti. Come primo punto all'ordine del giorno, le comunicazioni del presidente del consiglio del regolamento di funzionamento del Consiglio comunale ex articolo 6 comma 7 ai sensi dell'articolo 33 di avvenuta approvazione dei verbali di seduta","Buongiorno a tutti. Come primo punto all’ordine del giorno, le comunicazioni della presidenza sull’avvenuta approvazione dei verbali."],
    ["2",555,"però penso che ci sia stato il tempo per esprimere delle componenti che sicuramente siano all'altezza del ruolo che si trovano a dover svolgere. Nella prima seduta sarà indicato a cura delle componenti la figura della presidente della commissione","Penso che ci sia stato il tempo di indicare componenti all’altezza del ruolo. Nella prima seduta saranno loro a indicare la presidente della commissione."],
    ["3",1700,"La commissione si è soffermata soprattutto su alcuni aspetti quale la qualità del cibo, inserimento di prodotti a chilometro0, servizio di prenotazione a pagamento dei pasti e sulla necessità di una maggiore elasticità per quanto riguarda le famiglie che dimenticano temporaneamente di effettuare il pagamento.","La commissione si è soffermata sulla qualità del cibo, sui prodotti a chilometro zero, sulla prenotazione e sul pagamento dei pasti. Abbiamo chiesto maggiore elasticità per le famiglie che dimenticano di pagare."],
    ["3",1730,"E mi corre l'obbligo a ringraziare tutti i componenti delle commissioni maggioranza e opposizione per il contributo dato alla stesura del nuovo regolamento.","Ringrazio i componenti delle commissioni, di maggioranza e opposizione, per il contributo alla stesura del nuovo regolamento."],
    ["4",7015,"Allora, possiamo passare al quarto punto all'ordine del giorno. Proposta di deliberazione di consiglio comunale numero 3401 del 13 novembre 24","Passiamo al quarto punto, la proposta di deliberazione n. 3401 del 13 novembre 2024."],
    ["6",13442,"Il mio scopo, il mio intervento ha lo scopo di analizzare con la massima meticolosità e con i documenti alla mano perché questa proposta non solo non debba essere approvata, ma debba essere respinta con fermezza","Voglio spiegare, documenti alla mano, perché questa proposta vada respinta con fermezza."],
    ["9",15706,"la proposta di delibera riguarda l'approvazione dei nuovi termini di scadenza degli atti minoriali d'obbligo","La proposta riguarda l’approvazione dei nuovi termini di scadenza degli atti unilaterali d’obbligo."],
    ["10",17729,"Grazie, presidente. Sarò velocissima. Allora, la mozione che portiamo oggi in aula parla di un tema che riguarda la qualità della nostra democrazia, cioè il diritto al voto dei cittadini fuori sede. Questa mozione era stata presentata prima del referendum, ma noi riteniamo sia valida ancora oggi, perché oggi milioni di di italiani rinunciano a votare non per disinteresse, ma per impossibilità.","Grazie, presidente. La mozione riguarda la qualità della nostra democrazia e il diritto di voto dei fuori sede. L’abbiamo presentata prima del referendum, ma la riteniamo ancora valida. Milioni di italiani rinunciano a votare per impossibilità, non per disinteresse."],
    ["11",19130,"è solo una sollecitazione e la si prospetta una possibile soluzione per la manutenzione delle strade.","È una sollecitazione e prospetta una possibile soluzione per la manutenzione delle strade."],
    ["12",20225,"parliamo di numeri ma parliamo di persone, di soggetti, di risorse che danno una mano anche al nostro comune come in tanti altri comuni","Parliamo di numeri, ma anche di persone che danno una mano al nostro Comune come in tanti altri comuni."],
    ["13",22196,"Allora, brevemente abbiamo proposto col consigliere Muraca una mozione per un intervento urgente per l'installazione ripristino dell'illuminazione pubblica nell'area PIP in contrada rotoli","Con il consigliere Muraca abbiamo proposto una mozione per installare e ripristinare con urgenza l’illuminazione pubblica nell’area PIP di contrada Rotoli."],
    ["14",23029,"ripresentarla in modo più completo. Eh, e quindi per oggi, diciamo, la possiamo tranquillamente ritare. Voglio sapere più cose, diciamo, dal da questa amministrazione relativamente alla gestione di questa cosa.","Per oggi possiamo ritirarla e ripresentarla in modo più completo. Voglio sapere di più dall’amministrazione sulla gestione della questione."],
    ["15",23115,"È una tematica molto sentita, appunto, dai cittadini delle nostre periferie e delle controlde del territorio dell'Avetino. La mancanza è la forte carenza del servizio di raccolta differenziata e il conseguente aumento dell'abbandono indiscriminato dei rifiuti.","È un tema molto sentito nelle periferie e nelle contrade. La raccolta differenziata è carente e aumenta l’abbandono indiscriminato dei rifiuti."],
    ["16",23773,"Il Partito Democratico di Lamezia Terme esprime profonda preoccupazione, sconcerto di fronte all'ennesima occasione persa da questa amministrazione comunale in merito all'edilizia scolastica.","Il Partito Democratico di Lamezia Terme esprime profonda preoccupazione e sconcerto per l’ennesima occasione persa da questa amministrazione in materia di edilizia scolastica."],
    ["17",24157,"Abbiamo posto una serie di problematiche che vivono gli operatori dei parcheggi privati e delle navette che effettuano appunto gli accessi all'interno dell'aeroporto.","Abbiamo sollevato i problemi degli operatori dei parcheggi privati e delle navette che accedono all’aeroporto."],
    ["18",24603,"Qui non stiamo parlando infatti di un servizio qualsiasi, stavamo parlando parliamo dell'acqua che è nelle case delle persone, quella che si beve, quella con cui si cucina, quella che si utilizza quotidianamente e che viene utilizzata quindi da anziani, bambini e tutte le famiglie.","Parliamo dell’acqua nelle case, quella che beviamo e usiamo per cucinare ogni giorno. La usano anziani, bambini e tutte le famiglie."],
  ],
  "R51NsBJswlo": [
    ["1",2024,"Buongiorno a tutti. Primo punto all'ordine del giorno l'approvazione eh i verbali delle sedute","Buongiorno a tutti. Primo punto all’ordine del giorno, l’approvazione dei verbali delle sedute."],
    ["2",2043,"Secondo punto all'ordine del 'giorno nella eh settima commissione è stata ratificata la la comprensione della Consulta dei Giovani","Secondo punto. In settima commissione è stata ratificata la composizione della Consulta dei giovani."],
    ["3",2200,"Quindi eh punto eh tre eh proposta di liberazione numero duemilasettecentonovantuno del ventisette novembre conferme delle novità duemila e ventisette della liquida dell'addizionale comunale di eh IRPEF","Terzo punto, proposta n. 2791 del 27 novembre. Conferma per il 2027 dell’aliquota dell’addizionale comunale IRPEF."],
    ["4",6957,"Grazie. Anche in questo caso come avevo anticipato prima non ci sono cambi di normativi eh del quadro normativo quindi c'è una conferma dell'aliquota IMU","Come anticipavo, il quadro normativo non cambia. Si conferma quindi l’aliquota IMU."],
    ["5",8771,"appunto all'ordine del 'giorno proposte di liberazione numero ventisette novantatré del ventisette novembre Bilancio previsionale ventisette ventinove determinazione e approvazione delle tariffe della tassa dei rifiuti","Proposta n. 2793 del 27 novembre. Bilancio di previsione 2027–2029, determinazione e approvazione delle tariffe della tassa sui rifiuti."],
    ["5",8807,"provvisorie. Naturalmente poi sulla base della mhm di quello che approverà perché noi partiamo da una tariffa su un piano economico finanziario che manda l'ente l'ente gestore ci possono essere delle delle delle modifiche","Partiamo da una tariffa basata sul piano economico finanziario che ci manda l’ente gestore. Potrebbero esserci modifiche."],
    ["6",9982,"Prego assessore. È una versione che riguarda il bilancio di previsione ventotto ovviamente riguarda le diverse annualità può riguardare il ventisei il ventisette e il ventotto","È una variazione del bilancio di previsione che può riguardare le diverse annualità, il 2026, il 2027 e il 2028."],
    ["7",11781,"passiamo al settimo punto all'ordine del giorno, proposta di liberazione tot zero due dell'undici dodici della delibera di giunto numero trecentoquattro del nove dicembre.","Passiamo al settimo punto. La proposta riguarda la delibera di Giunta n. 304 del 9 dicembre."],
    ["8",13722,"Siamo al punto otto proposta di repressione numero ventotto zero otto poi del quattordici dodici ventisei","Siamo al punto otto, proposta n. 2808 del 14 dicembre 2026."],
    ["9",15411,"ogni anno entro il trentuno dicembre di fare una ricognizione una sorta di eh assestamento sulla situazione delle società partecipate","Ogni anno, entro il 31 dicembre, occorre fare una ricognizione della situazione delle società partecipate."],
    ["10",17710,"Passiamo al punto dieci. Proposte di liberazione numero ventotto zero sette del quattordici dodici ventisei. Avete ad oggetto approvazione regolamento delle sanzioni peculari amministrative in materia di rischio paesaggistica.","Passiamo al punto dieci. La proposta n. 2807 del 14 dicembre 2026 riguarda il regolamento delle sanzioni amministrative pecuniarie in materia edilizia e paesaggistica."],
    ["11",20259,"Passiamo ad un eh punto undici all'ordine del giorno proposte di liberazione al numero ventotto undici del ventuno dodici ventisei avente ad oggetto approvazione e variazione programma triennale delle opere dei lavori pubblici","Punto undici, proposta n. 2811 del 21 dicembre 2026. Approvazione e variazione del programma triennale dei lavori pubblici."],
    ["12–19",20663,"tempi di fuori bilancio che avete già trattato in commissione e quindi vi propongo no tutti insieme no perché uno uno perché uno c'è un emendamento","Avete già trattato in commissione i debiti fuori bilancio. Vi propongo di votarli insieme, tranne uno per cui c’è un emendamento."],
    ["20",21170,"C'è la proposta eh numero dieci cinquanta del quindici quattro ventisei. Ehm c'è c'è però prima un emendamento. Chiedo al presidente della seconda commissione di voler prima esporre l'emendamento","Sulla proposta n. 1050 del 15 aprile 2026 c’è un emendamento. Chiedo al presidente della seconda commissione di illustrarlo prima del voto."],
    ["21–26",21551,"sempre eh vi chiedo se possiamo votare i successivi debiti fuori bilancio","Vi chiedo se possiamo votare i successivi debiti fuori bilancio."],
    ["27",21746,"Ora scusate eh che siamo mancano solo due punti all'ordine del 'giorno quindi siamo tutti in aula e sì Proposto numero ventidue zero nove del trenta luglio","Mancano solo due punti all’ordine del giorno. Siamo tutti in aula. Proposta n. 2209 del 30 luglio."],
    ["28",22814,"Ora passiamo al punto ventotto eh ordine del 'giorno protocollo numero settantacinque seicentoquarantacinque del ventinove nove ventisei. Avete ad oggetto verifiche e aggiornamento del regolamento edilizio urbanistico","Passiamo al punto 28, protocollo n. 75645 del 29 settembre 2026. Verifica e aggiornamento del regolamento edilizio urbanistico."],
  ],
};
