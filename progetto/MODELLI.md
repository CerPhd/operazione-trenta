# Sostituire personaggi e asset con modelli tuoi

Tutto quello che si vede nelle scene 3D è disegnato in codice (`docs/js/pupazzo.js`, `docs/js/mondo.js`). Ogni pezzo però è una **voce sostituibile**: metti un file `.glb` in `docs/modelli/`, scrivi il suo nome in `docs/js/modelli.js` e il gioco usa quello. Se il file manca o non si carica, resta la versione in codice: il gioco non si rompe mai.

Il codice delle scene non tocca mai le ossa o i giunti: parla con un **attore** (`docs/js/attori.js`) e gli chiede azioni ("schiva", "cammina", "punta"). Come l'attore le esegue dipende da cosa c'è nel file.

## Che cos'è un `.glb`

È il formato in cui si salva un modello 3D pronto da mostrare: **un file solo** che contiene la forma (i triangoli), i colori e le immagini dei materiali, lo scheletro e le animazioni. È la versione "binaria" dello standard aperto glTF, quella con tutto dentro; per il 3D sul web è quello che il JPEG è per le foto. Lo esportano Blender, Houdini, i generatori AI e quasi tutti i programmi 3D (*File → Esporta → glTF 2.0*, formato *glTF Binary*). Il gioco legge solo questo formato. Un `.fbx` lo converte il provino quando lo trascini; un `.obj` va prima convertito, per esempio aprendolo in Blender ed esportandolo.

## Come si fa: con il provino

Serve Python 3 (su Windows si scarica da python.org; durante l'installazione spunta "Add python.exe to PATH").

1. Avvia il server di lavoro: su Windows doppio clic su `strumenti/provino.bat`, altrove `python strumenti/servi.py --apri` dalla cartella del progetto. Lascia aperta la finestra nera che compare: è il server. Il browser apre il provino, `http://localhost:8080/strumenti/provino.html`. Non aprire `provino.html` con un doppio clic sul file: dal disco resta vuoto.
2. In "1. Che cosa sostituisci" scegli la voce (il festeggiato si chiama `bersaglio`) e trascina il tuo `.glb` su "Trascina qui il .glb" (va bene anche un `.fbx`: lo converte la pagina). Lo vedi subito come lo mostrerà il gioco (toni netti, contorno), accanto alla versione in codice, con i due punti che il mirino aggancia. Se il file si chiama come una voce (`cuoco.glb`), il provino passa da solo a quella voce.
3. Leggi "Che cosa c'è nel file": peso, triangoli, materiali, ossa trovate, quale clip è stata abbinata a ogni azione, morph, e gli avvisi (compressioni che il gioco non legge, file troppo pesante, misure strane). Prova azioni ed espressioni con i pulsanti; se una clip è abbinata male, la correggi dal menu. Se al personaggio mancano le animazioni, le aggiungi da altri file con "Aggiungi animazioni da un altro file", sotto il riquadro del file (vedi "Personaggio con animazione custom"). Gli avvisi non bloccano il salvataggio: un file che il gioco non sa leggere sì.
4. In "3. Regolazioni" correggi altezza e orientamento. Qui l'orientamento è in gradi ("Giralo"); nel file `modelli.js` finisce in radianti (`giraY`). Per un personaggio nuovo l'altezza parte da 1,8 m: cambiala se non va.
5. In "4. Mettilo nel gioco" premi "Usa nel gioco": copia il file in `docs/modelli/` (col nome della voce, per esempio `cuoco.glb`; un file con lo stesso nome viene sostituito) e scrive la voce in `docs/js/modelli.js`. Se il personaggio viene da un `.fbx` o ha animazioni aggiunte, nella cartella finisce il `.glb` unico scritto dalla pagina. Subito dopo il provino rilegge il file dal progetto e dice peso, ossa e clip che ci ha ritrovato. Poi segui uno dei link che compaiono per vederlo nel gioco.
6. Per tornare indietro: "Torna al codice", nell'elenco "Tutte le voci" in fondo. Rimette la voce a `null` ma **lascia il file in `docs/modelli/`**: se non serve più, cancellalo a mano, perché quella cartella viene pubblicata.

Le opzioni che il provino non ha come campo (`scala`, `alzaY`, `sedutoY`, `ossa`, `morph`, `presa`) si scrivono a mano in `modelli.js`. Se poi ricarichi un file su quella voce il provino le tiene, tranne i nomi di clip, ossa e morph che nel file nuovo non esistono.

## Personaggio con animazione custom

Per dare a un personaggio un'animazione scelta da te (per esempio che parla e gesticola mentre aspetta) non serve Blender: le animazioni si prendono da Mixamo e si mettono insieme nel provino.

1. Vai su mixamo.com (serve un account Adobe, gratuito) e con *Upload Character* carica il personaggio in posa a T o ad A. Mixamo accetta `.fbx`, `.obj` o `.zip`, non `.glb`: se hai solo il `.glb`, esportalo in FBX dal programma 3D. Metti i marcatori dove chiede e lo scheletro lo crea lui.
2. Scegli l'animazione d'attesa (cerca "idle" o "talking"). Se c'è la casella *In Place* spuntala: il personaggio deve restare sul posto. *Download*: formato *FBX Binary*, *With Skin*, 30 fotogrammi al secondo. Chiama il file `fermo.fbx`.
3. Per ogni altra animazione, *Download* con *Without Skin*. Dai al file il nome dell'azione (`spavento.fbx`, `cammina.fbx`, `schiva.fbx`...): la clip prende il nome del file e il gioco la riconosce da sola. I nomi delle azioni sono nella tabella "Azioni (clip)" più sotto.
4. Nel provino scegli la voce e trascina tutti i file insieme su "Trascina qui il .glb". Il personaggio è il `.glb` oppure, fra soli `.fbx`, il più pesante (quello *With Skin*); gli altri diventano animazioni. Puoi anche caricare prima il personaggio e poi trascinare gli altri su "Aggiungi animazioni da un altro file".
5. In "Animazioni" le clip aggiunte sono segnate con "da" e il nome del file. Se un file non aveva il nome di un'azione, assegna tu la clip dal menu: `fermo` serve sempre. Prova coi pulsanti sotto l'anteprima.
6. "Usa nel gioco": il provino scrive in `docs/modelli/` un solo `.glb` con modello, scheletro e tutte le clip, lo rilegge e dice che cosa ci ha ritrovato.

Vale anche per un `.glb` già pronto: gli aggiungi le clip di altri `.glb` o `.fbx`, purché le ossa abbiano gli stessi nomi (il prefisso `mixamorig` può cambiare). Il provino dice quante tracce hanno trovato il loro osso; se sono troppo poche rifiuta il file, perché gli scheletri sono diversi. Se trascini più `.glb` insieme, il personaggio è il primo: nel dubbio carica prima lui da solo.

Da sapere:

- **Peso:** una clip di Mixamo pesa circa 30 KB per ogni secondo. Un'attesa di 3–5 secondi basta; un ballo di 18 secondi aggiunge mezzo megabyte. Guarda il peso che il provino mostra dopo ogni aggiunta.
- **Texture:** dell'FBX resta solo il colore di base, ridotto a 1024 px se è più grande. Le immagini che non stanno dentro l'FBX si perdono (il provino lo dice): da Mixamo scarica *FBX Binary*, che le incorpora.
- **I file `.fbx` non vanno nel repository:** nel sito finisce solo il `.glb`. Per il personaggio valgono le regole di "Licenza" qui sotto.

## Come si fa: a mano

1. Esporta il modello in **glTF binario (`.glb`)** e copialo in `docs/modelli/`. Nel nome solo lettere senza accenti, numeri, `-` e `_`, e `.glb` minuscolo.
2. In `docs/js/modelli.js` trova la riga della voce e sostituisci `null` con il nome del file o con un oggetto di opzioni. Le altre righe restano come sono:

```js
    bersaglio: { file: "bersaglio.glb", altezza: 1.8 },
    dama: "dama.glb",
```

   Ogni voce resta **tutta su una riga**, con le virgolette doppie e la virgola in fondo: è così che il provino la ritrova per riscriverla. Scritta in un altro modo il gioco la legge lo stesso, ma "Usa nel gioco" e "Torna al codice" per quella voce non funzionano più.
3. Col server di lavoro acceso apri o ricarica `http://localhost:8080/docs/`. Per vedere solo la scena di mira: `http://localhost:8080/docs/?scena=tetto` oppure `?scena=cameriere`. Anche il gioco va aperto dal server, non con un doppio clic su `index.html`.

Per tornare indietro rimetti `null` e cancella il file da `docs/modelli/`.

## Se nel gioco non cambia niente

Quando un modello non si carica il gioco non si ferma: mostra la versione in codice e lo scrive solo nella console del browser. Le cause solite: nome del file diverso da quello scritto in `modelli.js`, compressione che il gioco non legge, file da cui non arrivano dati per 20 secondi (il gioco rinuncia: un file pesante può funzionare sul computer e non sul telefono), copia leggera vecchia in `docs/modelli/telefono/` (solo sul telefono: rifalla con `python strumenti/alleggerisci.py`). Per capirlo senza console apri il provino e clicca la voce in "Tutte le voci": prova a leggere il file e dice che cosa non va.

## Quando lo vedono gli invitati

Provino e modifiche a mano cambiano solo la copia sul tuo computer. Il sito pubblico si aggiorna quando `docs/modelli/` e `docs/js/modelli.js` vengono inviati su GitHub. Si fa così, ogni volta che cambi dei modelli:

1. Apri un terminale nella cartella del progetto (in Esplora file: clic destro dentro la cartella, "Apri nel terminale").
2. `git status --short` elenca cosa è cambiato: devi vedere i file nuovi in `docs/modelli/` e `docs/js/modelli.js`.
3. `git add docs/modelli docs/js/modelli.js` prepara l'invio: tutta la cartella dei modelli (file nuovi, sostituiti e cancellati) e l'elenco delle voci.
4. `git commit -m "Nuovi modelli"` salva la modifica; fra le virgolette va una descrizione qualsiasi.
5. `git push` la manda su GitHub.

Il passo 3 prende anche le copie leggere in `docs/modelli/telefono/`, che il provino rifà da solo a ogni salvataggio (vedi sotto). Dopo uno o due minuti il link mostra i modelli nuovi; se sul telefono vedi ancora quelli vecchi, chiudi e riapri la pagina. Per togliere un modello dal sito: "Torna al codice" nel provino, cancella il file da `docs/modelli/` e ripeti i passi da 2 a 5.

`git add docs/modelli` prende tutto quello che c'è nella cartella, e tutto quello che sta lì diventa pubblico: prima di lanciarlo cancella i file che non vuoi online e lascia solo modelli che puoi ridistribuire. GitHub rifiuta i file sopra i 100 MB.

## Sul telefono: le copie leggere

Il telefono non scarica i file di `docs/modelli/`, ma le loro copie in `docs/modelli/telefono/`, con lo stesso nome. Mesh, scheletro, animazioni e materiali sono identici; le texture sono più piccole: lato massimo 2048 px per il colore di `bersaglio` e `dama`, 1024 px per tutto il resto. Il computer usa gli originali. Se una copia manca, anche il telefono usa l'originale.

Il motivo è la memoria, non la rete. Una texture decodificata occupa lato × lato × 4 byte: una 8192×8192 fa 256 MB, anche se nel file è un JPEG da 5 MB. Con gli originali le texture superavano 1,1 GB e Safari su iPhone chiudeva la pagina ("Si è verificato ripetutamente un errore"). Con le copie leggere sono 120 MB.

- Il provino rifà la copia a ogni salvataggio e lo scrive nel terminale di `servi.py` (serve Pillow: `pip install pillow`). Se non ci riesce cancella la copia vecchia, così il telefono non mostra il modello di prima.
- Se cambi un `.glb` a mano o con un altro programma, rifai le copie: `python strumenti/alleggerisci.py` (tutte le voci di `modelli.js`) oppure `python strumenti/alleggerisci.py nome.glb`.
- Per provare dal computer la versione del telefono: `?leggeri=1` in fondo all'indirizzo; `?leggeri=0` fa il contrario.

La sostituzione è stata provata con un modello con scheletro, clip e morph (il robot `RobotExpressive` degli esempi di Three.js, CC0): toni netti, contorno, aggancio del mirino, clip `Idle`/`Walking` riconosciute da sole, bottiglia attaccata alla mano.

## Le voci

| Gruppo | Voci |
|---|---|
| `personaggi` | `bersaglio`, `dama` (la ragazza del festeggiato, al suo fianco), `cuoco`, `signora`, `calvo`, `ragazzo`, `borsalino` |
| `oggetti` in mano | `spritz`, `calice`, `bottiglia`, `vassoio`, `pinze`, `telefono`, `giornale` |
| `oggetti` dell'infiltrato | `pistola`, `coperchio`, `mano` (vedi "Chi fa che cosa") |
| `oggetti` arredo | `tavolo`, `vaso`, `griglia`, `tavoloTorta`, `sedia` (la poltrona vuota), `lampada` (a stelo), `cipresso`, `palloncino3`, `palloncino0` |
| `scena` | `ambiente` (tutta la scenografia in un file solo), `locale` (solo l'edificio) |

## Opzioni di una voce

| Opzione | Significato |
|---|---|
| `file` | Nome del `.glb` dentro `docs/modelli/` |
| `altezza` | Metri. Il modello viene scalato finché il suo ingombro è alto così; i personaggi vengono anche appoggiati con i piedi a terra (oggetti e arredi no: conta la loro origine). Non viene mai ricentrato in orizzontale: l'origine deve già essere al centro dei piedi (o dove lo regge la mano). Per chi è seduto è l'altezza da seduto. Utile con i file convertiti da FBX, spesso in centimetri |
| `scala` | Moltiplicatore in più |
| `giraY` | Radianti, se il modello non guarda verso +Z (mezzo giro = 3.1416). Nel provino lo stesso valore si scrive in gradi |
| `alzaY` | Metri: positivo lo alza, negativo lo abbassa |
| `stile` | `"toon"` (predefinito): i materiali diventano a toni netti come il resto. `"originale"`: restano quelli del file |
| `attesa` | Secondi senza dati dopo cui il modello si dà per perso e resta la versione in codice (predefinito 20). Finché il file arriva, anche lentamente, si aspetta: sul telefono i modelli, scaricati tutti insieme, ci mettono anche un minuto. Va allungata per i file grandi, la cui lettura alla fine richiede qualche secondo senza dati (il festeggiato di Meshy da 75 MB ha 45). Il mirino aspetta i modelli al massimo un minuto e mezzo, poi parte con quelli arrivati |
| `occhiali` | `true` mette al personaggio degli occhiali da vista agganciati all'osso della testa: il modello `oggetti.occhiali` (`occhiali.glb`, gli occhiali veri del festeggiato, a grandezza vera) o, senza, una montatura nera disegnata in codice. Per regolarli: `{ y: 0.088, z: 0.126, scala: 1 }`, metri sopra e davanti all'osso della testa fino al centro delle lenti. Il festeggiato li ha `{ y: 0.0775, scala: 0.85 }`: più piccoli, col bordo sotto le sopracciglia |
| `contorno` | `true`/`false`: bordo d'inchiostro. Predefinito: sì per personaggi e oggetti, no per `ambiente` e `locale` |
| `clip` | Nomi delle animazioni del file per ogni azione (vedi sotto) |
| `ossa` | Nomi delle ossa: `testa`, `manoDx`, `manoSx` |
| `morph` | Nomi dei morph target per le espressioni. Un nome o un elenco: `{ sorriso: ["Mouth_Smile_L", "Mouth_Smile_R"] }` |
| `presa` | Solo personaggi con scheletro. L'osso della mano sta al polso: `presa: { dx: [x, y, z] }` (metri, assi del personaggio) sposta l'oggetto nel palmo |
| `testaY` | Metri da terra al centro del viso. Serve al mirino e al primo piano finale. Senza, il gioco usa l'osso della testa (più 5% dell'altezza) o, se non c'è scheletro, il 92% dell'altezza |
| `sedutoY` | Solo per un personaggio seduto (ora nel cast non ce ne sono): di quanti metri spostare il modello in verticale per farlo combaciare con la sedia. Negativo lo abbassa, positivo lo alza |

## Regole per tutti i modelli

- **Unità: metri. Asse Y in alto. Davanti = +Z** (è lo standard glTF: in Blender il personaggio guarda verso −Y, l'esportatore fa il resto).
- **Personaggi e arredi: origine a terra, al centro dei piedi.** Oggetti in mano: origine dove li regge la mano, asse lungo verso l'alto. Per bicchieri (`spritz`, `calice`) e `bottiglia` è la base, con l'oggetto in piedi; per il `vassoio` è il centro, sotto il piatto; per `pinze`, `telefono` e `giornale` è il punto, in basso, dove li stringe la mano.
- **Solo quello che il lettore sa leggere:** niente compressione Draco, Meshopt o texture KTX2 (il lettore qui non ha i decoder). Texture PNG, JPEG o WebP incorporate nel `.glb`.
- **Cosa il lettore accetta in più:** quantizzazione (`KHR_mesh_quantization`), texture WebP, materiali unlit, vertex color, più clip nello stesso file.
- **Niente luci e camere nel file:** il gioco le toglie comunque al caricamento.
- **Peso:** si apre da un link WhatsApp, con la rete del telefono, e un modello da cui non arrivano dati per 20 secondi (`attesa`) viene scartato. Sul telefono conta anche la memoria delle texture: vedi "Sul telefono: le copie leggere". Indicazione: personaggio sotto 800 KB e 15 000 triangoli, oggetto o arredo sotto 300 KB, scenografia intera sotto 2 MB, texture fino a 1024 px, **tutti i modelli insieme sotto 3 MB**. Il provino avvisa voce per voce ma non somma il totale e non blocca il salvataggio.
- **Un materiale per personaggio, due al massimo.** Ogni materiale è una chiamata di disegno in più, e il contorno la raddoppia.
- **Materiali:** con `stile: "toon"` il gioco tiene solo colore di base e texture del colore; metallo, rugosità e normal map vengono ignorati. Colori piatti funzionano meglio di texture realistiche.
- **Contorno:** è uno scafo rovesciato gonfiato lungo le normali. Vuole **normali morbide** e superfici chiuse; sugli spigoli vivi il bordo si apre. Se succede: smussa le normali, oppure `contorno: false`. Le mesh con materiali trasparenti, a ritaglio o a due facce (ciglia, capelli a "carte", vetri) restano senza contorno: meglio evitarle del tutto.
- **Texture con le ombre dipinte:** usa un materiale unlit e `stile: "originale"`, altrimenti le ombre si sommano a quelle del gioco.
- **Nomi** di file, nodi e clip senza spazi né accenti. Per i file: solo lettere, numeri, `-` e `_`, e l'estensione `.glb` in minuscolo.
- **Ottimizzatori** (`gltf-transform`, `gltfpack`): non fondere né appiattire i nodi, e conserva quelli con un nome (`tappo`, le ossa). Niente `draco`, `meshopt`, `ktx2`.
- **Licenza:** il repository è pubblico. Mettici solo modelli che puoi ridistribuire (fatti da te, o con una licenza che lo permette: non personaggi di film, serie o videogiochi), con i crediti in `docs/modelli/CREDITI.md`. Niente file sorgente (`.blend`, `.fbx`) nel repository.

## Vincoli di animazione

Il festeggiato è l'unico che recita. Gli altri stanno fermi con un piccolo movimento in attesa.

### Tre livelli: scegli quanto lavoro fare

| Livello | Cosa c'è nel file | Cosa fa il gioco |
|---|---|---|
| 1. Statico | Solo la mesh | Muove tutto il corpo: per schivare lo schiaccia, per camminare lo fa ondeggiare e scorrere, per girarsi lo ruota. Gli oggetti in mano galleggiano davanti al petto |
| 2. Con scheletro e clip | Scheletro, skinning e animazioni con un nome | Suona le clip con dissolvenze. Gli oggetti seguono l'osso della mano |
| 3. Con morph del viso | In più, morph target per le espressioni | Cambia espressione con i morph |

### Azioni (clip)

Il gioco cerca le clip per nome (maiuscole indifferenti). Se usi altri nomi, scrivili in `clip`: lì il nome deve essere identico a quello del file, maiuscole comprese.

| Azione | Chi | Nomi cercati | Come deve essere | Se manca |
|---|---|---|---|---|
| `fermo` | tutti | idle, fermo, attesa | In ciclo, sul posto. **Obbligatoria per ogni modello con scheletro**: senza, resta nella posa del file, che per un modello riggato è la T | Resta nella posa del file |
| `schiva` | bersaglio | crouch, duck, schiva, dodge | Si accovaccia di scatto (0,1–0,3 s) e **resta giù** sull'ultimo fotogramma. La testa deve scendere sotto 1,2 m | Il corpo viene schiacciato |
| `rialzati` | bersaglio | stand up, get up, to stand, rise, rialza | Da accovacciato a in piedi, entro 1 s | Dissolvenza verso `fermo` |
| `cammina` | bersaglio | jog, run, corsa (preferite), poi walk, cammina | In ciclo e **sul posto** (niente spostamento della radice): lo spostamento lo fa il gioco, a circa 3 m/s. È una corsetta | Ondeggia e scorre |
| `punta` | bersaglio | aim, point, punta, shoot | Alza il braccio destro teso in avanti entro 0,7 s e resta lì | La bottiglia si gira da sola verso l'obiettivo |
| `spavento` | civili | scare, fear, jump, spavento, surprise | Sussulto di 0,3–0,6 s; poi il gioco torna a `fermo` | Saltello |

Il modo più sicuro è chiamare le clip con i nomi delle azioni (`fermo`, `schiva`, `rialzati`, `cammina`, `punta`, `spavento`). Il riconoscimento automatico scarta le clip che nel nome hanno la parola di un'altra azione (`Crouch_Idle`, `Jump_Idle`, `2H_Melee_Idle` non diventano `fermo`) e fra i candidati sceglie il nome più corto. Le clip troppo lunghe per il copione vengono accelerate. Se scrivi in `clip` un nome che nel file non c'è, la console lo dice ed elenca le clip presenti.

Regole per le clip:

- Animazione **cotta sulle ossa** (niente vincoli, IK o driver: glTF non li esporta).
- **Sul posto:** la radice non si sposta e non ruota. Girarsi, camminare via e comparire davanti all'obiettivo sono trasformazioni che il gioco applica alla radice.
- Al massimo 4 ossa per vertice. Tieni lo scheletro sotto le 75 ossa circa.
- Scala e rotazione applicate **alle mesh** prima di esportare. L'armatura importata da un FBX (Mixamo: scala 0,01) lasciala com'è: applicarle la scala lascia in centimetri le curve di posizione delle anche e rompe le clip. Per la misura finale usa `altezza`.
- In Blender, perché più azioni finiscano nel file devono essere parcheggiate (Stash) o messe ognuna sulla sua traccia NLA.
- Tutte le clip nello stesso file del modello.

### Ossa

Servono solo tre ossa, e solo per agganciare le cose: `testa` (mirino e primo piano), `manoDx` e `manoSx` (oggetti in mano). Il gioco le riconosce con i nomi più diffusi (`Head`, `mixamorig:Head`, `head.x`, `RightHand`, `CC_Base_R_Hand`, `hand.R`, `Wrist_R`, `Palm.R`...), guardando il nome originale del file e ignorando le ossa di servizio (`IK-`, `MCH-`, `ORG-`). Per altri nomi usa `ossa`. Non serve nessuna convenzione sugli assi: l'oggetto in mano resta dritto rispetto al personaggio, qualunque sia l'orientamento dell'osso.

Il resto dello scheletro è libero: il gioco non pilota mai le singole ossa di un modello esterno.

### Espressioni (morph target)

`sorriso`, `sorpreso`, `aggrottato`, `ghigno`, `beato` (occhi chiusi). Nomi cercati: smile/happy/joy/fun, surprised, angry/brow down, smirk, blink/close. Vengono mossi tutti i morph che corrispondono, quindi le coppie sinistra/destra (ARKit, Character Creator) funzionano. Se mancano, il viso non cambia: le battute restano comprensibili grazie ai testi.

Bastano questi cinque, sulla mesh del viso e senza normali dei morph: un profilo ARKit intero (52 forme) pesa molto e qui non serve.

### Chi fa che cosa

- **Nonna:** è seduta. Il modello deve essere già seduto (o avere una clip `fermo` seduta); `altezza` è quella da seduta, dai piedi alla cima della testa, e `sedutoY` lo sposta in verticale per farlo combaciare con la sedia.
- **Cameriere infiltrato:** non si vede mai, è chi gioca. Si vedono il suo vassoio, lo spritz, il coperchio di metallo, la pistola col mirino ottico e la mano che la prende (voci `vassoio`, `spritz`, `coperchio`, `pistola`, `mano`). Le posizioni del gesto sono fisse in `vassoioInMano()` (`docs/js/mondo.js`), quindi questi tre pezzi devono rispettare le misure di quelli in codice:
  - `pistola`: punta verso −Z, origine sopra l'impugnatura (l'impugnatura scende sotto l'origine, verso +Z). Lunga circa 0,26 m col silenziatore, alta 0,14 col mirino ottico, spessa 0,03. Riposa coricata sul fianco sotto il coperchio: se è più grande lo attraversa.
  - `coperchio`: cupola ovale, origine al centro della base. Larga 0,23 (X), lunga 0,38 (Z), alta 0,10; il pomello ha il centro 0,13 sopra la base, in asse: la mano va a prenderlo lì.
  - `mano`: mano destra chiusa a pugno attorno a un'impugnatura, con polso e manica. Origine al centro della presa; quello che stringe ha l'asse lungo Y; l'avambraccio parte verso +Z, un po' in giù, ed è lungo almeno 0,5 m perché esce dall'inquadratura. È un pezzo rigido: non servono ossa né animazioni, la muove il gioco.

### Cosa NON è sostituibile senza toccare il codice

- **Lo scoppio del palloncino "0"**: il pallone sparisce e partono dei frammenti in codice.
- **Il tappo**: nella bottiglia deve esserci un nodo a parte con `tappo` (o `cork`) nel nome: è quello che parte. Se non c'è, il gioco ne aggiunge uno suo.
- **Posizioni e copione**: dove stanno i personaggi, da dove guarda il tiratore e la sequenza dopo lo sparo sono in `docs/js/mondo.js` e `docs/js/scene/mira.js`.

## Solo l'edificio (`scena.locale`)

Il file prende il posto del locale e della tenda a righe. Tavoli, vasi, griglia, festoni, palloncini, invitati e sfondo restano quelli del gioco. Unità in metri; la facciata guarda +Z.

Dove si tiene la festa lo decidono dei **nodi vuoti** dentro il file, riconosciuti dal nome:

| Nodo | A cosa serve |
|---|---|
| `terrazza` | Il centro di una terrazza in alto, libera e a cielo aperto, di almeno 7,5 × 6,7 m (7,5 lungo la facciata). Se c'è, **la festa si tiene lì sopra**: l'edificio viene spostato e abbassato finché quel punto è a quota zero sotto la festa, e gli invitati si dispongono più raccolti (tabella `DISPOSIZIONI.sopra` in `docs/js/mondo.js`). Il prato scende di conseguenza |
| `balcone` | Dove sta in piedi l'uomo col giornale |
| `porta` | Il punto verso cui se ne va il festeggiato dopo lo sparo |

Senza il nodo `terrazza` la festa resta a terra, sulla terrazza del gioco davanti all'edificio: in quel caso l'origine del file va a terra al centro della facciata (il gioco la mette in x = 2, z = −6), tutto l'edificio deve stare dietro, e le piastrelle si fermano alla facciata.

Con la festa in alto, davanti alla terrazza (verso +Z) ci può essere solo un parapetto basso o di vetro: il tiratore guarda da lì. Il cameriere cammina in un rettangolo di 6,8 × 5,85 m attorno al centro; cuoco e griglia stanno 6 m a sinistra del centro, l'uomo col giornale dove dice `balcone`.

Se il file non arriva in tempo, il gioco disegna il locale in codice con la festa a terra: non serve altro.

L'edificio in uso è `galleria.glb` (crediti in `docs/modelli/CREDITI.md`). È stato preparato dal file scaricato girandolo, ricentrandolo, alleggerendo le texture (da 6 MB a 0,7 MB) e aggiungendo i tre nodi.

## Scenografia intera (`scena.ambiente`)

Il file sostituisce terrazza, locale, tenda, arredi e sfondo. Deve rispettare queste misure, perché le inquadrature sono fisse:

| Cosa | Dove |
|---|---|
| Pavimento della terrazza | y = 0, da x −11,5 a 14,5 e da z −7,5 a 5,5 |
| Facciata del locale | z ≈ −6, alta circa 8,5 m |
| Balcone (uomo col borsalino) | pavimento a y = 4,08, in x = 2, z = −5,6 |
| Festeggiato | x = 5,2, z = −3,0 |
| Palloncini | "3" in (4,72, 1,86, −3,85), "0" in (5,47, 1,6, −3,6) |
| Tiratore sul tetto | occhio in (2, 13, 52): tra lui e la terrazza non deve esserci niente |
| Cameriere infiltrato | parte con l'occhio in (0,6, 1,62, 2,6) e cammina fra x −11 e 13,8, z −5,2 e 5,0 |
| Porta da cui esce il festeggiato | x = 2,0, z = −6,4 |
| Tavolo della torta | (6,5, −3,5); i fili dei palloncini partono da (6,0, 0,78, −3,5) |
| Griglia | (−9,2, −3,0). Con l'ambiente esterno il fumo della griglia non viene creato |
| Poltrona vuota | (8,3, −2,3), girata di −0,8 rad |
| La dama | x = 6,15, z = −2,45, accanto al festeggiato |

Il bordo inferiore della tenda deve restare sopra i 2,6 m, altrimenti dal tetto copre la testa del festeggiato.

Il cameriere cammina: dove passa lui non devono esserci muri o gradini, e gli ostacoli sono quelli elencati in `mondo.js` (`ostacoli`: tavoli, vasi, griglia, pali, invitati). Se sposti gli arredi nell'ambiente, aggiorna quell'elenco.

Misure nominali degli arredi singoli, per chi li sostituisce uno a uno: tavolo tondo raggio 0,5 e alto 0,74; vaso largo 0,4 con pianta alta circa 1,4 in tutto; cipresso alto 6; sedia con seduta a 0,46; griglia larga 1,3; tavolo della torta 1,5 × 0,76 × 0,8 con la torta sopra; palloncino largo 0,54 e alto 0,64, con la cifra già dipinta verso +Z.

## Scena di riferimento

`strumenti/esporta.html` (aperto dal server di lavoro, vedi `strumenti/LEGGIMI.md`) scarica la scena in codice come `.glb`: personaggi, arredi e punti di vista sono nodi con un nome. Importala nel tuo programma 3D come sagoma di riferimento per scala e posizioni.

## Con quale programma farli

`progetto/RICERCA-MODELLI.md` confronta i programmi 3D pilotabili da Claude con un server MCP (Blender, Houdini, Meshy), le pipeline consigliate, licenze e privacy, e ha una checklist da tenere accanto mentre si modella.
