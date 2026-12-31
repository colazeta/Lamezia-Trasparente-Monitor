# Il sito senza rete

Chi apre o ricarica una pagina senza rete trova la lumera spenta: «Non c’è rete» e «Riprova». Quando la rete torna, la fiamma si accende e la pagina si apre da sola. Un Wi-Fi senza internet non segnala il ritorno, quindi a pagina visibile si controlla ogni sette secondi.

Lo fa `public/senza-rete.js`, un service worker che resta sul dispositivo del visitatore.

## Che cosa fa e che cosa no

- Ogni pagina arriva sempre dalla rete. Risponde lui solo se la richiesta di una pagina fallisce.
- Conserva tre file della scena, 40 KB: `buio.webp`, `finestre.webp`, `carattere.woff`. Nessuna pagina e nessun dato del sito, quindi non può mostrare contenuti vecchi.
- Non legge e non invia nulla di chi visita.
- Si installa cinque secondi dopo l’apertura, solo in HTTPS e mai con il risparmio dati (`src/lib/offlineScene.ts`).

## Modificarlo

Le figure hanno nomi fissi in `public/spenta/` e servono anche a `LumeraSpenta`. Se cambia uno dei tre file conservati, si aumenta il numero in `SCENE`: il dispositivo scarica i nuovi e cancella i vecchi.

## Toglierlo

Cancellare il file non basta: chi lo ha già lo tiene. Si pubblica al suo posto questo, e resta online almeno qualche mese.

```js
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.map((name) => caches.delete(name))))
      .then(() => self.registration.unregister()),
  );
});
```

## Con le notifiche

Un sito ha un solo service worker per indirizzo. Se un dispositivo ha già quello delle notifiche (#2600), questo non lo sostituisce. Per averli insieme, il file delle notifiche comincia con `importScripts("/senza-rete.js")`.

## Prove

`src/test/offline-scene.test.ts` esegue il file vero: file conservati, rete presente, rete assente, richieste da non toccare.
