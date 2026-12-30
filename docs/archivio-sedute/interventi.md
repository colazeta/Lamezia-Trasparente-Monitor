# Gli interventi in aula, per punto e per persona

**Edizione 1 · 30 dicembre 2026 · [#2232](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2232)**

Nella scheda di una seduta la sezione «Interventi» mostra le stesse frasi in due modi:

- **Per punto**: tutto l'ordine del giorno. Ogni riga dice il tema, chi ha parlato e com'è finita. Aperta, mostra lo scambio nell'ordine in cui è avvenuto, l'esito e le fonti.
- **Per persona**: consiglieri e gruppi, sindaco e Giunta, uffici. Ogni nome apre i temi su cui è intervenuto e rimanda al punto.

Gli stessi interventi compaiono nella scheda della persona, in `/amministratori`, per tutte le sedute raccontate.

Non ci sono minuti. Il video resta sotto, in «Registrazione», per chi vuole riascoltare.

## Aggiungere una seduta

Un file in `src/data/interventions/`, con la data della seduta nel nome, e una riga nell'elenco di `src/data/sessionInterventions.ts`. Il componente non si tocca.

| Campo | Che cosa contiene |
|---|---|
| `roles` | Ruolo e gruppo scritti nei resoconti di quella seduta. Non quelli di oggi |
| `points` | I numeri del primo avviso. Più numeri se la discussione è stata una sola. Vuoto per ciò che si è detto fuori dall'ordine del giorno, con una `key` |
| `match` | Parole presenti nel titolo ufficiale di ogni punto. Se l'avviso cambia, il tema sparisce invece di finire sul punto sbagliato |
| `day` | Il giorno della discussione. Una seconda convocazione fa un gruppo a parte |
| `contributions` | Chi, che cosa fa («Mozione», «Risposta dell'assessora», «Replica») e che cosa sostiene |
| `outcomes` | Gli esiti, con i totali se la fonte li dà. L'ultimo decide |
| `sources` | Articoli già revisionati nella rassegna della stessa scheda |

Un punto senza tema resta nell'elenco con il titolo ufficiale. Non serve scrivere che mancano gli interventi.

## Come si scrive un intervento

1. Una frase o due, venti parole al massimo, senza virgolettati. Si dice che cosa ha chiesto o sostenuto, non come.
2. Un nome solo se lo scrive la fonte. Se la fonte dice «la minoranza» o il nome di un gruppo, si scrive quello.
3. Se la fonte dice solo che una persona ha parlato, `text` manca. La pagina la elenca tra chi è intervenuto.
4. Se la fonte non dice a quale di più punti si riferisce una frase, i punti stanno in un tema solo.
5. Un giudizio di chi parla resta suo: «l'ha giudicata», «a suo dire».
6. Una posizione in aula non è un voto. I totali di stampa restano totali, senza nomi.
7. Le persone sono in ordine alfabetico. Contare gli interventi misura i giornali, non i consiglieri.

## Quando arrivano le fonti migliori

- **La delibera.** Se l'appello è in `data/public/consiglio/voti.json` e il titolo del punto riporta la proposta, il voto nominale prende da solo il posto dell'esito di stampa.
- **Il testo firmato della seduta.** Nel punto compare «Leggi le parole dette in aula», che apre il capitolo. Il formato è in [testo-nella-scheda.md](testo-nella-scheda.md), le regole per pubblicarlo in [governance.md](governance.md).

## Controlli

`SessionInterventions.test.tsx` verifica fonti, lunghezza, virgolettati, minuti, ruoli e corrispondenza di ogni punto con l'avviso.

## Edizioni

| Seduta | Fonti | Nota |
|---|---|---|
| 9 e 12 ottobre 2026 | il Lametino, LameziaInforma, LameziaTerme.it | Il Lametino cita anche una consigliera Carolina Caruso, nome che non è nell'elenco del Consiglio: resta fuori finché non si chiarisce |
| 28 dicembre 2026 | il Lametino, LameziaInforma | Le tre variazioni di bilancio stanno insieme: il resoconto non separa gli interventi |
