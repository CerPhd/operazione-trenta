# Specifica del gioco

Ogni voce è marcata **Deciso** (lo ha chiesto il festeggiato) o **Proposta** (idea da confermare o cambiare liberamente).

## In breve

- **Deciso.** Pagina web aperta da un link su WhatsApp, pensata per il telefono in verticale. Meno di un minuto.
- **Deciso.** Finto 2D con look cel-shaded marcato. Comandi punta e clicca.
- **Deciso.** L'invitato sceglie come eliminare il festeggiato e guarda una miniscena. L'unica parte giocabile è il fucile con il mirino ottico.
- **Deciso.** Il bersaglio è il festeggiato con la coppola. Vede il giocatore, schiva, esce dall'inquadratura, rientra e parte il colpo finale. Poi l'invito.
- **Deciso.** Personaggi curati per il festeggiato e per i figuranti, disegnati in codice, senza strumenti esterni.

Il documento di partenza prevedeva due rami (cameriere, tetto col fucile). Questo flusso lo sostituisce.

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

```
1 Trasmissione → 2 Busta e dossier → 3 Scegli il piano → 4 Miniscena (fallisce)
→ 5 Mirino (giocabile) → 6 Colpo finale → 7 Invito → Rigioca (torna al 3)
```

### 1. Trasmissione in arrivo (**Deciso**)

Testo che si scrive da solo, come a macchina. Un pulsante: "Apri la busta". Il primo tocco sblocca l'audio.

Testo proposto: "Trasmissione in arrivo. Agente, abbiamo un incarico per te. Leggi e distruggi."

### 2. Busta e dossier (**Deciso**)

La busta si apre in 3D (prospettiva CSS) e ne esce il foglio del dossier:

- ritratto del bersaglio fermato con una graffetta (illustrazione; una foto vera solo se `CONFIG.bersaglio.foto` è compilato)
- nome in codice
- "Età: 29 anni e 364 giorni"
- ordine: "Non deve arrivare a 30."
- timbri

Pulsante: "Accetta la missione".

### 3. Scegli il piano (**Deciso** il meccanismo, **Proposta** l'elenco)

Titolo: "Come lo elimini?". Carte che si inclinano al tocco. Tre piani proposti:

| Piano | Miniscena | Come finisce |
|---|---|---|
| Veleno nello spritz | Una mano guantata versa una fiala nel bicchiere. Il bersaglio brinda, assaggia, e svuota il resto nel vaso del ficus | Il ficus appassisce. "Il ficus non arriverà a 30. Lui sì." |
| Bomba nella torta | Torta con candeline di dinamite, la miccia brucia. Il bersaglio si china e soffia | Miccia spenta. "L'ha spenta in un soffio. Ha pure espresso un desiderio." |
| Travestito da cameriere | Visuale in prima persona con il vassoio. Il bersaglio ti guarda, ti riconosce, lascia una moneta sul vassoio | "Riconosciuto in tre secondi. Con la mancia." Lui: "E portami uno spritz." |

### 4. Miniscena (**Deciso**)

Non interattiva, 6–9 secondi, stile fumetto animato: una scena sola con due o tre battute, movimenti di camera e didascalia a macchina. Un tocco la salta. Alla fine un timbro "Piano B" e la riga "Resta solo il fucile."

### 5. Mirino (**Deciso**)

L'unica parte giocabile.

- Schermo nero con la lente rotonda al centro. Dentro, una scena più grande della lente: il locale visto da lontano, con i figuranti.
- Joystick in basso a sinistra, sotto il pollice. Muove il mirino con un po' di inerzia e una lieve oscillazione, come il respiro. Su computer valgono anche le frecce e il trascinamento.
- Quando il reticolo è sul bersaglio diventa rosso e compare il pulsante "Spara" in basso a destra. Fuori dal bersaglio il pulsante non c'è.
- **Proposta.** Sui figuranti il reticolo mostra "Civile"; alcuni portano altri cappelli (cuoco, cappello di paglia, berretto con visiera, borsalino) per rendere la ricerca un piccolo gioco.
- Il mirino parte lontano dal bersaglio. Dopo 15 secondi senza aggancio compare una freccia sul bordo della lente che indica la direzione.

Sequenza dopo "Spara" (**Deciso** l'ordine dei fatti, **Proposta** i dettagli):

1. Rinculo. Il bersaglio si abbassa di scatto: il colpo passa sopra e fa scoppiare il palloncino "0" dietro di lui.
2. Si rialza, gira la testa verso la lente, sopracciglia aggrottate.
3. Esce dall'inquadratura camminando. La lente resta vuota per un secondo. Scritta: "Bersaglio perso."
4. Rientra: sale dal basso della lente in primissimo piano, perché adesso è davanti a te. Fumetto: "Cercavi me?"

### 6. Colpo finale (**Deciso** che spara lui per primo, **Proposta** la forma)

Animazione originale. Il bersaglio punta una bottiglia di spumante verso la lente e fa saltare il tappo: il tappo arriva in faccia alla camera, lampo bianco, scritta "BANG", lo schermo trema, il vetro si crepa, nero.

Non usare la sequenza della canna di pistola di 007 né nulla che la ricordi. Vedi i vincoli in `CLAUDE.md`.

### 7. Invito (**Deciso**)

- Timbro "Missione fallita".
- "Il bersaglio compie 30 anni… e tu sei convocato."
- Un grande "30" in rilievo.
- Data, ora, luogo. RSVP e dress code se compilati.
- Pulsanti: "Apri in Maps", "Aggiungi al calendario", "Rigioca".

"Aggiungi al calendario" apre `evento.ics`, un file statico: è il modo che funziona meglio nel browser interno di WhatsApp. "Rigioca" torna alla scelta del piano.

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
- Peso totale della pagina sotto 1 MB.
- Con audio spento e con "riduci movimento" attivo si arriva comunque all'invito.
- "Apri in Maps" e "Aggiungi al calendario" funzionano su iPhone e Android.
