# Lavoro per la sessione Claude sul PC con `C:\AvatarFesta`

Istruzioni per la sessione che lavora sul PC dove ci sono i modelli. Il gioco è in questo repository (`CerPhd/operazione-trenta`, pubblico); il piano completo è in `progetto/AVATAR.md`.

Quando hai finito, o se ti blocchi, scrivi con SendMessage alla sessione "Primo avvio in CLAUDE.md" (l'altro PC). Se non la trovi, scrivi il resoconto all'utente.

## Regole valide per tutti e due i lavori

- Il repository è pubblico. Ci finiscono solo i `.glb` finali: niente foto, niente `.fbx`, niente file grezzi di Mixamo o Meshy.
- Niente personaggi di film, serie o videogiochi (per esempio Pikachu, Dio Brando, Sanji): non si possono ridistribuire.
- Ogni modello ha 8 secondi per caricarsi sul telefono.
- Formato dei `.glb`:
  - 15.000 triangoli al massimo;
  - un solo materiale, con la sola texture del colore in JPEG, 1024 px al massimo (512 per le comparse);
  - normali morbide;
  - metri, Y in alto, davanti verso +Z, origine a terra tra i piedi;
  - niente luci e niente camere;
  - niente Draco, Meshopt o KTX2;
  - ossa e clip con i loro nomi, non fusi.
- Le password (Adobe, Google, GitHub) le scrive l'utente. Niente token in chat.
- Commit solo dei file indicati, mai `git add -A`.

## Lavoro 1: la faccia del festeggiato sul personaggio Jamie

Va presa la **faccia** di `C:\AvatarFesta\1_foto\bersaglio\meshy_v2\meshy_v2.fbx`, generata con Meshy dalle foto del festeggiato, e messa sul personaggio Mixamo **Jamie**, già scaricato in `.fbx` dentro `C:\AvatarFesta` (cerca `Jamie*.fbx`). Di Jamie restano corpo, vestiti, scheletro `mixamorig`, pesi e animazioni.

1. Allinea la testa di Meshy a quella di Jamie: scala, posizione e rotazione. Usa come riferimenti occhi, naso, mento e orecchie.
2. **Strada da preferire:**
   - deforma la testa di Jamie sulla forma di quella di Meshy, con uno Shrinkwrap o un Surface Deform su un gruppo di vertici della testa che sfuma a zero sul collo;
   - cuoci il colore di Meshy sulla texture di Jamie: Bake, tipo Diffuse, solo Color, "Selected to Active", con una maschera sfumata ai bordi del viso;
   - sposta gli occhi, se sono mesh a parte.
3. **Se viene male:** stacca la testa di Meshy al collo, mettila al posto di quella di Jamie e assegnala all'osso `mixamorig:Head`, con una sfumatura su `Neck`.
4. **Fai vedere all'utente un'anteprima della faccia:** decide lui se somiglia.
5. **Animazioni da Mixamo:** FBX Binary, 30 fps, "Without Skin", "In Place" sulla corsa. Il nome del file è il nome della clip. Se in `3_mixamo_animazioni` ce ne sono già, usale.

   | Clip | Cosa fa | Cerca su Mixamo | Durata |
   |---|---|---|---|
   | `fermo` | Attesa in loop: beve e chiacchiera | drinking, talking | 6–8 s |
   | `schiva` | Si china a raccogliere qualcosa | picking up, stand to crouch | 1–1,5 s |
   | `rialzati` | Si rialza | crouch to stand | 1–1,5 s |
   | `sfotto` | Gesto beffardo verso chi guarda | taunt, salute, waving | 1,5–2 s |
   | `cammina` | Corsetta in loop | jogging, running | In Place |
   | `sfida` | In piedi, aria di sfida | idle | 3 s, loop |
   | `scuoti` | Agita una bottiglia con la destra | shake; se non c'è, per script: tre oscillazioni dell'avambraccio | 1,5 s |
   | `punta` | Braccio destro teso in avanti, tiene la posa | pointing, pistol aim | 1 s |

   Gli oggetti in mano li aggancia il gioco: non modellarli.
6. Decima, una texture, export `.glb` sotto 1,5 MB.
7. Pubblicazione su `main`:
   - copia il file in `docs/modelli/bersaglio.glb`;
   - in `docs/js/modelli.js` sostituisci la riga `bersaglio: null,` con `bersaglio: { file: "bersaglio.glb", altezza: 1.8 },` (una riga, virgolette doppie, virgola in fondo; l'altezza vera, se l'utente la dice);
   - aggiungi una riga in `docs/modelli/CREDITI.md`: Jamie da Mixamo, viso da Meshy dalle foto del festeggiato;
   - commit di questi tre file e push.

## Lavoro 2: tutti gli altri modelli in `.glb` leggeri, da vedere prima e dopo il cel shading

1. Fai l'elenco dei modelli in `C:\AvatarFesta`: personaggi Mixamo, Quaternius in `npc\`, `output\`, e altri `.fbx`, `.glb`, `.gltf` o `.obj`. Per ognuno: provenienza e licenza. Salta la faccia del bersaglio (è il lavoro 1) e i personaggi protetti.
2. Converti ognuno in `.glb` con le regole qui sopra. Nomi in minuscolo, senza spazi né accenti.
3. **Non toccare `main` e non metterli nel gioco.** Ramo nuovo `modelli-in-prova`, cartella `prova/` alla radice del repository (fuori da `docs/`). Aggiungi `prova/ELENCO.md`: nome, provenienza, licenza, triangoli, peso, ossa sì/no e nomi delle clip.
4. Push del ramo.

Il prima e dopo con il cel shading del gioco e l'ingresso nel gioco li fa la sessione "Primo avvio in CLAUDE.md", dopo che l'utente li ha visti.
