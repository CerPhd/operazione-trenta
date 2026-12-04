# Animazioni da Meshy per il festeggiato e la dama

Quali animazioni prendere da Meshy per i due personaggi con la faccia vera, e come chiamarle. Il gioco riconosce le clip dal nome: se il file si chiama come l'azione (`fermo.fbx`, `schiva.fbx`...), non serve altro.

## Prima di tutto

- **Esporta il personaggio riggato con la texture dei colori.** In formato `.glb`, oppure `.fbx` con la texture "Base Color" incorporata. La dama di prima aveva solo la texture dei rilievi (normal map), e i colori li ho dovuti dipingere a mano.
- **Lo scheletro di Meshy usa i nomi di Mixamo** (`mixamorigHips`, `mixamorigHead`...). Quindi alle mesh di Meshy si possono dare anche le animazioni Mixamo che hai già scaricato. Le ho già usate così per la dama, e per ogni azione qui sotto c'è la sua. Da Meshy prendi solo quelle che ti piacciono di più.
- **Sul posto:** il personaggio non deve spostarsi da solo, perché lo muove il gioco. Se un'animazione di Meshy avanza (corsa, camminata), va bene lo stesso: la blocco io quando la converto.
- **Durata:** le attese in loop 4–8 secondi, i gesti 1–2 secondi. Ogni secondo di animazione pesa circa 30 KB.

## Il festeggiato (bersaglio)

In ordine di copione: attesa, lo sparo, ti vede, scappa, ricompare davanti a te con lo spumante.

| File da salvare | Quando | Cosa cercare su Meshy | Durata | Già pronta da Mixamo |
|---|---|---|---|---|
| `fermo` | Attesa, in loop: chiacchiera con la dama e beve | idle, talking, drinking | 4–8 s, loop | `fermo_parla`, `fermo_beve` |
| `schiva` | Lo sparo: si china proprio in quel momento | crouch, pick up, duck | 1–1,5 s | `schiva` |
| `rialzati` | Si rialza, accigliato | stand up, crouch to stand | 1–1,5 s | `rialzati` |
| `sfotto` | Ti ha visto: gesto beffardo verso di te | taunt, wave, salute | 1,5–2 s | `sfotto`, `sfotto_alt` |
| `cammina` | Scappa verso la porta | running, jog (la corsa di Meshy va bene) | loop | `cammina` |
| `sfida` | Primo piano: davanti a te, aria di sfida | idle (fiero, petto in fuori) | 2–3 s, loop | `sfida` |
| `scuoti` | Agita lo spumante | shake, cheer | 1–1,5 s | `scuoti` |
| `punta` | Punta la bottiglia verso di te: parte il tappo | point, aim | 1 s, tiene la posa finale | `punta`, `punta_sinistra` |

Lo spritz e la bottiglia li mette il gioco nella mano: nelle animazioni la mano deve essere chiusa come per reggere un bicchiere. Lo spritz sta nella sinistra, la bottiglia nella destra.

## La dama

Le serve meno: non scappa e non cammina.

| File da salvare | Quando | Cosa cercare su Meshy | Durata | Già pronta da Mixamo |
|---|---|---|---|---|
| `fermo` | Attesa, in loop: accanto a lui, ride e beve | idle, talking, laughing | 4–8 s, loop | `fermo` |
| `spavento` | Lo sparo: non fa una piega, solo un cenno d'intesa | nod, agree, shrug | 1–1,5 s | `spavento` |
| `ride` | Primo piano accanto a lui, mentre stappa | laughing, cheer, clap | 2–3 s, loop | `ride` |

Il flûte lo tiene nella destra.

## Come mandarmeli

Uno zip per personaggio, per esempio su SwissTransfer come l'altra volta:

```
bersaglio/
  personaggio.glb        il modello riggato con la texture dei colori
  animazioni/
    fermo.fbx            un file per animazione, col nome della tabella
    schiva.fbx
    ...
dama/
  personaggio.glb
  animazioni/
    fermo.fbx
    spavento.fbx
    ride.fbx
```

Le animazioni che non scarichi da Meshy le prendo da quelle Mixamo che ho già. Al resto penso io: alleggerimento, nomi, clip unite nello stesso `.glb` e voce in `docs/js/modelli.js`.
