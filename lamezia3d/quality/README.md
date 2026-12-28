# Diagnostica aggiuntiva del 28 dicembre 2026

Eseguire con le dipendenze in lamezia3d/requirements.txt, nella cartella estratta accanto a out.

    python quality/contact.py
    python quality/sample.py

contatto.csv riporta gli estremi in metri di quota della base meno quota del triangolo visibile a ciascun vertice dell'anello esterno. Positivo indica base sopra il terreno, negativo sotto. Il test esamina i vertici disponibili. Non esclude anomalie fra vertici, nei cortili, nella posizione o nell'altezza reale. Su 17.053 volumi, 4.574 superano un metro in valore assoluto su almeno un vertice. 4.137 scendono sotto −1 m e 4.223 salgono sopra +1 m, con sovrapposizioni. 18 volumi hanno almeno un vertice senza triangolo disponibile. Non correggere automaticamente la quota con il massimo o il minimo.

campione.csv seleziona fino a tre ID per combinazione di fascia altimetrica, sottotipo EUBUCCO e stato di contatto, ordinati per SHA-256 con prefisso LT-2026-. Precedenza a sagome senza volume, poi a bordi incompleti. Il campo population rappresenta tutti i candidati dello strato. Le 196 righe su 73 strati servono a diagnosticare errori, senza inferenza statistica sulla città. Coordinate interne indicative, inadatte come punti di ripresa. Per ogni ID verificare epoca e tipologia, scegliere visuali da suolo accessibile, registrare riferimenti indipendenti, data, strumento, incertezza e licenza. Riservare misure distinte alla verifica cieca. Foto e dati personali restano fuori dal pacchetto.

Licenze del database come in out/credits.txt. Gli script di questa cartella accompagnano la PR 2678.

## Reti tridimensionali separate

Eseguire python quality/drape.py, quindi blender -b --factory-startup --python-exit-code 1 -P quality/lines_blender.py in una copia senza Reti.blend.

Reti.blend si usa da Lamezia.blend con File > Append > Reti.blend > Collection. Le coordinate coincidono. Usare la visualizzazione wireframe. Le linee sono spigoli senza larghezza, con ID OSM. Sono esclusi i tracciati con tag bridge, tunnel, layer o area. Ogni segmento è suddiviso alle intersezioni con i bordi dei triangoli di terreno e appoggiato al triangolo di competenza, con arrotondamento numerico a 0,1 mm solo per la serializzazione. 3.830 su 4.151 tracciati ammissibili. 959 segmenti privi di triangolo omessi. Nessuna interpolazione sulle lacune. 3.820 tracciati con almeno un segmento, 144.255 segmenti. Quote modellate, non quote misurate della sede stradale. Nessuna garanzia di continuità idraulica o topologica. Non usare per navigazione.

## Vista autonoma

Con esbuild 0.27.3 nel PATH, python quality/offline.py incorpora il visualizzatore, le dipendenze e il modello in un solo HTML nella radice di lavoro. La copia distribuita è in out/Lamezia-3D.html. Richiede più memoria del viewer su server. Verificata via HTTP locale con sola richiesta HTML e successiva disconnessione. Le regole del browser Cloud impediscono la prova diretta da file.
