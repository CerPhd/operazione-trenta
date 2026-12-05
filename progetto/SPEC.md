# Specifica del gioco

Ogni voce è marcata **Deciso** (lo ha chiesto il festeggiato) o **Proposta** (idea da confermare o cambiare liberamente).

## In breve

- **Deciso.** Pagina web aperta da un link su WhatsApp, pensata per il telefono in verticale. Meno di un minuto.
- **Deciso.** 3D vero con cel shading marcato (toni netti e contorno d'inchiostro). Comandi col pollice.
- **Deciso.** L'invitato sceglie come eliminare il festeggiato (infiltrato da cameriere, oppure dal tetto col fucile) e in tutti e due i casi prende la mira: è l'unica parte giocabile.
- **Deciso.** Il bersaglio è il festeggiato con la coppola. Vede il giocatore, schiva, esce dall'inquadratura, rientra e parte il colpo finale. Poi l'invito.
- **Deciso.** Personaggi e scenografia disegnati in codice, ma sostituibili uno per uno con modelli `.glb` fatti dal festeggiato (`progetto/MODELLI.md`).

Il flusso è quello a due rami (cameriere, tetto col fucile) disegnato dal festeggiato.

## Dati dell'evento

| Campo | Valore |
|---|---|
| Occasione | 30° compleanno |
| Data | Domenica 13 dicembre 2026 |
| Ora | 12:00, pranzo |
| Luogo | Beef Minimal, Località Il Porto 13, 00065 Fiano Romano (RM). Indirizzo da confermare |
| Nome in codice | COPPOLA (**Proposta**) |
| RSVP | Da definire |
| Dress code | Da definire, facoltativo |

Tutto sta in `docs/js/config.js`. I campi vuoti non si mostrano.

## Flusso

Struttura decisa dal festeggiato (dicembre 2026). Sostituisce la versione precedente con trasmissione, tre piani e miniscene.

```
Il minigioco → La busta (con il suo viso) → Come lo elimini? ─┬─ Infiltrato alla festa, da cameriere ─┐
                                               └─ Dal tetto, col fucile ───────────────┴→ Prendi la mira → Il colpo → L'invito
```

La mira si prende **in tutti e due i rami**. Cambia solo il punto di vista.

### 0. Il minigioco d'attesa (`docs/js/scene/minigioco.js`)

**Deciso** dal festeggiato (dicembre 2026). Sul telefono i modelli 3D sono circa 140 MB e arrivano in un minuto: il minigioco riempie quel tempo. È in pixel art, diverso apposta dal resto. Il festeggiato (smoking, papillon, barba, occhiali) sta sul tetto, di notte, e spara ai suoi anni **dall'1 al 29, in ordine**: i numeri arrivano su palloncini che salgono, bottiglie di spumante lanciate come piattelli e bersagli a cerchi che spuntano dal parapetto. Un numero sbagliato dice solo "prima il 7". Al 29 festa a 8 bit e parte la busta: il giro dura circa mezzo minuto. Sul parapetto una miccia d'oro e la scritta in basso mostrano quanto è arrivato dei modelli (`avanzamento()` in `attori.js`).

Il festeggiato si scarica per primo, da solo: arriva in metà del tempo e la sua foto è già pronta nel dossier; gli altri modelli arrivano mentre si legge. Se alla scelta il mirino non è ancora pronto, si fa **un secondo giro**, che finisce da solo appena lo è (al 29 ricomincia).

Mai bloccati: i numeri continuano ad arrivare; dopo 8 secondi senza colpi il numero giusto rallenta e ha una freccia; Spazio o Invio sparano da soli al numero giusto. I disegni si sostituiscono con PNG da `config.js` (`minigioco.sprite`).

### 1. La busta e il dossier (`docs/js/scene/busta.js`)

Un tavolino tondo di noce visto dall'alto, sotto la lampada, con sopra la busta nera chiusa dalla ceralacca. Un tocco la apre: salta il sigillo, l'aletta si ribalta e la busta si sfila verso il basso, mentre la lettera resta sul tavolino e ci si avvicina per leggerla. La busta è in due strati, uno sotto e uno sopra la lettera, così non si compenetrano mai. Appena la lettera è posata ci cade sopra il ritratto del bersaglio (preso dal modello 3D, oppure `bersaglio.foto` in `config.js`): si scatta mentre si guarda la busta e aspetta solo i modelli che lo riguardano, non quelli pesanti del resto della festa. Poi nome in codice, età, segni particolari e l'ordine, battuti a macchina. Un tocco sul foglio finisce subito la scrittura. Pulsante: "Accetta la missione".

### 2. La scelta (`docs/js/scene/scelta.js`)

"Come lo elimini?" Due carte con una veduta presa dal mondo 3D: **Infiltrato** (alla festa, da cameriere) e **Dal tetto** (col fucile, da lontano).

### 3. La mira (`docs/js/scene/mira.js`)

Lo stesso motore per i due rami:

| | Dal tetto | Da cameriere |
|---|---|---|
| Punto di vista | (2, 13, 52), fermo, campo visivo 4,2° | Parte da (0,6, 1,62, 2,6) e **cammina** per la terrazza, campo visivo 52° |
| Sullo schermo | Lente tonda del cannocchiale, reticolo con le tacche | Prima persona a tutto schermo, vassoio in mano (spritz e un coperchio di metallo con la pistola sotto), mirino piccolo. Con la pistola impugnata: la lente del suo mirino ottico (campo visivo 17°) |

**Da cameriere ci si muove** (chiesto dal festeggiato). Col vassoio in mano la leva fa camminare: avanti e indietro, e a destra e sinistra ci si gira; trascinando sulla veduta ci si guarda intorno. Tavoli, vasi, invitati e bordi della terrazza fermano il passo (`ostacoli` e `recinto` in `mondo.js`). La pistola sta tutta sotto un **coperchio di metallo** (una cupola ovale col pomello): non si vede e non lo attraversa. Il pulsante **Pistola** fa entrare da destra la **mano** guantata del cameriere: prende il pomello, alza il coperchio e lo porta via, poi torna e impugna la pistola, che ha **silenziatore e mirino ottico**. La si vede di profilo per un attimo, poi sale all'occhio e la veduta diventa la sua lente. Il coperchio si toglie una volta sola: dopo, la pistola riposta resta scoperta sul vassoio. Durante il gesto il mirino e i comandi sono sospesi. Con la pistola impugnata non si cammina: la leva sposta la mira. **Riponi** la rimette sul vassoio. Si spara solo guardando nel mirino ottico; a occhio nudo, col bersaglio davanti, è il pulsante Pistola a richiamare l'attenzione.

- Comandi: leva in basso a sinistra (con un po' di inerzia), oppure trascinare sulla veduta, oppure frecce della tastiera.
- Il mirino ondeggia leggermente (respiro). Con "riduci movimento" resta fermo.
- Sotto il mirino compare un'etichetta: "Civile" (gialla) o "Bersaglio" (rossa, e il reticolo diventa rosso). Sulla dama del festeggiato, che gli sta accanto, dice "Civile: la sua dama".
- Il pulsante **Spara** compare solo sul bersaglio e resta ancora 0,3 secondi se il mirino scappa.
- Si parte lontano dal bersaglio. **Dopo 15 secondi** compaiono una freccia verso il bersaglio e il pulsante "Salta". **Dopo 35 secondi** la mano viene guidata piano verso il bersaglio.
- Per il primo piano finale serve un passo libero davanti a chi guarda: se il cameriere si è fermato contro un muro o un tavolo, durante il buio la veduta si gira verso lo spazio aperto.

### 4. Dopo lo sparo (stesso file)

1. Rinculo, lampo, scossa. Lui si china proprio in quel momento; scoppia il palloncino "0" alle sue spalle. Timbro "Mancato".
2. Si rialza, si gira verso chi spara, aggrotta la fronte: "Ti ha visto."
3. Cammina dentro il locale: "Bersaglio perso."
4. Buio di un istante. Ricompare in primissimo piano, a un passo dall'obiettivo, con un ghigno: **"Cercavi me?"**

### 5. Il colpo

Punta una bottiglia di spumante: il tappo parte e arriva dritto nell'obiettivo. Lampo, "BANG", vetro incrinato, buio.

Se in `config.js` c'è `colpo.video`, dopo "Cercavi me?" parte quel video (con il pulsante "Salta"); se non si carica entro 3 secondi torna l'animazione del tappo.

### 6. L'invito (`docs/js/scene/invito.js`)

Timbro "Missione fallita", "Il bersaglio compie 30 anni… e tu sei convocato.", il "30" grande, quando e dove, dress code e RSVP se compilati. Pulsanti: "Apri in Maps", "Aggiungi al calendario" (`evento.ics`), "Rigioca" (torna alla scelta).

### Se il 3D non c'è

Sui telefoni senza WebGL la mira diventa un racconto a schede (`docs/js/scene/senza3d.js`) che porta comunque all'invito.

### Per provare una scena sola

`index.html?scena=minigioco`, `busta`, `scelta`, `tetto`, `cameriere`, `invito`.

## Suoni (**Deciso**, facoltativi)

Generati nel browser: tasti della macchina da scrivere, timbro, aggancio del bersaglio, sparo, palloncino, tappo, vetro che si crepa. Niente musiche. Pulsante per silenziare sempre visibile.

## Condivisione su WhatsApp

- Si manda il link, mai il file `.html`: su iPhone il file allegato non esegue JavaScript.
- Tag Open Graph con URL assoluti e immagine `og.png` 1200×630 sotto i 300 KB.
- `noindex` nella pagina: l'invito non deve finire nei motori di ricerca.

Messaggio suggerito:

> 🕵️ Agente, hai ricevuto una missione.
> Guarda il video, poi apri il dossier: [link]
> Il bersaglio ti aspetta domenica 13 dicembre.

## Criteri di accettazione

- Dal link all'invito in meno di un minuto, per tutti e tre i piani.
- Giocabile con una mano su uno schermo 360×640.
- Nessun errore in console. Nessuna richiesta a domini esterni.
- Peso: senza modelli esterni la pagina pesa circa 1,2 MB su disco (Three.js da solo ne vale 0,7) e meno di 0,5 MB trasferiti con la compressione di GitHub Pages. Con i modelli `.glb` del festeggiato il tetto è 3 MB in più in tutto (vedi `MODELLI.md`).
- Con audio spento e con "riduci movimento" attivo si arriva comunque all'invito.
- "Apri in Maps" e "Aggiungi al calendario" funzionano su iPhone e Android.
