# Da fare

## Già pronto

- [x] Struttura del progetto e istruzioni per Claude Code (`CLAUDE.md`)
- [x] Specifica del gioco e guida di stile (`progetto/`)
- [x] Skill installate in `.claude/skills/`
- [x] GSAP e caratteri in `docs/vendor/` e `docs/fonts/`
- [x] Colori e caratteri in `docs/css/style.css`
- [x] Dati dell'evento in `docs/js/config.js` e file calendario `docs/evento.ics`
- [x] Pagina segnaposto in `docs/index.html`

## Fatto

- [x] **Gioco completo:** busta e dossier, scelta, mira dal tetto e da cameriere, sequenza dopo lo sparo, colpo finale, invito con Maps, calendario e "Rigioca".
- [x] **Da cameriere ci si muove** per la terrazza e si impugna la pistola col mirino ottico (chiesto dal festeggiato).
- [x] **Grafica 3D con cel shading** (Three.js): generatore di personaggi, terrazza del locale, sette personaggi, palloncini.
- [x] **Di sera** (chiesto dal festeggiato): tavolozza blu notte, avorio e ottone, carattere Gloock, busta nera con la ceralacca; nella scena luci vere, luminarie, candele, cielo stellato, e la regia delle luci sullo sparo e sul primo piano. Vedi `progetto/STILE.md`.
- [x] **La dama** del festeggiato al suo fianco (`dama` in `config.js` e in `modelli.js`). Tolti la nonna e il cameriere figurante.
- [x] **Animazioni custom nel provino:** si trascinano insieme il personaggio e i file delle animazioni (`.glb` o `.fbx`, anche da Mixamo) e la pagina scrive un `.glb` unico. Vedi "Personaggio con animazione custom" in `progetto/MODELLI.md`.
- [x] **Suoni** generati con Web Audio e pulsante per silenziarli.
- [x] **Voci sostituibili** con modelli `.glb` (`docs/js/modelli.js`, `progetto/MODELLI.md`) e pagina che esporta la scena di riferimento (`strumenti/esporta.html`).
- [x] **Coperchio di metallo e mano** del cameriere: la pistola sta sotto il coperchio senza attraversarlo, la mano lo toglie e la impugna (chiesto dal festeggiato).
- [x] **Provino dei modelli** (`strumenti/provino.html` con `strumenti/servi.py`): si carica un `.glb`, lo si vede come nel gioco, la pagina dice cosa ha riconosciuto e un pulsante lo mette nel gioco.
- [x] **Pubblicato** su GitHub Pages: `https://cerphd.github.io/operazione-trenta/` (repository `CerPhd/operazione-trenta`).
- [x] **Anteprima WhatsApp:** `docs/og.jpg` 1200×630 e tag Open Graph. L'immagine si rifà con `strumenti/anteprima.html` (pulsante "Salva in docs/og.jpg").
- [x] **Prove in formato telefono** (375×812) di tutti e due i rami fino all'invito, senza errori in console.
- [x] **iPhone senza memoria** (6 dicembre, dal video di un invitato): durante il minigioco Safari chiudeva la pagina e poi scriveva "Si è verificato ripetutamente un errore". Le texture dei modelli decodificate superavano 1,1 GB: solo il festeggiato ne aveva una 8192×8192 da 256 MB. Il telefono ora scarica le copie leggere di `docs/modelli/telefono/` (texture a 2048 per festeggiato e dama, a 1024 per gli altri: 120 MB in tutto, 43 MB da scaricare invece di 138). Il computer usa ancora gli originali. Vedi "Sul telefono: le copie leggere" in `progetto/MODELLI.md`.
- [x] **Scatti nel minigioco** (6 dicembre): mentre si giocava il gioco scattava le foto 3D (ritratto del dossier e vedute della scelta), e sul telefono si fermava per uno o due secondi. Ora le foto si scattano a busta chiusa, finito il minigioco. Texture e shader vanno alla scheda grafica un pezzo per volta, e le foto che non servono più (secondo giro del minigioco) si saltano. Misurato a velocità da telefono: nessun compito lungo durante il minigioco.

## Da fare

1. [ ] **Rifinitura** di personaggi, scena e tempi sul parere del festeggiato (il gioco intero viene prima, le rifiniture dopo).
2. [ ] **Modelli migliori** per personaggi e arredi, se il festeggiato li prepara: vedi `progetto/MODELLI.md` e `progetto/RICERCA-MODELLI.md`.
   - Idee della ricerca non ancora fatte: animazioni condivise fra più personaggi (`clipDa`); azione `attesa` distinta da `fermo`.
3. [ ] **Prove su telefoni veri**, un iPhone e un Android, dentro WhatsApp: il gioco e l'anteprima del link in una chat di prova.
4. [ ] **Video del colpo** (`colpo.video` in `config.js`), se il festeggiato lo vuole nel sito.

## Domande aperte per il festeggiato

- [ ] Nome in codice: va bene "COPPOLA"?
- [ ] Colori di pelle, capelli e barba per il suo personaggio
- [ ] Colori di pelle, capelli, acconciatura e abito della dama (`dama.aspetto` in `config.js`)
- [ ] Ritratto nel dossier: illustrazione o foto vera?
- [ ] Il locale è confermato? (Beef Minimal, Fiano Romano)
- [ ] RSVP: a chi confermare ed entro quando
- [ ] Dress code, se c'è
- [ ] Ora di fine per il calendario (ora è 16:00, ipotesi)
- [ ] Il colpo finale con il tappo di spumante va bene, o preferisce un'altra idea originale?

## Fuori dal repository

- [ ] Video con il face swap: lo prepara il festeggiato. Può mandarlo su WhatsApp insieme al link oppure metterlo nel sito come colpo finale (`colpo.video`): la pagina è pubblica, decide lui.
