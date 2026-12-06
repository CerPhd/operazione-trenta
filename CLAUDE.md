# Operazione Trenta

Invito interattivo per un 30° compleanno a tema spia. È una pagina web che gli invitati aprono dal telefono con un link mandato su WhatsApp: fanno il sicario, la missione fallisce e alla fine compare l'invito. Dura meno di un minuto.

**Stato:** il gioco è completo, giocabile dall'inizio all'invito e pubblicato su `https://cerphd.github.io/operazione-trenta/` (repository `CerPhd/operazione-trenta`). Ora si rifinisce. Cosa resta è in `progetto/DA-FARE.md`.

## Leggi prima di scrivere codice

- `progetto/SPEC.md`: flusso, schermate, comportamento. Separa ciò che è deciso da ciò che è solo proposto.
- `progetto/STILE.md`: palette, caratteri, regole per disegnare personaggi e scene.
- `progetto/DA-FARE.md`: cosa è fatto, cosa resta e domande aperte per il festeggiato.
- `progetto/MODELLI.md`: come sostituire personaggi e asset con modelli `.glb`, e i vincoli di animazione.

## Regole del progetto

- Il sito è la cartella `docs/` e nient'altro. GitHub Pages pubblica `main:/docs`.
- Niente build, niente framework, niente motore di gioco: HTML, CSS e moduli JavaScript. Librerie, tutte in `docs/vendor/`: GSAP (variabile globale `gsap`) e Three.js r170 (modulo ES).
- 3D vero con cel shading: toni netti e contorno d'inchiostro (`docs/js/tre.js`). L'ha chiesto il festeggiato; il finto 2D in SVG è stato scartato.
- Flusso: minigioco d'attesa in pixel art (mentre si scaricano i modelli) → busta → scelta (infiltrato da cameriere, oppure dal tetto col fucile) → mira → colpo → invito. La mira si prende in tutti e due i rami. Da cameriere si cammina per la terrazza e si impugna la pistola col mirino ottico; dal tetto si guarda nel cannocchiale del fucile.
- Prima il telefono: verticale, comandi col pollice, altezza `100dvh`, aree di tocco di almeno 44 px. Deve funzionare nel browser interno di WhatsApp su iPhone e Android.
- I dati dell'evento stanno solo in `docs/js/config.js`. Se cambi data, ora o luogo, aggiorna anche `docs/evento.ics`.
- Personaggi e scenografie si disegnano in codice con un generatore parametrico (`docs/js/pupazzo.js`, `docs/js/mondo.js`). Ogni pezzo è sostituibile con un modello `.glb` del festeggiato tramite `docs/js/modelli.js`.
- Il telefono scarica le copie leggere di `docs/modelli/telefono/` (stessi file, texture più piccole); il computer gli originali. Con gli originali le texture decodificate superavano 1,1 GB e Safari su iPhone chiudeva la pagina. Chi cambia un `.glb` rifà la sua copia con `python strumenti/alleggerisci.py` (il provino lo fa da solo).
- Le scene parlano con i personaggi solo attraverso l'attore (`docs/js/attori.js`: `fai("schiva")`, `cammina()`, `espressione()`...). Non pilotare giunti o ossa direttamente dalle scene, altrimenti i modelli esterni smettono di funzionare.
- Non usare la proprietà CSS `translate` sugli elementi animati da GSAP: GSAP la azzera.
- Suoni generati con Web Audio, attivi solo dopo il primo tocco, con un pulsante per silenziarli.
- Con `prefers-reduced-motion` niente tremolio e niente lampi a tutto schermo.
- Nessuno deve restare bloccato prima dell'invito: ogni schermata ha un'uscita e il mirino dà un aiuto dopo 15 secondi.
- Percorsi relativi ovunque, perché il sito vive sotto `/operazione-trenta/`. Solo i tag Open Graph vogliono URL assoluti.

## Vincoli sui contenuti

- Tema spia originale. Non riprodurre la sequenza della canna di pistola dei film di 007, né musiche, nomi, loghi o grafiche di 007. Il colpo finale è un'animazione originale. Le battute nei testi ("James", "bond girl") le ha volute il festeggiato: restano.
- La coppola è un berretto piatto generico, portato con il gilet. Nessun riferimento a personaggi, titoli o grafiche di serie TV.
- Il video con il face swap lo prepara il festeggiato. Il sito ha uno spazio facoltativo per usarlo come colpo finale (`colpo.video` in `config.js`): non aggiungerlo di tua iniziativa, la pagina è pubblica.
- Repository e pagina sono pubblici. Il dossier mostra "James Ceriola", scelto dal festeggiato: non aggiungere altri nomi e cognomi veri. Non aggiungere foto reali se il festeggiato non lo chiede.

## Comandi

- Anteprima locale: `python3 -m http.server 8080 -d docs`, poi apri `http://localhost:8080`. Una scena sola: `?scena=minigioco`, `busta`, `scelta`, `tetto`, `cameriere`, `invito`. Modelli del telefono sul computer: `?leggeri=1`.
- Server di lavoro: `python strumenti/servi.py [porta] [--apri]` serve tutto il repository (gioco su `/docs/`) e fa funzionare il provino `strumenti/provino.html`, la pagina dove si caricano e si provano i `.glb`. Il provino riscrive la riga della voce in `docs/js/modelli.js`: ogni voce lì deve restare su una riga sola.
- Prova: Playwright in formato telefono (390×844, touch) con la skill `webapp-testing`. Gioca tutti i rami fino all'invito, guarda gli screenshot e controlla che la console non abbia errori.

## Skill installate in `.claude/skills/`

| Skill | Origine | Quando usarla |
|---|---|---|
| `frontend-design` | anthropics/skills | Dossier, carte, invito: scelte di stile e tipografia |
| `animate` | emilkowalski/skills | Busta che si apre, carte che si inclinano, transizioni |
| `gsap-core`, `gsap-timeline` | greensock/gsap-skills | Miniscene e sequenze a tempo |
| `game-feel` | gamedev-skills/awesome-gamedev-agent-skills | Rinculo, schivata, colpo finale |
| `webapp-testing` | anthropics/skills | Prove in formato telefono |
| `publish-to-pages` | github/awesome-copilot | Solo come riferimento per `gh`: qui il sito è in `docs/`, non in radice |

Le versioni esatte sono in `skills-lock.json`.

## Primo avvio

Già fatto: il repository esiste, GitHub Pages pubblica `main:/docs` e i tag Open Graph in `docs/index.html` hanno l'URL assoluto. I commit usano l'indirizzo noreply di GitHub (`git config user.email` nel repository): niente email personali, la storia è pubblica. Resta qui come promemoria, se servisse rifarlo altrove.

Se il repository remoto non esiste ancora, crealo e pubblica (serve la GitHub CLI collegata all'account del festeggiato):

```bash
gh repo create operazione-trenta --public --source=. --remote=origin --push
gh api -X POST "repos/{owner}/operazione-trenta/pages" -f "source[branch]=main" -f "source[path]=/docs"
```

L'indirizzo pubblico sarà `https://<utente>.github.io/operazione-trenta/`. Dopo la prima pubblicazione completa i due tag Open Graph commentati in `docs/index.html` con l'URL assoluto.

## Pubblicazione

Ogni push su `main` aggiorna il sito in uno o due minuti. Prima di mandare il link su WhatsApp, aprilo da un iPhone e da un Android e controlla l'anteprima del link in una chat di prova.
