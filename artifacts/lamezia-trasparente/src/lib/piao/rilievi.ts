import { pdf, type Rimando } from "./fonti";

export const categorie = {
  coerenza: "Incongruenze",
  indicatori: "Limiti degli indicatori",
  verifica: "Da chiarire",
} as const;
export type Categoria = keyof typeof categorie;
export type Rilievo = {
  id: string;
  categoria: Categoria;
  ambito: string;
  titolo: string;
  evidenza: string;
  conseguenza: string;
  proposta: string;
  fonti: Rimando[];
  scheda?: string;
  confronto?: [string, string][];
};
const piano = (p: number, f?: number) => pdf("piano", p, f);
const misura = (n: string): Rimando => ({ documento: "a9", punto: n });
export const revisione = "2026-12-26";
export const rilievi: Rilievo[] = [
  {
    id: "fabbisogno",
    categoria: "coerenza",
    ambito: "Personale",
    titolo: "Fabbisogno di funzionari, 48 o 49?",
    confronto: [
      ["48", "Somma dei subtotali"],
      ["49", "Somma delle voci"],
    ],
    evidenza:
      "Per i Servizi al cittadino e affari generali, la tabella del fabbisogno 2026 indica 2 funzionari amministrativi e 2 specialisti informatici. Il subtotale è 3. Il totale di 48 a pagina 96 riprende quel subtotale.",
    conseguenza:
      "La differenza di una unità arriva al totale generale. Il prospetto non chiarisce se correggere una delle due voci oppure il subtotale. Sono richieste degli uffici, distinte dalle assunzioni autorizzate.",
    proposta:
      "Confrontare le due voci con la richiesta originaria del settore e pubblicare il prospetto riconciliato, compresi i totali.",
    fonti: [piano(94), piano(96), piano(92, 96), piano(91)],
  },
  {
    id: "impatto",
    categoria: "indicatori",
    ambito: "Bilancio e ambiente",
    titolo: "Un incremento del 100% partendo da zero?",
    evidenza:
      "Per il risanamento del bilancio il Comune passa da zero a 9 azioni previste. Per le bonifiche passa da zero a oltre 100.000 m². In entrambe le schede assegna per convenzione un impatto del 100% quando il valore iniziale è zero.",
    conseguenza:
      "La convenzione è esplicita, ma con una base nulla la variazione percentuale non è definita. Il 100% non distingue la dimensione degli interventi e non attesta che siano stati realizzati.",
    proposta:
      "Mostrare il valore iniziale, il traguardo e il risultato annuo nelle rispettive unità. Per le bonifiche distinguere la superficie prevista da quella effettivamente bonificata e documentata.",
    fonti: [piano(22), piano(34)],
  },
  {
    id: "calendario",
    confronto: [
      ["21", "Prima del 30 settembre"],
      ["5", "Il 30 settembre"],
      ["109", "Dopo il 30 settembre"],
    ],
    categoria: "verifica",
    ambito: "Performance",
    titolo: "21 fasi su 135 avevano una fine prevista prima dell’approvazione",
    evidenza:
      "La Giunta ha approvato il PIAO il 30 settembre 2026. Il confronto considera le date presunte di fine delle singole fasi nell’allegato 1. Per i tributi locali, tre fasi dell’obiettivo 16 terminavano entro il 3 settembre.",
    conseguenza:
      "Il piano iniziale da solo non consente di sapere quando gli uffici abbiano ricevuto gli obiettivi. Atti precedenti possono averli già assegnati. Le date non provano ritardi e le caselle iniziali non sono un consuntivo.",
    proposta:
      "Per ciascuna fase già trascorsa, collegare l’eventuale atto di assegnazione precedente, la data effettiva di completamento e il documento che attesta il risultato.",
    fonti: [
      pdf("approvazione", 1, 3),
      pdf("a1", 23, 24),
      pdf("a1", 70),
      pdf("a1", 108),
    ],
  },
  {
    id: "antiriciclaggio",
    categoria: "indicatori",
    ambito: "Antiriciclaggio",
    titolo: "Che cosa copre il 100% della misura 10?",
    evidenza:
      "L’allegato 9 richiede almeno un controllo entro l’anno nel periodo 2026–2027 e fissa il traguardo al 100%. L’obiettivo 3 della Segreteria generale rileva con un sì o un no il monitoraggio complessivo delle misure.",
    conseguenza:
      "Una verifica può soddisfare la soglia minima. Il foglio non permette di ricavare quale parte dei procedimenti a rischio sia stata esaminata. Il 100% potrebbe riferirsi al solo programma dei controlli.",
    proposta:
      "Separare controlli svolti su quelli pianificati e procedimenti esaminati su quelli nel perimetro. Documentare i criteri di campionamento in forma aggregata, senza dati sulle comunicazioni alla UIF.",
    fonti: [
      misura("misura n. 10"),
      pdf("a1", 6, 7),
      piano(66, 68),
      pdf("a2", 10, 11),
    ],
    scheda: "MS10",
  },
  {
    id: "dichiarazioni",
    categoria: "indicatori",
    ambito: "Conflitti di interesse",
    titolo: "Tutte le dichiarazioni ricevute, ma quante erano dovute?",
    evidenza:
      "La misura rapporta le dichiarazioni verificate a quelle rese. Per le dichiarazioni dopo la cessazione del servizio, lo stesso allegato distingue invece la raccolta dai controlli sul campione.",
    conseguenza:
      "Esempio ipotetico. Se sono dovute 100 dichiarazioni e ne arrivano 80, verificarle tutte dà il 100% sull’indicatore. Restano 20 dichiarazioni fuori dal calcolo.",
    proposta:
      "Affiancare due rapporti. Il primo confronta dichiarazioni ricevute e dovute. Il secondo confronta dichiarazioni verificate e ricevute. Indicare periodo e destinatari.",
    fonti: [pdf("a8", 4, 5), pdf("a8", 7)],
    scheda: "MG3",
  },
  {
    id: "servizi",
    categoria: "indicatori",
    ambito: "Qualità dei servizi",
    titolo: "Sei carte dei servizi in più misurano la qualità?",
    evidenza:
      "Il Comune punta a passare da 4 a 10 carte dei servizi. Il +150% è aritmeticamente corretto. La scheda lo presenta come impatto sul livello di benessere.",
    conseguenza:
      "L’indicatore conta i documenti. Se un servizio accumula ritardi mentre pubblica la propria carta, il conteggio migliora comunque. È un limite della misura, non un giudizio sul servizio.",
    proposta:
      "Per ciascuna carta pubblicare lo standard promesso, il numero di richieste concluse e la quota evasa nei tempi previsti. Confrontare anni e servizi omogenei.",
    fonti: [piano(23, 24), pdf("a8", 21, 23)],
    scheda: "MG13",
  },
  {
    id: "audit",
    categoria: "indicatori",
    ambito: "Verifiche interne",
    titolo: "Contare i verbali dice come sono andati i controlli?",
    evidenza:
      "Le misure 6–9 prevedono verifiche semestrali nel triennio e indicano due verbali per settore o unità autonoma. Il conteggio è lo stesso per account istituzionali, riservatezza, verbali di polizia locale e visite sociali.",
    conseguenza:
      "Due verbali annui sarebbero coerenti con la cadenza semestrale, ma la colonna del traguardo non precisa il periodo. Il conteggio documenta l’attività di verifica senza dire come siano andati i controlli.",
    proposta:
      "Precisare l’anno di riferimento e la copertura del campione. Per le visite sociali, ad esempio, riportare in forma aggregata la quota di relazioni redatte entro le 48 ore previste.",
    fonti: [misura("misure n. 6–9")],
    scheda: "MS9",
  },
  {
    id: "organico",
    confronto: [
      ["164", "Colonna sinistra"],
      ["206", "Colonna destra"],
      ["206", "Totale dei profili"],
    ],
    categoria: "verifica",
    ambito: "Personale",
    titolo: "Due colonne con lo stesso titolo danno 164 e 206",
    evidenza:
      "Nel prospetto al 31 dicembre 2025 entrambe le colonne numeriche si chiamano «N.». Per gli istruttori si leggono 46 e 71, per gli operatori esperti 36 e 53. Le altre tre righe coincidono.",
    conseguenza:
      "Il totale dichiarato di 206 è coerente con la colonna destra e con il dettaglio dei profili. La somma di sinistra è 164. Senza una legenda non si può interpretare la differenza di 42 come variazione di personale.",
    proposta:
      "Specificare data, popolazione e inclusione del segretario per ciascuna colonna. Rimuovere la prima se è un residuo di una versione precedente.",
    fonti: [piano(81), piano(82, 84)],
  },
  {
    id: "revisori",
    confronto: [
      ["29 agosto", "Protocollo 75535"],
      ["28 settembre", "Verbale n. 88"],
    ],
    categoria: "coerenza",
    ambito: "Pareri",
    titolo: "Il protocollo precede di 30 giorni il verbale citato",
    evidenza:
      "Il piano data il verbale n. 88 dei revisori al 28 settembre 2026 e indica il 29 agosto 2026 per l’acquisizione al protocollo n. 75535. La delibera di approvazione dichiara acquisito il parere.",
    conseguenza:
      "La sequenza riportata è incompatibile con l’acquisizione dello stesso verbale già formato. Potrebbe trattarsi di un refuso o del richiamo a un altro documento. Non dimostra che mancasse il parere.",
    proposta:
      "Verificare il verbale n. 88 e la registrazione n. 75535. Il parere del 4 dicembre si riferisce alla variazione successiva e non risolve la discordanza di settembre.",
    fonti: [piano(97), pdf("approvazione", 5), piano(101)],
  },
  {
    id: "video",
    categoria: "coerenza",
    ambito: "Videosorveglianza",
    titolo: "La fase 3 descrive il progetto ma chiede l’aggiudicazione",
    evidenza:
      "Nell’obiettivo 56 le fasi 2 e 3 hanno la stessa descrizione, l’approvazione del progetto esecutivo. Il risultato atteso cambia dalla determina di approvazione alla determina di aggiudicazione dei lavori.",
    conseguenza:
      "La fase 3 pesa il 20%. Chi legge la sola descrizione potrebbe cercare lo stesso atto due volte e non riconoscere il passaggio alla gara.",
    proposta:
      "Se il risultato atteso è corretto, rinominare la fase 3 e collegare separatamente l’approvazione del progetto e l’aggiudicazione.",
    fonti: [pdf("a1", 70)],
  },
  {
    id: "bilancio",
    confronto: [
      ["15 aprile", "Pagina 6"],
      ["16 aprile", "Pagina 88"],
    ],
    categoria: "coerenza",
    ambito: "Riferimenti agli atti",
    titolo: "DUP e bilancio, 15 o 16 aprile?",
    evidenza:
      "Il piano cita le deliberazioni consiliari 35 e 36 del 2026 con due date. A pagina 6 indica il 15 aprile, a pagina 88 il 16. Le delibere di Giunta 241 e 301 riportano entrambe il 15 aprile.",
    conseguenza:
      "I rinvii non sono coerenti. I riscontri convergono sul 15 aprile. Il disallineamento riguarda la citazione e non dimostra irregolarità nell’approvazione.",
    proposta:
      "Verificare gli originali delle due deliberazioni e uniformare la data nella sottosezione sul personale.",
    fonti: [piano(6), piano(88), pdf("approvazione", 2), pdf("variazione", 2)],
  },
  {
    id: "rendiconto",
    categoria: "coerenza",
    ambito: "Riferimenti agli atti",
    titolo: "Lo stesso rendiconto è attribuito a Giunta e Consiglio",
    evidenza:
      "A pagina 86 il piano attribuisce la delibera n. 60 del 21 luglio 2026 prima alla Giunta e poi al Consiglio. A pagina 88 e nelle due delibere sul PIAO compare il Consiglio.",
    conseguenza:
      "La citazione dell’organo cambia all’interno della stessa pagina. Il riferimento al Consiglio ha più riscontri. La discordanza non dimostra che i valori di spesa siano sbagliati.",
    proposta:
      "Collegare la deliberazione originale sul rendiconto 2025 e correggere il richiamo difforme nel paragrafo sulla spesa di personale.",
    fonti: [piano(86), piano(88), pdf("approvazione", 2), pdf("variazione", 2)],
  },
];
