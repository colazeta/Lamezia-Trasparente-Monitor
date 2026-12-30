# Memorie

La raccolta `/esplora?raccolta=tradizioni` parla di Lamezia attraverso le persone, il lavoro e i luoghi che si possono controllare. Le regole di questa pagina valgono per Leggende, Poesie, Sapori, Tracce, Calendario civico e Vocabolario.

## Come si racconta

1. **Prima le persone.** Chi l’ha fatto, che mestiere aveva, chi lo racconta. Se il nome non è arrivato fino a noi, si scrive il mestiere e si dice che il nome manca.
2. **Solo fatti con una fonte.** Niente scene inventate, atmosfere, dialoghi o emozioni attribuite. Una sintesi nostra si riconosce come tale.
3. **Una città sola.** Le pagine non dividono parole, poesie, piatti o ricordi fra Nicastro, Sambiase e Sant’Eufemia: niente filtri, etichette o confronti fra i tre centri. I nomi restano quando sono il luogo di un fatto o il nome di un comune del passato. Nel registro del Vocabolario l’area di ogni attestazione si conserva, perché fa parte della fonte.
4. **Fotografie vere, o nessuna.** Le immagini generate non illustrano persone, luoghi o ricordi. Restano le testate disegnate delle raccolte e le incisioni di Tracce.
5. **Dignità.** Nessuna caricatura della povertà, del dialetto o del lavoro. Dei morti si ricorda il nome quando la fonte lo pubblica e il fatto riguarda la città.

## La pagina della raccolta

«Chi lavorava qui» mostra una persona al giorno, in ordine, con la data civile italiana. I dati sono in `src/data/mestieri.ts`. Per aggiungerne una servono nome o mestiere, che cosa faceva, una fonte pubblica e, se c’è, una pagina del sito che la racconta. La fotografia si indica solo se riguarda quel lavoro o quel luogo: la chiave è quella di `calendario.json`, dove stanno autore e licenza.

Non si scrivono dati privati di persone viventi oltre a ciò che hanno raccontato in pubblico. Una richiesta di correzione o rimozione ha la precedenza.

## Controlli

`src/pages/Memorie.test.tsx` verifica fonti, fotografie e destinazioni di ogni scheda.
