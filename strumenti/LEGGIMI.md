# Strumenti

Pagine di lavoro: non fanno parte del sito pubblicato (GitHub Pages pubblica solo `docs/`).

## Come si aprono

Serve Python 3 (su Windows si scarica da python.org; durante l'installazione spunta "Add python.exe to PATH") e il server di lavoro, avviato dalla radice del repository:

```
python strumenti/servi.py --apri
```

Su Windows basta un doppio clic su `strumenti/provino.bat`. Poi:

- gioco: `http://localhost:8080/docs/`
- provino dei modelli: `http://localhost:8080/strumenti/provino.html`

Per fermarlo: `Ctrl+C` nella finestra del terminale (o chiuderla). Finché lavori la finestra resta aperta.

Il comando del README (`python3 -m http.server 8080 -d docs`) è un altro server: mostra solo il gioco, su `http://localhost:8080`, e usa la stessa porta. Per i modelli serve questo: se la porta 8080 è occupata, chiudi l'altro.

Non aprirle con un doppio clic sul file `.html` (né dall'anteprima di un editor): dal disco il browser blocca i moduli JavaScript e la pagina resterebbe vuota. In quel caso ogni pagina mostra un avviso con queste istruzioni e, se trova il server acceso, prova a passarci da sola.

## Cosa c'è

- `provino.html`: la pagina dove si caricano i modelli `.glb`. Scegli la voce da sostituire (`bersaglio`, cioè il festeggiato, poi `cuoco`, `pistola`, `tavolo`...), trascini il file e lo vedi subito come lo mostrerà il gioco, accanto alla versione disegnata in codice. La pagina dice cosa ha riconosciuto (peso, triangoli, materiali, ossa, clip abbinate alle azioni, morph) e segnala i problemi; i pulsanti fanno provare le azioni e le espressioni. Accetta anche un `.fbx` (per esempio il download "With Skin" di Mixamo) e lo converte lì nella pagina; a un personaggio con lo scheletro si aggiungono le animazioni di altri file (`.glb` o `.fbx` con le stesse ossa) da "Aggiungi animazioni da un altro file", senza passare da Blender: in quei due casi la pagina scrive un solo `.glb` con dentro modello, scheletro e tutte le clip, ed è quello che salva. "Usa nel gioco" copia il file in `docs/modelli/` e scrive la voce in `docs/js/modelli.js`, poi rilegge il file scritto e dice peso, ossa e clip che ci ha ritrovato; "Torna al codice" la rimette a `null` ma lascia il file nella cartella (se non serve più va cancellato a mano: `docs/modelli/` viene pubblicata). Tutto questo cambia solo la copia sul computer: online arriva col push. La guida passo per passo è in `progetto/MODELLI.md`.
- `servi.py`: il server di lavoro. Serve tutto il repository senza cache e lascia che il provino salvi. Ascolta solo su questo computer (`127.0.0.1`), accetta solo richieste dalla sua stessa pagina, scrive solo file `.glb` in `docs/modelli/` e solo la riga della voce in `docs/js/modelli.js`. Uso: `python strumenti/servi.py [porta] [--apri]` (porta predefinita 8080; `--apri` apre il provino nel browser).
- `provino.bat`: avvia `servi.py` e apre il provino (Windows).
- `anteprima.html`: disegna l'immagine che WhatsApp mostra accanto al link (1200 × 630: il foglio del dossier e il bersaglio nel cannocchiale) e con "Salva in docs/og.jpg" la mette al suo posto (si può anche scaricare). Da rifare se cambiano il festeggiato o la terrazza (`http://localhost:8080/strumenti/anteprima.html`).
- `esporta.html`: scarica la scena disegnata in codice come `.glb`, da usare come sagoma di riferimento nel programma 3D (`http://localhost:8080/strumenti/esporta.html`).
- `unisci.js`: il modulo che il provino usa per convertire un `.fbx` e per aggiungere a un personaggio le clip di altri file. Abbina le tracce alle ossa per nome (anche se cambia solo il prefisso: `mixamorig:Hips`, `mixamorigHips`, `Hips`), rifiuta i file con uno scheletro diverso, dà alle clip nomi puliti e mai doppi (una clip che si chiama `mixamo.com` prende il nome del suo file), unisce i vertici doppi dell'FBX e riduce le texture a 1024 px. Scrive sempre un `.glb`: il gioco non cambia.
- `vendor/GLTFExporter.js`, `vendor/FBXLoader.js`, `vendor/NURBSCurve.js`, `vendor/NURBSUtils.js`: dagli esempi di Three.js r170 (pacchetto npm `three@0.170.0`), licenza MIT. Unica modifica: gli `import` puntano a `docs/vendor/three.module.min.js` e ai file di questa cartella.
- `vendor/fflate.module.js`: fflate 0.8.2 di Arjun Barrett (101arrowz), licenza MIT, nella copia che Three.js r170 distribuisce in `examples/jsm/libs/`. Serve a `FBXLoader` per aprire gli FBX binari. Non modificato.

Senza `servi.py` (per esempio con `python -m http.server` avviato dalla radice del repository, senza `-d docs`) il provino funziona lo stesso per guardare e controllare un modello, ma non può salvare: mostra la riga da copiare a mano in `modelli.js`.
