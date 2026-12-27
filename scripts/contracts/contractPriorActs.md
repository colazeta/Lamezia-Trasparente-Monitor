# Atti precedenti del Comune di Lamezia Terme

La funzione `priorActs` in `artifacts/lamezia-trasparente/src/lib/contractPriorActs.ts` usa estratti verificati a mano. La generazione dell’indice è ripetibile e non richiede richieste ai siti esterni. Per aggiungere altri atti serve una nuova lettura dei documenti.

1. Cerca il CIG completo negli allegati comunali elencati in `data/public/canonical/civic-snapshot.json` e negli avvisi pubblici del Comune. Confronta il file originale con il digest SHA-256 qui sotto. Se cambia, ripeti il controllo prima di riutilizzare gli estratti.
2. Con `pdftotext -layout` individua la pagina che identifica il contratto. Le pagine sono numerate da 1. Distingui sempre il CIG specifico dal CIG dell’accordo quadro. Verifica che il passaggio descritto riguardi proprio quel contratto, anche in presenza di lotti diversi o servizi di verifica separati.
3. Per ogni passaggio verifica pagina, data, dispositivo ed eventuali limiti. Marca con `context: true` le tappe dell’investimento. Distingui le date degli atti e delle dichiarazioni da quelle delle prestazioni. Evita duplicati e dati personali.
4. Aggiorna i casi in `contractPriorActs.test.ts` ed esegui `pnpm --dir artifacts/lamezia-trasparente run test src/lib/contractPriorActs.test.ts`.

Le date dei due avvisi provengono dalle pagine comunali di [San Pietro Lametino](https://www.comune.lamezia-terme.cz.it/it/news/2073453) e [Città culturale e digitale](https://www.comune.lamezia-terme.cz.it/it/news/avviso-pubblico-per-co-progettazione-esecutiva?type=3). I PDF collegati nel codice documentano i rispettivi CIG e le circostanze descritte.

| CIG | Documento | Pagina del CIG | SHA-256 del PDF esaminato |
| --- | --- | --- | --- |
| A015882CCD | Avviso ai creditori per San Pietro Lametino | 1 | `2f93d0856006a5b4c56ba6b274d4af6c909a84022312df085dd40330f20cbcd7` |
| A015882CCD | Delibera di Giunta n. 225/2025 | 6 | `a057e9d3fa3f80af5837aeff2195993efe21ae307523ceb036b362010219ea37` |
| A015882CCD | Determina n. 127/2025 | 4 | `1dd07b000678151147097a1f2f5f6378d830eb10abdda0ef275d7a1bed61b3e1` |
| A015882CCD | Determina n. 176/2023 | 6 | `426bc402e9fec7560a36e5809daae106fb0a48ba97329e8161b7e4fd01a228bd` |
| A015882CCD | Determina n. 58/2025 | 5 | `4c2add214d58eebe4e931e2599dc6990b6955f6fe959e671aaf103640fa2e08d` |
| A0187A63A4 | Determina n. 106/2024 | 5 | `573f9f1f4135d218356c5cb5f24e2779b012925d1635ad43ab6d94a06b50efbe` |
| A0187A63A4 | Determina n. 59/2025 | 5 | `2016c5130c19a8e8c51acf8f9418d2ad2817ebe1e3823f33ee568a817cd22ddc` |
| A01D5289C5 | Determina n. 171/2023 | 6 | `bf0a47dfd5517ea351b3a1ff04d6e9c39863434c157be3223c4f952c1e22cb3c` |
| B315DC888E | Determina n. 283/2024 | 3 | `49685fedf3edae6d069229e4c33882f40a964a6fca22db4c6b520c6a8475479a` |
| B4A8CE6CE1 | Determina n. 47/2026 | 5 | `4b0831775d2d05ff45c2b961aa6685f59e8c6df2956ad3835c985b8ad64619eb` |
| B5172DCE0C | Determina n. 11/2025 | 5 | `23dec4b5ba5b6651611b00d1e040441541d1094cf33175a3d0fa95a606f7cf20` |
| B5172DCE0C | Determina n. 147/2026 | 1 | `f82a036172746e5ce5a362dc67962557f8ab3cb56e91f46a87964a30444bc4c8` |
| B5E1FED7EA | Determina n. 130/2025 | 4 | `8ce97abfc032799fb49437694a8f4bf85bb189f3916ee8e5db40cd2ca4be324d` |
| B5E1FED7EA | Determina n. 297/2025 | 1 | `6ed92c9cf872c35a56486a90674889caff423387ecf51575ec9e85d7f87f7260` |
| B63A87D3EA | Determina n. 90/2025 | 5 | `b3052322a55ede02ec6a41aaa2dcf5a988a62162b202eb61d9d3559eeb847ac5` |
| B64F689DF0 | Determina n. 27/2025 | 1 | `d1cc92cfe908cf775451844bb454f7fe26ead54f36767e783fcecdb18687010f` |
| B6E1E25FE4 | Determina n. 340/2026 | 3 | `3a31948f90bc4b14b809851398f473acabe3fb2b2d7fae2b7b6818914898cbb8` |
| BCBA630FB9 | Avviso pubblico per Città culturale e digitale | 1 | `3828e43cb6d9ad32aac8a4d157cec0b376c432daa7b327cfaa69f6b62a67de55` |
