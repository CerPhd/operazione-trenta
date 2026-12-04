# Avatar Mixamo per Operazione Trenta

Revisione del piano "AvatarFesta" (foto del viso, poi un `.glb` con faccia, scheletro e animazioni) per il gioco. Il piano originale era pensato per una festa a sé, che si muove da sola. Qui i personaggi recitano un copione di un minuto, dentro una pagina che si apre dal telefono con un link WhatsApp.

Ultimo aggiornamento: 2026-12-04

## Decisioni prese

| Tema | Scelta |
|---|---|
| Facce vere | Solo il festeggiato (bersaglio) e la dama. La dama deve essere d'accordo: il suo `.glb` finisce su un sito e un repository pubblici e resta nella storia di git. |
| Stile | Toni piatti con il contorno d'inchiostro, come il resto della scena. La texture del viso va ripulita dalle ombre della foto. |
| Bersaglio contro il giocatore | Il finale di oggi, più uno sfottò prima di scappare e la bottiglia agitata prima di stappare. |
| Invitati allo sparo | Gala impassibile: un sobbalzo, poi riprendono a chiacchierare e brindare. |
| Dama | Complice: nel primo piano finale è accanto a lui e ride mentre lui stappa. |
| Cast | I cinque invitati di oggi più quattro comparse che chiacchierano in coppia. |
| Download Mixamo | Li fa Claude nel browser, con i clic normali del sito, dopo che hai fatto tu l'accesso. Niente script che legge la sessione o usa le chiamate interne. |

## Cosa cambia rispetto al piano generato

| Piano generato | Qui | Perché |
|---|---|---|
| 10–40 MB per avatar | 0,6–1,5 MB per personaggio, circa 8 MB per tutto il cast | Ogni modello ha 8 secondi per arrivare sul telefono, poi il gioco usa la versione disegnata |
| Clip `Idle`, `Chiacchiera`, `Beve`, `Balla`... | Clip con i nomi delle azioni del gioco (`fermo`, `schiva`, `rialzati`...) | Il gioco le riconosce da solo, senza scrivere `clip` in `modelli.js` |
| Ballo, sasso-carta-forbici, applausi, ubriaco, seduti | Tolti | Nel copione non ci sono; ogni secondo di clip pesa circa 30 KB |
| Bicchiere modellato in Blender | Tolto | Gli oggetti in mano li mette il gioco: spritz, calice, bottiglia, pinze, telefono, giornale |
| — | Coppola agganciata all'osso della testa | È il segno di riconoscimento del bersaglio |
| Morph `Bocca_Aperta`, `Occhi_Chiusi` | `sorriso`, `sorpreso`, `aggrottato`, `ghigno`, `beato`, `occhiolino`, una foto per espressione | Sono le espressioni che il copione chiede |
| Bocca mossa mentre parla | Tolta | Il gioco non ha voci e i personaggi si vedono da lontano |
| NPC su Quaternius, scheletro diverso | Tutti su personaggi Mixamo | Uno scheletro solo, un solo giro di download, una sola pipeline |
| Pagina `festa\` con macchina a stati | Tolta | La festa è la scena del gioco; la regia è il copione in `docs/js/scene/mira.js` |
| `mixamo_fetch.js` (token di sessione, chiamate interne) | Clic normali nel browser | Adobe non prevede le chiamate interne e l'account rischia il blocco |
| Texture 2048 px, materiali multipli | 1024 px per bersaglio e dama, 512 per gli altri, un materiale | Peso e chiamate di disegno sul telefono |

## Il copione

Il gioco dura meno di un minuto. Ogni personaggio ha poche azioni, e ognuna ha un momento preciso.

**A. Attesa (mentre miri, da 10 a 40 secondi, in loop).** Ognuno fa la sua cosa: il bersaglio parla con la dama e beve lo spritz, la dama ride e beve dal calice, il cuoco gira la carne, la signora e il calvo chiacchierano, il ragazzo scrive al telefono, l'uomo col borsalino legge il giornale sul balcone, le comparse parlano in coppia.

**B. Lo sparo (0–1,5 s).** Il bersaglio si china proprio in quel momento a raccogliere qualcosa da terra: "Si è chinato proprio adesso." Il palloncino "0" scoppia. Gli invitati fanno appena un sobbalzo (chi si gira, chi alza le spalle) e tornano a chiacchierare. La dama non fa una piega: sorride e beve. Solo l'uomo col borsalino abbassa il giornale, guarda verso di te e lo rialza.

**C. Ti ha visto (1,5–4,5 s).** Il bersaglio si rialza accigliato e si gira verso di te. Ti fa uno sfottò (un saluto beffardo, con l'occhiolino), poi scappa di corsa verso la porta.

**D. Primo piano (finale).** Ricompare a un passo dall'obiettivo, con il faro addosso e lo spumante in mano. Accanto a lui c'è la dama. Lui ti guarda con aria di sfida, agita la bottiglia, la punta verso di te e il tappo ti arriva dritto nell'obiettivo, mentre lei ride. Botto, nero, invito.

## Animazioni per personaggio

Le ricerche sono le parole da cercare su Mixamo. Il nome esatto si sceglie guardando le anteprime. Impostazioni comuni: FBX Binary, 30 fotogrammi al secondo, *Without Skin* (il personaggio base si scarica una volta *With Skin*). *In Place* va spuntato sulla corsa: a spostare il personaggio ci pensa il gioco.

### Bersaglio (faccia vera, coppola, gilet, spritz)

| Clip nel `.glb` | Momento | Ricerca Mixamo | Durata | Note |
|---|---|---|---|---|
| `fermo` | A, in loop | drinking, talking | 6–8 s | Beve e gesticola. Se nella clip beve con la destra, nel gioco lo spritz passa alla destra |
| `schiva` | B | picking up (in alternativa: stand to crouch) | 1–1,5 s | Si china a raccogliere qualcosa |
| `rialzati` | C | crouch to stand | 1–1,5 s | Finisce girato verso di te (la rotazione la fa il gioco) |
| `sfotto` | C, nuova | taunt, salute, waving | 1,5–2 s | Gesto beffardo verso l'obiettivo, con il morph `occhiolino` |
| `cammina` | C | jogging, running | loop di circa 0,7 s | *In Place*. Corre a 3 m/s |
| `sfida` | D, nuova | idle (in piedi, petto in fuori) | 3 s, loop | Bottiglia nella destra, morph `ghigno` |
| `scuoti` | D, nuova | shake | 1,5 s | Agita lo spumante. Se su Mixamo non c'è niente di adatto, si crea per script in Blender: tre oscillazioni dell'avambraccio destro |
| `punta` | D | pointing, pistol aim | 1 s | Braccio destro teso verso l'obiettivo, tiene la posa finale |

Totale circa 18 secondi di clip, circa 550 KB.

### Dama (faccia vera, abito lungo, calice)

| Clip nel `.glb` | Momento | Ricerca Mixamo | Durata | Note |
|---|---|---|---|---|
| `fermo` | A, in loop | talking, laughing (personaggio femminile) | 6–8 s | Ascolta, ride, beve dal calice |
| `spavento` | B | head nod, agreeing | 1–1,5 s | Non si spaventa: un cenno complice, morph `sorriso` |
| `ride` | D, nuova | laughing | 2–3 s, loop | Accanto a lui nel primo piano |

Non cammina: l'abito lungo può restare rigido.

### Invitati (senza facce vere)

Ognuno ha la sua attesa e la sua reazione: il gioco chiama `spavento` per tutti, ma ogni file ha la sua.

| Personaggio | `fermo` (attesa) | `spavento` (sobbalzo da gala) |
|---|---|---|
| Cuoco, alla griglia con le pinze | cooking (in alternativa: idle con il braccio destro che lavora) | look around: alza lo sguardo e torna alla carne |
| Signora in verde, calice | talking (femminile) | shrug |
| Calvo in smoking, chiacchiera con la signora | talking, arguing (gesticola) | look over shoulder |
| Ragazzo col telefono | texting | look around: alza gli occhi dal telefono un istante |
| Uomo col borsalino sul balcone, giornale | reading (in alternativa: idle con le braccia avanti) | look: abbassa il giornale, ti guarda, lo rialza |

`fermo` di 6–8 s, `spavento` di 1–2 s. Circa 300 KB di clip a testa.

### Comparse (quattro, senza facce vere)

Due coppie che chiacchierano. Bastano due file, usati due volte ciascuno con colori diversi o partenze sfasate.

| File | `fermo` | `spavento` |
|---|---|---|
| `comparsa-a.glb` (uomo) | talking | shrug |
| `comparsa-b.glb` (donna) | listening, laughing | look around |

### Conto dei download

| | Personaggi base (*With Skin*) | Animazioni (*Without Skin*) |
|---|---|---|
| Bersaglio | 1 | 8 |
| Dama | 1 | 3 |
| Invitati | 5 | 10 |
| Comparse | 2 | 4 |
| Totale | 9 | 25 |

Si scaricano in `3_mixamo_animazioni\<ruolo>\<clip>.fbx` (per esempio `bersaglio\schiva.fbx`) e i personaggi base in `2_mixamo_personaggio\<ruolo>.fbx`. Il nome del file diventa il nome della clip.

## Espressioni e foto (bersaglio e dama)

Il gioco usa queste espressioni: `sorriso` nell'attesa, `sorpreso` allo sparo, `aggrottato` quando si rialza, `ghigno` nel primo piano, `beato` per gli occhi chiusi. Lo sfottò aggiunge `occhiolino`.

Foto da scattare, con luce uniforme e senza occhiali:

1. Viso neutro: frontale, tre quarti destro, tre quarti sinistro (profilo facoltativo). Servono per forma e texture, come nel piano generato.
2. Una foto frontale per ogni espressione: sorriso, sorpreso a bocca aperta, accigliato, ghigno (mezzo sorriso storto), occhiolino, occhi chiusi.

Ogni espressione diventa un morph target: la stessa deformazione morbida (RBF) del piano generato, ma dai punti del viso neutro ai punti della foto con l'espressione. Cambia solo la forma; la texture resta quella del viso neutro.

Per la dama bastano neutro, sorriso, risata a bocca aperta e occhi chiusi.

La bocca aperta (`sorpreso`, la risata) mostra l'interno: si sceglie un personaggio Mixamo che abbia denti e interno della bocca. Se non li ha, quelle espressioni si fanno a bocca chiusa.

## Specifiche dei `.glb`

| Voce | Valore |
|---|---|
| Formato | `.glb` con le texture dentro, JPEG. Niente Draco, Meshopt o KTX2: il gioco non li legge |
| Triangoli | Al massimo 15 000 (decimazione in Blender prima dell'export) |
| Materiali | Uno, due al massimo: tutto cotto in un'unica texture |
| Texture | 1024 px per bersaglio e dama, con il viso grande nella mappa UV; 512 px per gli altri. Colori piatti, senza ombre dipinte |
| Clip | Solo quelle del copione, con i nomi della tabella |
| Morph | Con i nomi del gioco: `sorriso`, `sorpreso`, `aggrottato`, `ghigno`, `beato`, `occhiolino` |
| Scheletro | `mixamorig`: testa e mani il gioco le trova da solo |
| Coppola | Mesh rigida, figlia dell'osso della testa |
| Oggetti in mano | Non nel file: li mette il gioco |
| Normali | Morbide, altrimenti il contorno d'inchiostro si apre |
| Assi e misure | Metri, Y in alto, davanti verso +Z, origine a terra tra i piedi |
| Peso | Bersaglio fino a 1,5 MB, dama fino a 1,2 MB, invitati fino a 800 KB, comparse fino a 600 KB |

## Pipeline

1. **Mixamo.** Fai tu l'accesso nel browser (la password non la scrivo io). Poi scelgo i personaggi base guardando le anteprime e scarico le animazioni della tabella. Criteri per i personaggi: corporatura vicina alla persona, abiti ricolorabili nella tavolozza del gioco, per bersaglio e dama un viso neutro e la bocca con l'interno.
2. **Volto** (`01_volto.py`, solo bersaglio e dama). Come nel piano generato, più due cose: i punti di ogni foto con l'espressione, e la texture "piatta" (si toglie l'ombreggiatura della foto, perché le ombre le mette il gioco).
3. **Blender** (`02_avatar_blender.py`). Testa deformata e texture del viso come nel piano generato, poi:
   - un morph target per ogni espressione;
   - la coppola sull'osso della testa e il gilet dipinto sulla texture del busto (solo il bersaglio);
   - i colori portati alla tavolozza del gioco (`progetto/STILE.md`);
   - decimazione a 15 000 triangoli e una texture unica;
   - le clip importate dalla cartella del ruolo, ciascuna col nome del suo file;
   - export `.glb`.

   Gli invitati e le comparse passano dallo stesso script senza il passo del volto.
4. **Provino** (`http://localhost:8765/strumenti/provino.html`). Si trascina il `.glb`: dice peso, ossa, clip abbinate e morph. "Usa nel gioco" lo copia in `docs/modelli/` e scrive la voce in `docs/js/modelli.js`.
5. **Prova** su un iPhone e un Android, aprendo il link da WhatsApp.

## Modifiche al gioco

Vanno fatte perché il copione nuovo funzioni. Si possono fare prima che i modelli siano pronti: senza modelli si vedono i personaggi disegnati, con movimenti semplici.

- `docs/js/attori.js`: azioni nuove `sfotto`, `scuoti`, `sfida`, `ride` e il morph `occhiolino`, con un movimento semplice di ripiego per i personaggi disegnati.
- `docs/js/scene/mira.js`: dopo lo sparo, `rialzati`, poi `sfotto`, poi la corsa. Nel primo piano `sfida`, poi `scuoti`, poi `punta`. La dama accanto a lui nel primo piano con `ride`. Allo sparo gli invitati fanno `spavento` e tornano subito a `fermo`. La battuta "Si è chinato proprio adesso." resta.
- `docs/js/mondo.js`: le quattro comparse, con posizioni sulla terrazza o sul ballatoio dell'edificio, e le loro etichette nel mirino.
- `docs/js/modelli.js`: le voci delle comparse.
- Partenze sfasate delle clip, perché chi usa lo stesso file non si muova in sincronia.
- `progetto/MODELLI.md`: la tabella delle azioni con quelle nuove.

## Tappe

| # | Tappa | Fatto quando... |
|---|---|---|
| M1 | Download Mixamo | 9 personaggi base e 25 animazioni nelle cartelle, con i nomi giusti |
| M2 | Avatar senza faccia | Tutti i `.glb` con le clip, dentro i pesi, visti nel provino e nel gioco |
| M3 | Copione nuovo nel gioco | Sfottò, bottiglia agitata, dama complice, gala impassibile e comparse, anche con i personaggi disegnati |
| M4 | Volto del bersaglio | Foto con le espressioni, `.glb` con la faccia, riconoscibile nel primo piano |
| M5 | Volto della dama | Come M4, dopo il suo consenso |
| M6 | Prova e pubblicazione | Gioco completo su iPhone e Android aperto da WhatsApp; push su `main` |

M2 e M3 vanno insieme: si vede subito se le clip funzionano nel copione, prima della parte delicata (le facce).

## Rischi

| Tema | Cosa aspettarsi | Rimedio |
|---|---|---|
| Peso | Con 11 personaggi il totale arriva a circa 8 MB: su rete lenta qualcuno può sforare gli 8 secondi | Rispettare i pesi della tabella; prima le comparse a 512 px, poi si alleggerisce il resto |
| Facce in toni piatti | La somiglianza viene dalla forma più che dalla texture | Texture del viso pulita, morph curati, primo piano a 1,2 m |
| Bocca aperta | Senza interno della bocca si vede un buco | Personaggio base con i denti, oppure espressioni a bocca chiusa |
| Clip con la mano sbagliata | Lo spritz o la bottiglia nella mano che non si muove | Scegliere la clip guardando l'anteprima; il gioco può cambiare mano |
| Mixamo | Animazioni e personaggi si usano gratis nei progetti, ma i file `.fbx` non si ridistribuiscono | Nel repository solo i `.glb`, con i crediti in `docs/modelli/CREDITI.md` |
| Privacy | Le facce vere sono pubbliche come il resto del sito | Solo bersaglio e dama, la dama d'accordo; le foto restano sul computer |
| `signora.glb` e `calvo.glb` | Sono personaggi di altri (Detective Pikachu, Dio Brando) e pesano 84 MB con `calvo2.glb` | Quando i nuovi sono pronti, si tolgono (decidi tu) |
