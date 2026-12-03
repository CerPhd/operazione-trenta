# Sostituire personaggi e asset con modelli tuoi

Tutto quello che si vede nelle scene 3D è disegnato in codice (`docs/js/pupazzo.js`, `docs/js/mondo.js`). Ogni pezzo però è una **voce sostituibile**: metti un file `.glb` in `docs/modelli/`, scrivi il suo nome in `docs/js/modelli.js` e il gioco usa quello. Se il file manca o non si carica, resta la versione in codice: il gioco non si rompe mai.

Il codice delle scene non tocca mai le ossa o i giunti: parla con un **attore** (`docs/js/attori.js`) e gli chiede azioni ("schiva", "cammina", "punta"). Come l'attore le esegue dipende da cosa c'è nel file.

## Come si fa

1. Esporta il modello in **glTF binario (`.glb`)** e copialo in `docs/modelli/`.
2. In `docs/js/modelli.js` sostituisci `null` con il nome del file o con un oggetto di opzioni:

```js
personaggi: {
  bersaglio: { file: "bersaglio.glb", altezza: 1.8 },
  nonna: "nonna.glb",
},
oggetti: { spritz: "spritz.glb" },
```

3. Ricarica la pagina. Per vedere solo la scena di mira: `index.html?scena=tetto` oppure `?scena=cameriere`.

La sostituzione è stata provata con un modello con scheletro, clip e morph (il robot `RobotExpressive` degli esempi di Three.js, CC0): toni netti, contorno, aggancio del mirino, clip `Idle`/`Walking` riconosciute da sole, bottiglia attaccata alla mano.

## Le voci

| Gruppo | Voci |
|---|---|
| `personaggi` | `bersaglio`, `cuoco`, `signora`, `calvo`, `cameriere`, `ragazzo`, `nonna`, `borsalino` |
| `oggetti` in mano | `spritz`, `calice`, `bottiglia`, `vassoio`, `pinze`, `telefono`, `giornale`, `pistola` |
| `oggetti` arredo | `tavolo`, `vaso`, `griglia`, `tavoloTorta`, `sedia`, `cipresso`, `palloncino3`, `palloncino0` |
| `scena` | `ambiente` (tutta la scenografia in un file solo) |

## Opzioni di una voce

| Opzione | Significato |
|---|---|
| `file` | Nome del `.glb` dentro `docs/modelli/` |
| `altezza` | Metri. Il modello viene scalato a quell'altezza, appoggiato a terra e centrato. Senza, vale la scala del file |
| `scala` | Moltiplicatore in più |
| `giraY` | Radianti, se il modello non guarda verso +Z |
| `alzaY` | Metri, per alzarlo o abbassarlo |
| `stile` | `"toon"` (predefinito): i materiali diventano a toni netti come il resto. `"originale"`: restano quelli del file |
| `contorno` | `true`/`false`: bordo d'inchiostro. Predefinito: sì per personaggi e oggetti, no per `ambiente` |
| `clip` | Nomi delle animazioni del file per ogni azione (vedi sotto) |
| `ossa` | Nomi delle ossa: `testa`, `manoDx`, `manoSx` |
| `morph` | Nomi dei morph target per le espressioni |
| `testaY` | Metri da terra al centro del viso. Serve al mirino e al primo piano finale. Senza, il gioco usa l'osso della testa (più 5% dell'altezza) o, se non c'è scheletro, il 92% dell'altezza |
| `sedutoY` | Solo per chi è seduto (la nonna): di quanto abbassare il modello |

## Regole per tutti i modelli

- **Unità: metri. Asse Y in alto. Davanti = +Z** (è lo standard glTF: in Blender il personaggio guarda verso −Y, l'esportatore fa il resto).
- **Personaggi e arredi: origine a terra, al centro dei piedi.** Oggetti in mano: origine nel punto di presa, asse lungo verso l'alto.
- **Solo quello che il lettore sa leggere:** niente compressione Draco, Meshopt o texture KTX2 (il lettore qui non ha i decoder). Texture PNG, JPEG o WebP incorporate nel `.glb`.
- **Peso:** si apre da un link WhatsApp, con la rete del telefono. Indicazione: personaggio sotto 1 MB e 15 000 triangoli, texture fino a 1024 px, tutta la scena sotto 5 MB.
- **Materiali:** con `stile: "toon"` il gioco tiene solo colore di base e texture del colore; metallo, rugosità e normal map vengono ignorati. Colori piatti funzionano meglio di texture realistiche.
- **Contorno:** è uno scafo rovesciato gonfiato lungo le normali. Vuole **normali morbide** e superfici chiuse; sugli spigoli vivi il bordo si apre. Se succede: smussa le normali, oppure `contorno: false`.
- **Licenza:** il repository è pubblico. Mettici solo modelli che puoi ridistribuire.

## Vincoli di animazione

Il festeggiato è l'unico che recita. Gli altri stanno fermi con un piccolo movimento in attesa.

### Tre livelli: scegli quanto lavoro fare

| Livello | Cosa c'è nel file | Cosa fa il gioco |
|---|---|---|
| 1. Statico | Solo la mesh | Muove tutto il corpo: per schivare lo schiaccia, per camminare lo fa ondeggiare e scorrere, per girarsi lo ruota. Gli oggetti in mano galleggiano davanti al petto |
| 2. Con scheletro e clip | Scheletro, skinning e animazioni con un nome | Suona le clip con dissolvenze. Gli oggetti seguono l'osso della mano |
| 3. Con morph del viso | In più, morph target per le espressioni | Cambia espressione con i morph |

### Azioni (clip)

Il gioco cerca le clip per nome (maiuscole indifferenti). Se usi altri nomi, scrivili in `clip`.

| Azione | Chi | Nomi cercati | Come deve essere | Se manca |
|---|---|---|---|---|
| `fermo` | tutti | idle, fermo, stand | In ciclo, sul posto | Resta nella posa del file |
| `schiva` | bersaglio | crouch, duck, schiva, dodge | Si accovaccia di scatto (0,1–0,3 s) e **resta giù** sull'ultimo fotogramma. La testa deve scendere sotto 1,2 m | Il corpo viene schiacciato |
| `rialzati` | bersaglio | standup, rialza | Da accovacciato a in piedi, circa 0,4 s | Dissolvenza verso `fermo` |
| `cammina` | bersaglio | walk, cammina | In ciclo e **sul posto** (niente spostamento della radice): lo spostamento lo fa il gioco | Ondeggia e scorre |
| `punta` | bersaglio | aim, point, punta, shoot | Alza il braccio destro teso in avanti e resta lì | La bottiglia si gira da sola verso l'obiettivo |
| `spavento` | civili | scare, fear, jump, spavento, surprise | Sussulto breve | Saltello |

Regole per le clip:

- Animazione **cotta sulle ossa** (niente vincoli, IK o driver: glTF non li esporta).
- **Sul posto:** la radice non si sposta e non ruota. Girarsi, camminare via e comparire davanti all'obiettivo sono trasformazioni che il gioco applica alla radice.
- Al massimo 4 ossa per vertice. Tieni lo scheletro sotto le 75 ossa circa.
- Scala e rotazione applicate prima di esportare (in Blender: Applica tutte le trasformazioni).
- Tutte le clip nello stesso file del modello.

### Ossa

Servono solo tre ossa, e solo per agganciare le cose: `testa` (mirino e primo piano), `manoDx` e `manoSx` (oggetti in mano). Il gioco le riconosce con i nomi più diffusi (`Head`, `RightHand`, `mixamorigRightHand`, `CC_Base_R_Hand`, `hand.R`...). Per altri nomi usa `ossa`. Non serve nessuna convenzione sugli assi: l'oggetto in mano resta dritto rispetto al personaggio, qualunque sia l'orientamento dell'osso.

Il resto dello scheletro è libero: il gioco non pilota mai le singole ossa di un modello esterno.

### Espressioni (morph target)

`sorriso`, `sorpreso`, `aggrottato`, `ghigno`, `beato` (occhi chiusi, per la nonna). Nomi cercati: smile/happy, surprised, angry/frown, smirk, blink/closed. Se mancano, il viso non cambia: le battute restano comprensibili grazie ai testi.

### Cosa NON è sostituibile senza toccare il codice

- **Lo scoppio del palloncino "0"**: il pallone sparisce e partono dei frammenti in codice.
- **Il tappo**: nella bottiglia deve esserci un nodo chiamato `tappo`; se non c'è, il gioco ne aggiunge uno suo.
- **Posizioni e copione**: dove stanno i personaggi, da dove guarda il tiratore e la sequenza dopo lo sparo sono in `docs/js/mondo.js` e `docs/js/scene/mira.js`.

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
| Cameriere infiltrato | occhio in (0,6, 1,62, 2,6) |

Il bordo inferiore della tenda deve restare sopra i 2,6 m, altrimenti dal tetto copre la testa del festeggiato.

## Scena di riferimento

`strumenti/esporta.html` (aperto dall'anteprima locale) scarica la scena in codice come `.glb`: personaggi, arredi e punti di vista sono nodi con un nome. Importala nel tuo programma 3D come sagoma di riferimento per scala e posizioni.
