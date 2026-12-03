# Strumenti

Pagine di lavoro: non fanno parte del sito pubblicato (GitHub Pages pubblica solo `docs/`).

## Come si aprono

Serve il server di lavoro, avviato dalla radice del repository:

```
python strumenti/servi.py --apri
```

Su Windows basta un doppio clic su `strumenti/provino.bat`. Poi:

- gioco: `http://localhost:8080/docs/`
- provino dei modelli: `http://localhost:8080/strumenti/provino.html`

Per fermarlo: `Ctrl+C` nella finestra del terminale (o chiuderla).

Non aprirle con un doppio clic sul file `.html` (né dall'anteprima di un editor): dal disco il browser blocca i moduli JavaScript e la pagina resterebbe vuota. In quel caso ogni pagina mostra un avviso con queste istruzioni e, se trova il server acceso, prova a passarci da sola.

## Cosa c'è

- `provino.html`: la pagina dove si caricano i modelli `.glb`. Scegli la voce da sostituire (festeggiato, nonna, pistola, tavolo...), trascini il file e lo vedi subito come lo mostrerà il gioco, accanto alla versione disegnata in codice. La pagina dice cosa ha riconosciuto (peso, triangoli, materiali, ossa, clip abbinate alle azioni, morph) e segnala i problemi; i pulsanti fanno provare le azioni e le espressioni. "Usa nel gioco" copia il file in `docs/modelli/` e scrive la voce in `docs/js/modelli.js`; "Torna al codice" la rimette a `null`.
- `servi.py`: il server di lavoro. Serve tutto il repository senza cache e lascia che il provino salvi. Ascolta solo su questo computer (`127.0.0.1`), accetta solo richieste dalla sua stessa pagina, scrive solo file `.glb` in `docs/modelli/` e solo la riga della voce in `docs/js/modelli.js`. Uso: `python strumenti/servi.py [porta] [--apri]` (porta predefinita 8080; `--apri` apre il provino nel browser).
- `provino.bat`: avvia `servi.py` e apre il provino (Windows).
- `anteprima.html`: disegna l'immagine che WhatsApp mostra accanto al link (1200 × 630: il foglio del dossier e il bersaglio nel cannocchiale) e la fa scaricare. Va salvata come `docs/og.jpg`. Da rifare se cambiano il festeggiato o la terrazza (`http://localhost:8080/strumenti/anteprima.html`).
- `esporta.html`: scarica la scena disegnata in codice come `.glb`, da usare come sagoma di riferimento nel programma 3D (`http://localhost:8080/strumenti/esporta.html`).
- `vendor/GLTFExporter.js`: dagli esempi di Three.js r170, licenza MIT. Unica modifica: l'`import` punta a `docs/vendor/three.module.min.js`.

Senza `servi.py` (per esempio con `python -m http.server`) il provino funziona lo stesso per guardare e controllare un modello, ma non può salvare: mostra la riga da copiare a mano in `modelli.js`.
